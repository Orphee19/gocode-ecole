/**
 * API GocodE — Cloudflare Worker
 * Toutes les requêtes métier passent ici. Aucun accès D1/R2 depuis le frontend.
 */

import { json, error, corsHeaders, readJson, scopeEnv } from "./lib/http.js";
import { clientIp, assertNotLocked, recordFailure, clearFailures } from "./lib/limits.js";
import { verifyPassword, signToken, authFromRequest } from "./lib/auth.js";
import { requireRole, assertProfClasse } from "./lib/acl.js";
import { createId } from "./lib/ids.js";
import {
  sendInscriptionMail,
  receiveInboundMail,
  listMailMessages,
  sendSchoolReply,
  mailStatus,
  listLearnerMessages,
  sendLearnerMessage,
  notifyPaymentDue,
  sendAttestationMail,
  buildAttestationPdf,
  attestationFields
} from "./lib/mail.js";
import { COURSE_TITLES } from "./data/prices.js";
import { COURSE_FACTS } from "./data/course-facts.js";
import {
  normalizeCode,
  publicLearner,
  getLearner,
  saveLearner,
  issueLearnerToken,
  canAccessLesson,
  canAccessPremium,
  monthAccessMessage,
  awardBadges,
  hasCourseBadge,
  certificateCode,
  storedCertificateCode,
  badgeForCourse,
  parseBadges,
  scoreAnswers,
  randomAccessCode,
  randomUnlockCode,
  ensureLearner,
  ensureUnlockCode,
  grantNextPaidMonth,
  followUp,
  mapInscription,
  moduleProgress,
  safeNiveau
} from "./lib/lms.js";

export default {
  async fetch(request, env, ctx) {
    env = scopeEnv(env, request);
    const url = new URL(request.url);

    // Préflight CORS
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders(env) });
    }

    try {
      // --- Santé ---
      if (url.pathname === "/api/health" && request.method === "GET") {
        return json({
          ok: true,
          service: "gocode-api",
          env: env.APP_ENV || "production",
          auth: { jwtReady: !!String(env.JWT_SECRET || "").trim() },
          mail: {
            sendReady: !!String(env.BREVO_API_KEY || "").trim(),
            receiveReady: !!String(env.BREVO_INBOUND_SECRET || "").trim()
          },
          ts: new Date().toISOString()
        }, env);
      }

      // --- Auth : connexion ---
      if (url.pathname === "/api/auth/login" && request.method === "POST") {
        return await handleLogin(request, env);
      }

      // --- Inscription publique ---
      if (url.pathname === "/api/inscriptions" && request.method === "POST") {
        return await createPublicInscription(request, env);
      }

      // --- Vérification publique d'une attestation, appelée après scan du QR ---
      if (url.pathname === "/api/attestations" && request.method === "GET") {
        return await verifyAttestation(request, env);
      }

      // --- LMS : connexion par code ---
      if (url.pathname === "/api/lms/login" && request.method === "POST") {
        return await lmsLogin(request, env);
      }

      // --- Réception Brevo : webhook public, protégé par secret ---
      if (url.pathname === "/api/mail/inbound" && request.method === "POST") {
        return json(await receiveInboundMail(request, env), env);
      }

      // --- Auth : qui suis-je ---
      if (url.pathname === "/api/auth/me" && request.method === "GET") {
        const user = await authFromRequest(request, env);
        if (!user) return error("Non authentifié", 401, env);
        return json({
          id: user.id,
          nom: user.nom,
          email: user.email,
          role: user.role,
          classe: user.classe
        }, env);
      }

      // Routes protégées ci-dessous
      const user = await authFromRequest(request, env);
      if (!user) return error("Non authentifié", 401, env);

      if (url.pathname === "/api/lms/me" && request.method === "GET") {
        if (user.kind !== "learner") return error("Session apprenant requise", 403, env);
        return json({ learner: publicLearner(user.learner, env) }, env);
      }
      if (url.pathname === "/api/lms/progress" && request.method === "POST") {
        if (user.kind !== "learner") return error("Session apprenant requise", 403, env);
        return await saveLmsProgress(user, request, env);
      }
      if (url.pathname === "/api/lms/quiz" && request.method === "POST") {
        if (user.kind !== "learner") return error("Session apprenant requise", 403, env);
        return await submitLmsQuiz(user, request, env);
      }
      if (url.pathname === "/api/lms/certificate" && request.method === "GET") {
        if (user.kind !== "learner") return error("Session apprenant requise", 403, env);
        return await downloadCertificate(user, env);
      }
      if (url.pathname === "/api/lms/unlock" && request.method === "POST") {
        if (user.kind !== "learner") return error("Session apprenant requise", 403, env);
        return await unlockMonth(user, request, env);
      }
      if (url.pathname === "/api/lms/messages" && request.method === "GET") {
        if (user.kind !== "learner") return error("Session apprenant requise", 403, env);
        return await listLearnerInbox(user, env);
      }
      if (url.pathname === "/api/lms/messages" && request.method === "POST") {
        if (user.kind !== "learner") return error("Session apprenant requise", 403, env);
        return await postLearnerMessage(user, request, env);
      }

      if (url.pathname === "/api/admin/mail-status" && request.method === "GET") {
        requireRole(user, ["admin"]);
        return json(mailStatus(env), env);
      }
      if (url.pathname === "/api/admin/mails" && request.method === "GET") {
        requireRole(user, ["admin"]);
        return json({ messages: await listMailMessages(env) }, env);
      }
      if (url.pathname === "/api/admin/mails/reply" && request.method === "POST") {
        requireRole(user, ["admin"]);
        return json(await sendSchoolReply(env, await readJson(request)), env);
      }

      if (url.pathname === "/api/admin/inscriptions" && request.method === "GET") {
        requireRole(user, ["admin"]);
        return await listInscriptions(env);
      }
      if (url.pathname === "/api/admin/inscriptions" && request.method === "POST") {
        requireRole(user, ["admin"]);
        return await upsertInscription(null, request, env);
      }
      const inscriptionMatch = url.pathname.match(/^\/api\/admin\/inscriptions\/([^/]+)$/);
      if (inscriptionMatch && request.method === "PATCH") {
        requireRole(user, ["admin"]);
        return await upsertInscription(inscriptionMatch[1], request, env);
      }
      if (inscriptionMatch && request.method === "DELETE") {
        requireRole(user, ["admin"]);
        await env.DB.prepare("DELETE FROM inscriptions WHERE id = ?").bind(inscriptionMatch[1]).run();
        return json({ ok: true }, env);
      }

      // --- Évaluations (liste selon rôle) ---
      if (url.pathname === "/api/evaluations" && request.method === "GET") {
        return await listEvaluations(user, env);
      }

      // --- Détail évaluation pour passer le test (sans bonnes réponses) ---
      const evalMatch = url.pathname.match(/^\/api\/evaluations\/([^/]+)$/);
      if (evalMatch && request.method === "GET") {
        return await getEvaluationForUser(user, evalMatch[1], env);
      }

      // --- Soumission ---
      const submitMatch = url.pathname.match(/^\/api\/evaluations\/([^/]+)\/submit$/);
      if (submitMatch && request.method === "POST") {
        return await submitEvaluation(user, submitMatch[1], request, env);
      }

      // --- Résultats ---
      if (url.pathname === "/api/resultats" && request.method === "GET") {
        return await listResultats(user, env);
      }

      // --- Admin : créer évaluation ---
      if (url.pathname === "/api/evaluations" && request.method === "POST") {
        requireRole(user, ["admin", "prof"]);
        return await createEvaluation(user, request, env);
      }

      // --- Upload : préparer une clé R2 ---
      if (url.pathname === "/api/files/sign-upload" && request.method === "POST") {
        return await signUpload(user, request, env);
      }

      // --- Upload binaire (PUT) ---
      const uploadMatch = url.pathname.match(/^\/api\/files\/upload\/([^/]+)$/);
      if (uploadMatch && request.method === "PUT") {
        return await putUpload(user, uploadMatch[1], request, env);
      }

      // --- Téléchargement fichier (contrôlé) ---
      if (url.pathname === "/api/files/sign-download" && request.method === "POST") {
        return await signDownload(user, request, env);
      }

      // --- Import migration (admin) ---
      if (url.pathname === "/api/admin/import" && request.method === "POST") {
        requireRole(user, ["admin"]);
        return await importLegacy(request, env);
      }

      return error("Route introuvable", 404, env);
    } catch (err) {
      const status = err.status || 500;
      const message = err.expose ? err.message : (status === 500 ? "Erreur serveur" : err.message);
      return error(message, status, env);
    }
  }
};

async function handleLogin(request, env) {
  const limitKey = "admin:" + clientIp(request);
  await assertNotLocked(env, limitKey);

  const body = await readJson(request);
  const email = String(body.email || env.ADMIN_EMAIL || "gocode21@gmail.com").trim().toLowerCase();
  const password = String(body.password || "");
  if (!password) return error("Mot de passe requis", 400, env);

  const row = await env.DB.prepare(
    "SELECT id, nom, email, role, classe, password_hash, actif FROM users WHERE email = ?"
  ).bind(email).first();

  const ok = row && row.actif ? await verifyPassword(password, row.password_hash) : false;
  if (!ok) {
    await recordFailure(env, limitKey, 5);
    return error("Identifiants invalides", 401, env);
  }
  await clearFailures(env, limitKey);

  const token = await signToken(
    { sub: row.id, role: row.role, classe: row.classe, email: row.email },
    env.JWT_SECRET
  );

  return json({
    token,
    user: { id: row.id, nom: row.nom, email: row.email, role: row.role, classe: row.classe }
  }, env);
}

async function listEvaluations(user, env) {
  if (user.role === "admin") {
    const { results } = await env.DB.prepare(
      "SELECT id, titre, classe, date_eval, duree_minutes, publie FROM evaluations ORDER BY created_at DESC"
    ).all();
    return json({ evaluations: results || [] }, env);
  }
  if (user.role === "prof") {
    const { results } = await env.DB.prepare(
      "SELECT id, titre, classe, date_eval, duree_minutes, publie FROM evaluations WHERE classe = ? ORDER BY created_at DESC"
    ).bind(user.classe).all();
    return json({ evaluations: results || [] }, env);
  }
  // élève : seulement publiées de sa classe
  const { results } = await env.DB.prepare(
    "SELECT id, titre, classe, date_eval, duree_minutes FROM evaluations WHERE classe = ? AND publie = 1 ORDER BY created_at DESC"
  ).bind(user.classe).all();
  return json({ evaluations: results || [] }, env);
}

async function getEvaluationForUser(user, evaluationId, env) {
  const evaluation = await env.DB.prepare(
    "SELECT id, titre, classe, date_eval, duree_minutes, publie FROM evaluations WHERE id = ?"
  ).bind(evaluationId).first();
  if (!evaluation) return error("Évaluation introuvable", 404, env);

  if (user.role === "eleve") {
    if (!evaluation.publie || evaluation.classe !== user.classe) {
      return error("Accès refusé", 403, env);
    }
  } else if (user.role === "prof") {
    assertProfClasse(user, evaluation.classe);
  }

  // IMPORTANT : pas de bonne_reponse pour l'élève
  const { results: questions } = await env.DB.prepare(
    "SELECT id, enonce, choix_json, points, ordre FROM questions WHERE evaluation_id = ? ORDER BY ordre ASC"
  ).bind(evaluationId).all();

  const safeQuestions = (questions || []).map((q) => ({
    id: q.id,
    enonce: q.enonce,
    choix: JSON.parse(q.choix_json),
    points: q.points,
    ordre: q.ordre
  }));

  return json({ evaluation, questions: safeQuestions }, env);
}

async function submitEvaluation(user, evaluationId, request, env) {
  requireRole(user, ["eleve"]);
  const body = await readJson(request);
  const answers = Array.isArray(body.reponses) ? body.reponses : null;
  if (!answers) return error("reponses[] requis", 400, env);

  const evaluation = await env.DB.prepare(
    "SELECT id, classe, publie FROM evaluations WHERE id = ?"
  ).bind(evaluationId).first();
  if (!evaluation || !evaluation.publie || evaluation.classe !== user.classe) {
    return error("Évaluation inaccessible", 403, env);
  }

  const existing = await env.DB.prepare(
    "SELECT id FROM resultats WHERE eleve_id = ? AND evaluation_id = ?"
  ).bind(user.id, evaluationId).first();
  if (existing) return error("Déjà soumis", 409, env);

  // Correction côté serveur uniquement
  const { results: questions } = await env.DB.prepare(
    "SELECT id, bonne_reponse, points, ordre FROM questions WHERE evaluation_id = ? ORDER BY ordre ASC"
  ).bind(evaluationId).all();

  let score = 0;
  let max = 0;
  (questions || []).forEach((q, index) => {
    max += Number(q.points) || 0;
    const given = Number(answers[index]);
    if (given === Number(q.bonne_reponse)) score += Number(q.points) || 0;
  });

  const note = max ? Math.round((score / max) * 1000) / 10 : 0;
  const id = createId("res");

  await env.DB.prepare(
    `INSERT INTO resultats (id, eleve_id, evaluation_id, note, note_max, reponses_json, date_soumission)
     VALUES (?, ?, ?, ?, ?, ?, datetime('now'))`
  ).bind(id, user.id, evaluationId, note, 100, JSON.stringify(answers)).run();

  return json({ id, note, note_max: 100 }, env);
}

async function listResultats(user, env) {
  if (user.role === "eleve") {
    const { results } = await env.DB.prepare(
      `SELECT r.id, r.evaluation_id, r.note, r.note_max, r.date_soumission, e.titre
       FROM resultats r JOIN evaluations e ON e.id = r.evaluation_id
       WHERE r.eleve_id = ? ORDER BY r.date_soumission DESC`
    ).bind(user.id).all();
    return json({ resultats: results || [] }, env);
  }

  if (user.role === "prof") {
    const { results } = await env.DB.prepare(
      `SELECT r.id, r.eleve_id, u.nom AS eleve_nom, r.evaluation_id, e.titre, r.note, r.note_max, r.date_soumission
       FROM resultats r
       JOIN evaluations e ON e.id = r.evaluation_id
       JOIN users u ON u.id = r.eleve_id
       WHERE e.classe = ?
       ORDER BY r.date_soumission DESC`
    ).bind(user.classe).all();
    return json({ resultats: results || [] }, env);
  }

  requireRole(user, ["admin"]);
  const { results } = await env.DB.prepare(
    `SELECT r.id, r.eleve_id, u.nom AS eleve_nom, r.evaluation_id, e.titre, e.classe, r.note, r.note_max, r.date_soumission
     FROM resultats r
     JOIN evaluations e ON e.id = r.evaluation_id
     JOIN users u ON u.id = r.eleve_id
     ORDER BY r.date_soumission DESC`
  ).all();
  return json({ resultats: results || [] }, env);
}

async function createEvaluation(user, request, env) {
  const body = await readJson(request);
  const titre = String(body.titre || "").trim();
  const classe = String(body.classe || user.classe || "").trim();
  const duree = Number(body.duree_minutes) || 30;
  const questions = Array.isArray(body.questions) ? body.questions : [];

  if (!titre || !classe) return error("titre et classe requis", 400, env);
  if (user.role === "prof") assertProfClasse(user, classe);

  const evalId = createId("eval");
  await env.DB.prepare(
    `INSERT INTO evaluations (id, titre, classe, date_eval, duree_minutes, cree_par, publie)
     VALUES (?, ?, ?, datetime('now'), ?, ?, ?)`
  ).bind(evalId, titre, classe, duree, user.id, body.publie ? 1 : 0).run();

  let ordre = 0;
  for (const q of questions) {
    const qid = createId("q");
    await env.DB.prepare(
      `INSERT INTO questions (id, evaluation_id, enonce, choix_json, bonne_reponse, points, ordre)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    ).bind(
      qid,
      evalId,
      String(q.enonce || ""),
      JSON.stringify(q.choix || []),
      Number(q.bonne_reponse),
      Number(q.points) || 1,
      ordre
    ).run();
    ordre += 1;
  }

  return json({ id: evalId }, env, 201);
}

async function signUpload(user, request, env) {
  // R2 via Worker : on upload directement au Worker puis stockage R2
  // (URLs présignées R2 natives dépendent de S3 API ; ici flux simple Worker).
  const body = await readJson(request);
  const nom = String(body.nom_fichier || "fichier.bin").slice(0, 180);
  const contentType = String(body.content_type || "application/octet-stream");
  const key = `uploads/${user.id}/${Date.now()}-${nom.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
  const metaId = createId("file");

  await env.DB.prepare(
    `INSERT INTO fichiers (id, r2_key, nom_fichier, content_type, uploader_id, classe)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).bind(metaId, key, nom, contentType, user.id, user.classe || null).run();

  // Le client envoie ensuite PUT /api/files/upload/:id avec le binaire (route à activer si besoin)
  return json({
    fichier_id: metaId,
    upload_path: `/api/files/upload/${metaId}`,
    message: "Ensuite envoyer le fichier en PUT sur upload_path avec Authorization Bearer"
  }, env);
}

async function putUpload(user, fichierId, request, env) {
  const row = await env.DB.prepare("SELECT * FROM fichiers WHERE id = ?").bind(fichierId).first();
  if (!row) return error("Fichier introuvable", 404, env);
  if (row.uploader_id !== user.id && user.role !== "admin") {
    return error("Accès refusé", 403, env);
  }
  const buffer = await request.arrayBuffer();
  await env.UPLOADS.put(row.r2_key, buffer, {
    httpMetadata: { contentType: row.content_type || "application/octet-stream" }
  });
  await env.DB.prepare("UPDATE fichiers SET taille = ? WHERE id = ?")
    .bind(buffer.byteLength, fichierId).run();
  return json({ ok: true, fichier_id: fichierId, taille: buffer.byteLength }, env);
}

async function signDownload(user, request, env) {
  const body = await readJson(request);
  const fichierId = String(body.fichier_id || "");
  const row = await env.DB.prepare("SELECT * FROM fichiers WHERE id = ?").bind(fichierId).first();
  if (!row) return error("Fichier introuvable", 404, env);

  if (user.role === "eleve" && row.uploader_id !== user.id) {
    return error("Accès refusé", 403, env);
  }
  if (user.role === "prof" && row.classe && row.classe !== user.classe) {
    return error("Accès refusé", 403, env);
  }

  const object = await env.UPLOADS.get(row.r2_key);
  if (!object) return error("Objet R2 manquant", 404, env);

  // Renvoie le fichier directement (équivalent URL signée courte durée côté Worker)
  const headers = new Headers();
  headers.set("Content-Type", row.content_type || "application/octet-stream");
  headers.set("Content-Disposition", `attachment; filename="${row.nom_fichier}"`);
  Object.entries(corsHeaders(env)).forEach(([k, v]) => headers.set(k, v));
  return new Response(object.body, { status: 200, headers });
}

async function importLegacy(request, env) {
  // Import JSON exporté depuis l’ancien admin / LMS localStorage
  const body = await readJson(request);
  const eleves = Array.isArray(body.eleves) ? body.eleves : [];
  let imported = 0;
  for (const e of eleves) {
    const id = createId("u");
    const email = String(e.email || `${id}@import.local`).toLowerCase();
    const hash = String(e.password_hash || "CHANGE_ME");
    try {
      await env.DB.prepare(
        `INSERT OR IGNORE INTO users (id, nom, email, role, classe, password_hash)
         VALUES (?, ?, ?, 'eleve', ?, ?)`
      ).bind(id, String(e.nom || e.prenom || "Élève"), email, e.classe || null, hash).run();
      imported += 1;
    } catch (_) {
      // ignore doublons email
    }
  }
  return json({ imported }, env);
}

function clean(value, max) {
  return String(value || "").replace(/[\u0000-\u001F\u007F]/g, "").trim().slice(0, max);
}

async function allocateAccessCode(env) {
  for (let attempt = 0; attempt < 6; attempt += 1) {
    const code = randomAccessCode();
    const taken = await getLearner(env, code);
    if (!taken) return code;
  }
  return randomAccessCode();
}

async function createPublicInscription(request, env) {
  const limitKey = "inscription:" + clientIp(request);
  await assertNotLocked(env, limitKey);
  await recordFailure(env, limitKey, 8);

  const body = await readJson(request);
  const prenom = clean(body.prenom, 80);
  const nom = clean(body.nom, 80);
  const email = clean(body.email, 120).toLowerCase();
  const niveau = clean(body.niveau, 40);
  const cohortOpen = new Set(["bur-1", "bur-2", "bur-3", "auto-1", "auto-2", "auto-3", "algo-1", "algo-2", "algo-3", "ux", "html-1", "html-2", "html-3", "js-1", "js-2", "js-3", "dj-1", "dj-2", "dj-3", "py-1", "py-2", "py-3", "data-1", "data-2", "data-3"]);
  if (!prenom || !nom || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return error("Prénom, nom et e-mail valides requis", 400, env);
  }
  if (!cohortOpen.has(niveau)) {
    return error("Cette formation ouvre à une prochaine cohorte.", 400, env);
  }

  const existing = await env.DB.prepare(
    "SELECT * FROM inscriptions WHERE email = ? ORDER BY created_at DESC"
  ).bind(email).first();

  // Une adresse déjà inscrite ne rouvre pas le compte dans le navigateur.
  // Le code repart uniquement vers la boîte e-mail déjà enregistrée.
  if (existing?.access_code) {
    let mail = { sent: false };
    try {
      mail = await sendInscriptionMail(env, existing, existing.access_code);
    } catch (_) {
      mail = { sent: false };
    }
    return json({ ok: true, existing: true, emailSent: !!mail.sent }, env, 200);
  }

  const code = await allocateAccessCode(env);
  const id = createId("ins");
  await env.DB.prepare(
    `INSERT INTO inscriptions
     (id, prenom, nom, email, telephone, ville, niveau, mode, formule, situation, message, statut, access_code)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'nouveau', ?)`
  ).bind(
    id,
    prenom,
    nom,
    email,
    clean(body.telephone, 40),
    clean(body.ville, 80),
    niveau,
    clean(body.mode, 40),
    clean(body.formule, 40),
    clean(body.situation, 80),
    clean(body.message, 1000),
    code
  ).run();
  const inscription = await env.DB.prepare("SELECT * FROM inscriptions WHERE id = ?").bind(id).first();

  const learner = await ensureLearner(env, {
    code: inscription.access_code,
    name: (inscription.prenom + " " + inscription.nom).trim(),
    niveau: inscription.niveau || "n1",
    inscriptionId: inscription.id
  });
  const session = await issueLearnerToken(env, learner);
  let mail = { sent: false };
  try {
    mail = await sendInscriptionMail(env, inscription, learner.code);
  } catch (_) {
    mail = { sent: false };
  }
  return json({ ok: true, accessCode: learner.code, emailSent: !!mail.sent, ...session }, env, 201);
}

async function lmsLogin(request, env) {
  const body = await readJson(request);
  const code = normalizeCode(body.code);
  if (!code) return error("Code requis", 400, env);

  const limitKey = "lms:" + clientIp(request);
  await assertNotLocked(env, limitKey);

  const demo = normalizeCode(env.DEMO_ACCESS_CODE || "DEMO-GOCODE");

  if (code === demo) {
    await clearFailures(env, limitKey);
    const learner = await ensureLearner(env, { code: demo, name: "Apprenant démo", niveau: "n1" });
    return json(await issueLearnerToken(env, learner), env);
  }

  const learner = await getLearner(env, code);
  if (!learner) {
    await recordFailure(env, limitKey, 8);
    return error("Code invalide", 401, env);
  }
  await clearFailures(env, limitKey);
  return json(await issueLearnerToken(env, learner), env);
}

async function saveLmsProgress(user, request, env) {
  const row = await getLearner(env, user.id);
  if (!row) return error("Apprenant introuvable", 404, env);
  const body = await readJson(request);
  const progress = JSON.parse(row.progress_json || "{}");

  if (body.niveau) {
    row.niveau = safeNiveau(clean(body.niveau, 40) || row.niveau);
  }

  if (body.action === "lesson") {
    const moduleId = clean(body.moduleId, 40);
    const lessonId = clean(body.lessonId, 40);
    if (!canAccessLesson(row, moduleId, lessonId, env)) {
      return error(monthAccessMessage(row, moduleId, env), 403, env);
    }
    const current = moduleProgress(progress, moduleId);
    if (!current.lessonsDone.includes(lessonId)) current.lessonsDone.push(lessonId);
    progress[moduleId] = current;
  }

    if (body.action === "lab" || body.action === "practice") {
    const moduleId = clean(body.moduleId, 40);
    if (body.action === "lab" && !canAccessPremium(row, row.niveau, env, moduleId)) {
      return error(monthAccessMessage(row, moduleId, env), 403, env);
    }
    if (body.action === "practice" && moduleId && !canAccessPremium(row, row.niveau, env, moduleId)) {
      const monthOne = canAccessLesson(row, moduleId, "l1", env);
      if (!monthOne) return error(monthAccessMessage(row, moduleId, env), 403, env);
    }
    const labId = clean(body.labId, 40);
    const score = Math.max(0, Math.min(100, Number(body.score) || 0));
    const current = moduleProgress(progress, moduleId);
    current.labScores[labId] = score;
    if (body.passed && !current.labsDone.includes(labId)) current.labsDone.push(labId);
    progress[moduleId] = current;
  }

  row.progress_json = JSON.stringify(progress);
  row.badges_json = JSON.stringify(awardBadges({ ...row, progress_json: row.progress_json }));
  await saveLearner(env, row);
  const refreshed = await getLearner(env, row.code);
  if (hasCourseBadge(refreshed)) await ensureCertificate(env, refreshed);
  await maybeAlertPayment(env, refreshed);
  return json({ learner: publicLearner(refreshed, env) }, env);
}

async function inscriptionForLearner(env, learner) {
  if (learner.inscription_id) {
    const byId = await env.DB.prepare("SELECT * FROM inscriptions WHERE id = ?").bind(learner.inscription_id).first();
    if (byId) return byId;
  }
  return env.DB.prepare(
    "SELECT * FROM inscriptions WHERE access_code = ? ORDER BY created_at DESC"
  ).bind(learner.code).first();
}

async function maybeAlertPayment(env, learner) {
  if (!learner || learner.code === "DEMO-GOCODE") return;
  const follow = followUp(learner, env);
  if (!follow.needsPayment) return;
  const inscription = await inscriptionForLearner(env, learner);
  if (!inscription) return;
  try {
    await notifyPaymentDue(env, inscription, learner);
  } catch (_) {
    // L'alerte ne doit pas bloquer l'enregistrement du cours.
  }
}

async function listLearnerInbox(user, env) {
  const learner = await getLearner(env, user.id);
  if (!learner) return error("Apprenant introuvable", 404, env);
  const inscription = await inscriptionForLearner(env, learner);
  return json({
    messages: await listLearnerMessages(env, learner, inscription),
    canWrite: true
  }, env);
}

async function postLearnerMessage(user, request, env) {
  const learner = await getLearner(env, user.id);
  if (!learner) return error("Apprenant introuvable", 404, env);
  const limitKey = "message:" + clientIp(request);
  await assertNotLocked(env, limitKey);
  await recordFailure(env, limitKey, 12);
  const inscription = await inscriptionForLearner(env, learner);
  const body = await readJson(request);
  const result = await sendLearnerMessage(env, learner, inscription, body.body, {
    lessonTitle: body.lessonTitle,
    moduleTitle: body.moduleTitle,
    courseTitle: body.courseTitle,
    instantReply: body.instantReply
  });
  return json(result, env, 201);
}

async function submitLmsQuiz(user, request, env) {
  const row = await getLearner(env, user.id);
  if (!row) return error("Apprenant introuvable", 404, env);
  const body = await readJson(request);
  const moduleId = clean(body.moduleId, 40);
  if (!canAccessPremium(row, row.niveau, env, moduleId)) {
    return error(monthAccessMessage(row, moduleId, env), 403, env);
  }
  const type = body.type === "validation" ? "validation" : "quiz";
  const progress = JSON.parse(row.progress_json || "{}");
  const current = moduleProgress(progress, moduleId);
  if (type === "validation" && !current.quizPassed) {
    return error("Réussissez d'abord le QCM d'entraînement", 403, env);
  }

  const result = scoreAnswers(row.niveau, moduleId, type, body.answers);
  if (!result) return error("Exercice introuvable", 404, env);

  if (type === "quiz") {
    current.quizScore = result.percent;
    current.quizPassed = result.passed;
  } else {
    current.validationScore = result.percent;
    current.validationPassed = result.passed;
  }
  progress[moduleId] = current;
  row.progress_json = JSON.stringify(progress);
  const badges = awardBadges({ ...row, progress_json: row.progress_json });
  const hadBadge = hasCourseBadge(row);
  row.badges_json = JSON.stringify(badges);
  await saveLearner(env, row);
  const refreshed = await getLearner(env, row.code);
  if (hasCourseBadge(refreshed)) await ensureCertificate(env, refreshed);
  if (!hadBadge && hasCourseBadge(refreshed)) {
    try {
      const inscription = await inscriptionForLearner(env, refreshed);
      if (inscription) await sendAttestationMail(env, refreshed, inscription);
    } catch (_) {
      // L'e-mail d'attestation ne doit pas bloquer la validation du module.
    }
  }
  return json({ result, learner: publicLearner(refreshed, env) }, env);
}

function cleanCertificateCode(value) {
  const code = String(value || "").trim().toUpperCase();
  return /^GOC-[A-Z0-9-]{4,40}$/.test(code) ? code : "";
}

async function ensureCertificate(env, row) {
  if (!row || !hasCourseBadge(row)) return null;
  const badges = parseBadges(row);
  const niveau = safeNiveau(row.niveau);
  const badge = badges.find((item) => item.id === niveau);
  if (!badge) return null;
  let code = cleanCertificateCode(badge.certificateCode);
  if (!code) {
    code = certificateCode({ ...row, niveau });
    badge.certificateCode = code;
    row.badges_json = JSON.stringify(badges);
    await saveLearner(env, row);
    row = await getLearner(env, row.code);
  }
  const issued = badge.earnedAt || new Date().toISOString();
  const inscription = await inscriptionForLearner(env, row);
  const fields = attestationFields(row, env, inscription);
  await env.DB.prepare(
    `INSERT INTO certificates (code, learner_code, niveau, holder_name, issued_at, city, started_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(code) DO UPDATE SET
       holder_name = excluded.holder_name,
       issued_at = excluded.issued_at,
       city = excluded.city,
       started_at = excluded.started_at
     WHERE certificates.learner_code = excluded.learner_code`
  ).bind(code, row.code, niveau, row.name || "Apprenant", issued, fields.city, fields.startedAt || null).run();
  return { code, row };
}

async function findCertificate(env, code) {
  const existing = await env.DB.prepare("SELECT * FROM certificates WHERE code = ?").bind(code).first();
  if (existing) return existing;
  const listed = await env.DB.prepare("SELECT code, name, niveau, badges_json FROM learners").all();
  for (const learner of listed.results || []) {
    const badges = parseBadges(learner);
    const match = badges.some((badge) => {
      const stored = cleanCertificateCode(badge.certificateCode);
      const legacy = certificateCode({ code: learner.code, niveau: badge.id });
      return stored === code || (!stored && legacy === code);
    });
    if (!match) continue;
    const full = await getLearner(env, learner.code);
    const held = parseBadges(full);
    const badge = held.find((item) => {
      const stored = cleanCertificateCode(item.certificateCode);
      const legacy = certificateCode({ code: full.code, niveau: item.id });
      return stored === code || (!stored && legacy === code);
    });
    if (!badge) continue;
    if (!cleanCertificateCode(badge.certificateCode)) {
      badge.certificateCode = code;
      full.badges_json = JSON.stringify(held);
      await saveLearner(env, full);
    }
    const inscription = await inscriptionForLearner(env, full);
    const fields = attestationFields({ ...full, niveau: badge.id }, env, inscription);
    await env.DB.prepare(
      `INSERT INTO certificates (code, learner_code, niveau, holder_name, issued_at, city, started_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(code) DO UPDATE SET
         holder_name = excluded.holder_name,
         city = excluded.city,
         started_at = excluded.started_at
       WHERE certificates.learner_code = excluded.learner_code`
    ).bind(code, full.code, safeNiveau(badge.id), full.name || "Apprenant", badge.earnedAt || new Date().toISOString(), fields.city, fields.startedAt || null).run();
    return env.DB.prepare("SELECT * FROM certificates WHERE code = ?").bind(code).first();
  }
  return null;
}

async function verifyAttestation(request, env) {
  const limitKey = "attestation:" + clientIp(request);
  await assertNotLocked(env, limitKey);
  const url = new URL(request.url);
  const code = cleanCertificateCode(url.searchParams.get("code") || url.searchParams.get("c"));
  const cert = code ? await findCertificate(env, code) : null;
  const learner = cert ? await getLearner(env, cert.learner_code) : null;
  const badge = learner ? badgeForCourse(learner, cert.niveau) : null;
  if (!cert || !learner || !badge) {
    await recordFailure(env, limitKey, 20);
    const denied = json({ valid: false }, env, 404);
    denied.headers.set("cache-control", "no-store");
    return denied;
  }
  await clearFailures(env, limitKey);
  const facts = COURSE_FACTS[cert.niveau] || {};
  const inscription = await inscriptionForLearner(env, learner);
  const ok = json({
    valid: true,
    holder: cert.holder_name,
    badge: facts.badge || badge.name || "",
    course: facts.title || COURSE_TITLES[cert.niveau] || cert.niveau,
    level: facts.level || "",
    duration: facts.duration || "",
    school: facts.school || "",
    project: facts.project || "",
    city: cert.city || inscription?.ville || "Libreville",
    startedAt: cert.started_at || "",
    issuedAt: cert.issued_at,
    code: cert.code,
    issuer: "GocodE"
  }, env);
  ok.headers.set("cache-control", "no-store");
  return ok;
}

async function downloadCertificate(user, env) {
  const row = await getLearner(env, user.id);
  if (!row) return error("Apprenant introuvable", 404, env);
  if (!hasCourseBadge(row)) {
    return error("Le certificat est disponible seulement quand la formation du niveau choisi est terminée.", 403, env);
  }
  const niveau = safeNiveau(row.niveau);
  const ensured = await ensureCertificate(env, row);
  const current = ensured?.row || row;
  const inscription = await inscriptionForLearner(env, current);
  const fields = attestationFields(current, env, inscription);
  const pdf = await buildAttestationPdf({
    ...fields,
    course: COURSE_TITLES[niveau] || fields.course
  });
  return new Response(pdf, {
    status: 200,
    headers: {
      ...corsHeaders(env),
      "content-type": "application/pdf",
      "content-disposition": 'attachment; filename="certificat-reussite-gocode.pdf"',
      "cache-control": "no-store"
    }
  });
}

async function unlockMonth(user, request, env) {
  const row = await getLearner(env, user.id);
  if (!row) return error("Apprenant introuvable", 404, env);
  await ensureUnlockCode(env, row);
  const refreshedCode = await getLearner(env, row.code);
  const body = await readJson(request);
  const limitKey = "unlock:" + clientIp(request);
  await assertNotLocked(env, limitKey);
  const code = normalizeCode(body.code);
  const personal = normalizeCode(refreshedCode.monthly_unlock_code || "");
  if (!personal || code !== personal) {
    await recordFailure(env, limitKey, 8);
    return error("Code invalide. Utilisez le code personnel reçu après paiement.", 401, env);
  }
  await clearFailures(env, limitKey);
  const courseId = safeNiveau(clean(body.courseId, 40) || refreshedCode.niveau);
  try {
    grantNextPaidMonth(refreshedCode, courseId, env);
  } catch (err) {
    return error(err.message || "Ce mois ne peut pas encore être ouvert.", err.status || 409, env);
  }
  // Rotation : le code ouvre seulement le mois suivant, après un nouveau paiement.
  refreshedCode.monthly_unlock_code = randomUnlockCode();
  await saveLearner(env, refreshedCode);
  const refreshed = await getLearner(env, refreshedCode.code);
  return json({ learner: publicLearner(refreshed, env) }, env);
}

async function listInscriptions(env) {
  const { results } = await env.DB.prepare(
    `SELECT inscriptions.*,
            learners.progress_json AS learner_progress,
            learners.paid_month AS learner_paid,
            learners.access AS learner_access,
            learners.niveau AS learner_niveau,
            learners.paid_tracks_json AS learner_paid_tracks,
            learners.paid_months_json AS learner_paid_months,
            learners.calendar_starts_json AS learner_calendar_starts,
            learners.monthly_unlock_code AS learner_unlock_code
     FROM inscriptions
     LEFT JOIN learners ON learners.code = inscriptions.access_code
     ORDER BY inscriptions.created_at DESC`
  ).all();
  const students = [];
  for (const row of results || []) {
    if (row.access_code && !row.learner_unlock_code) {
      const learner = await getLearner(env, row.access_code);
      if (learner) {
        await ensureUnlockCode(env, learner);
        row.learner_unlock_code = (await getLearner(env, row.access_code))?.monthly_unlock_code || null;
      }
    }
    students.push(mapInscription(row, env));
  }
  return json({ students }, env);
}

async function upsertInscription(id, request, env) {
  const body = await readJson(request);
  const prenom = clean(body.prenom, 80);
  const nom = clean(body.nom, 80);
  if (!prenom || !nom) return error("Prénom et nom requis", 400, env);

  const fields = {
    prenom,
    nom,
    email: clean(body.email, 120).toLowerCase(),
    telephone: clean(body.telephone, 40),
    ville: clean(body.ville, 80),
    niveau: clean(body.niveau, 40) || "n1",
    formule: clean(body.formule, 40),
    statut: clean(body.statut, 40) || "nouveau",
    notes: clean(body.notes, 1000),
    access_code: normalizeCode(body.accessCode) || null
  };

  const existingId = id;
  if (body.recordPayment && existingId) {
    const current = await env.DB.prepare("SELECT access_code, niveau FROM inscriptions WHERE id = ?").bind(id).first();
    const learner = current?.access_code ? await getLearner(env, current.access_code) : null;
    if (!learner) return error("Apprenant introuvable", 404, env);
    try {
      grantNextPaidMonth(learner, fields.niveau || current.niveau, env);
    } catch (err) {
      return error(err.message || "Paiement non enregistré.", err.status || 409, env);
    }
    learner.niveau = fields.niveau || learner.niveau;
    await saveLearner(env, learner);
  }

  if (id) {
    await env.DB.prepare(
      `UPDATE inscriptions SET prenom=?, nom=?, email=?, telephone=?, ville=?, niveau=?, formule=?, statut=?, notes=?, access_code=?, updated_at=datetime('now')
       WHERE id=?`
    ).bind(
      fields.prenom, fields.nom, fields.email, fields.telephone, fields.ville,
      fields.niveau, fields.formule, fields.statut, fields.notes, fields.access_code, id
    ).run();
  } else {
    id = createId("ins");
    if (!fields.access_code) fields.access_code = await allocateAccessCode(env);
    await env.DB.prepare(
      `INSERT INTO inscriptions (id, prenom, nom, email, telephone, ville, niveau, formule, statut, notes, access_code)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).bind(
      id, fields.prenom, fields.nom, fields.email, fields.telephone, fields.ville,
      fields.niveau, fields.formule, fields.statut, fields.notes, fields.access_code
    ).run();
  }

  if (fields.access_code) {
    const learner = await ensureLearner(env, {
      code: fields.access_code,
      name: (fields.prenom + " " + fields.nom).trim(),
      niveau: fields.niveau,
      inscriptionId: id
    });
    learner.niveau = fields.niveau;
    learner.name = (fields.prenom + " " + fields.nom).trim();
    if (body.recordPayment && !existingId) {
      try {
        grantNextPaidMonth(learner, fields.niveau, env);
      } catch (err) {
        return error(err.message || "Paiement non enregistré.", err.status || 409, env);
      }
    }
    await saveLearner(env, learner);
  }

  const row = await env.DB.prepare(
    `SELECT inscriptions.*,
            learners.progress_json AS learner_progress,
            learners.paid_month AS learner_paid,
            learners.access AS learner_access,
            learners.niveau AS learner_niveau,
            learners.paid_tracks_json AS learner_paid_tracks,
            learners.paid_months_json AS learner_paid_months,
            learners.calendar_starts_json AS learner_calendar_starts,
            learners.monthly_unlock_code AS learner_unlock_code
     FROM inscriptions
     LEFT JOIN learners ON learners.code = inscriptions.access_code
     WHERE inscriptions.id = ?`
  ).bind(id).first();
  return json({ student: mapInscription(row, env) }, env, request.method === "POST" ? 201 : 200);
}
