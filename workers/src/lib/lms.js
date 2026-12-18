/** Progression LMS + inscriptions — logique métier Worker. */

import { CATALOG } from "../data/catalog.js";
import { QUIZ_KEYS } from "../data/quiz-keys.js";
import { createId } from "./ids.js";
import { signToken } from "./auth.js";
import { COURSE_TITLES } from "../data/prices.js";

/** Alias marketing → id canonique (aligné sur build-programs). */
const COURSE_ALIASES = {
  "bur-base": "bur-1",
  "bur-adv": "bur-3",
  n1: "py-1",
  n2: "py-2",
  complet: "py-3",
  web: "html-1",
  django: "dj-1",
  git: "html-1",
  algo: "algo-1"
};

export function normalizeCode(value) {
  return String(value || "")
    .trim()
    .toUpperCase()
    .replace(/[\u2010-\u2015\u2212\s]/g, "-")
    .replace(/-+/g, "-");
}

export function safeNiveau(niveau) {
  const raw = String(niveau || "n1").trim();
  const aliased = COURSE_ALIASES[raw] || raw;
  if (CATALOG.courses[aliased]) return aliased;
  if (CATALOG.courses[raw]) return raw;
  return "n1";
}

export function parsePaidTracks(row) {
  let tracks = [];
  try {
    const parsed = JSON.parse(row?.paid_tracks_json || "[]");
    if (Array.isArray(parsed)) tracks = parsed.map((item) => String(item || "").trim()).filter(Boolean);
  } catch (_) {}
  if (!tracks.length && (row?.paid_month || row?.access === "paid")) {
    tracks = [safeNiveau(row.niveau || "n1")];
  }
  return [...new Set(tracks.map((id) => safeNiveau(id)))];
}

export function hasPaidTrack(learner, courseId) {
  const id = safeNiveau(courseId || learner?.niveau);
  const tracks = parsePaidTracks(learner);
  return tracks.includes(id) || tracks.includes("*");
}

export function grantPaidTrack(row, courseId) {
  const id = safeNiveau(courseId || row.niveau);
  const tracks = parsePaidTracks(row);
  if (!tracks.includes(id)) tracks.push(id);
  row.paid_tracks_json = JSON.stringify(tracks);
  row.paid_month = 1;
  row.access = "paid";
  return row;
}

export function publicLearner(row) {
  let badges = [];
  let progress = {};
  try { badges = JSON.parse(row.badges_json || "[]"); } catch (_) {}
  try { progress = JSON.parse(row.progress_json || "{}"); } catch (_) {}
  const paidTracks = parsePaidTracks(row);
  const paid = hasPaidTrack(row, row.niveau);
  return {
    code: row.code,
    name: row.name,
    niveau: row.niveau || "n1",
    paidTracks,
    paidMonth: paid,
    access: paid ? "paid" : "free",
    badges: Array.isArray(badges) ? badges : [],
    progress: progress && typeof progress === "object" ? progress : {}
  };
}

export async function getLearner(env, code) {
  return env.DB.prepare("SELECT * FROM learners WHERE code = ?").bind(normalizeCode(code)).first();
}

export async function saveLearner(env, row) {
  const paidTracks = parsePaidTracks(row);
  const paid = paidTracks.length > 0;
  row.paid_tracks_json = JSON.stringify(paidTracks);
  row.paid_month = paid ? 1 : 0;
  row.access = paid ? "paid" : "free";
  if (!row.monthly_unlock_code) row.monthly_unlock_code = randomUnlockCode();

  await env.DB.prepare(
    `UPDATE learners
     SET name = ?, niveau = ?, paid_month = ?, access = ?, badges_json = ?, progress_json = ?,
         paid_tracks_json = ?, monthly_unlock_code = ?, updated_at = datetime('now')
     WHERE code = ?`
  ).bind(
    row.name,
    row.niveau,
    row.paid_month ? 1 : 0,
    row.access,
    row.badges_json,
    row.progress_json,
    row.paid_tracks_json,
    row.monthly_unlock_code,
    row.code
  ).run();
}

export async function issueLearnerToken(env, row) {
  const token = await signToken(
    { sub: row.code, role: "eleve", kind: "learner", name: row.name },
    env.JWT_SECRET
  );
  return { token, learner: publicLearner(row) };
}

function courseModules(niveau) {
  return CATALOG.courses[safeNiveau(niveau)] || [];
}

export function canAccessLesson(learner, moduleId, lessonId) {
  if (hasPaidTrack(learner, learner.niveau)) return true;
  const modules = courseModules(learner.niveau);
  if (!modules.length || modules[0].id !== moduleId) return false;
  const index = modules[0].lessons.indexOf(lessonId);
  return index >= 0 && index < (CATALOG.freeLessons || 3);
}

export function canAccessPremium(learner, courseId) {
  return hasPaidTrack(learner, courseId || learner.niveau);
}

function moduleProgress(progress, moduleId) {
  const current = progress[moduleId] || {};
  return {
    lessonsDone: Array.isArray(current.lessonsDone) ? current.lessonsDone : [],
    labsDone: Array.isArray(current.labsDone) ? current.labsDone : [],
    labScores: current.labScores && typeof current.labScores === "object" ? current.labScores : {},
    quizScore: current.quizScore ?? null,
    quizPassed: !!current.quizPassed,
    validationScore: current.validationScore ?? null,
    validationPassed: !!current.validationPassed
  };
}

export function awardBadges(row) {
  const learner = publicLearner(row);
  const modules = courseModules(learner.niveau);
  if (!modules.length) return learner.badges;
  const allDone = modules.every((module) => moduleProgress(learner.progress, module.id).validationPassed);
  if (!allDone) return learner.badges;
  const niveau = safeNiveau(learner.niveau);
  const badges = learner.badges.slice();
  if (!badges.some((item) => item.id === niveau)) {
    badges.push({
      id: niveau,
      name: "Badge " + (COURSE_TITLES[niveau] || niveau),
      earnedAt: new Date().toISOString(),
      certificateCode: certificateCode({ ...row, niveau })
    });
  }
  return badges;
}

/** Code lisible de l'attestation : GOC-{NIVEAU}-{4 derniers caractères du code d'accès}. */
export function certificateCode(learner) {
  const niveau = String(safeNiveau(learner?.niveau)).toUpperCase();
  const tail = String(learner?.code || "").replace(/[^A-Za-z0-9]/g, "").slice(-4).toUpperCase() || "0000";
  return "GOC-" + niveau + "-" + tail;
}

export function hasCourseBadge(learner) {
  const niveau = safeNiveau(learner?.niveau);
  let badges = learner?.badges;
  if (!Array.isArray(badges)) {
    try { badges = JSON.parse(learner?.badges_json || "[]"); } catch (_) { badges = []; }
  }
  return Array.isArray(badges) && badges.some((item) => item.id === niveau);
}

export function scoreAnswers(niveau, moduleId, type, answers) {
  const pack = QUIZ_KEYS[safeNiveau(niveau)]?.[moduleId]?.[type]
    || QUIZ_KEYS[niveau]?.[moduleId]?.[type];
  if (!Array.isArray(pack) || !pack.length) return null;
  const given = Array.isArray(answers) ? answers : [];
  let good = 0;
  pack.forEach((answer, index) => {
    if (Number(given[index]) === Number(answer)) good += 1;
  });
  const percent = Math.round((good / pack.length) * 100);
  const pass = type === "validation" ? (CATALOG.passValidation || 80) : (CATALOG.passQuiz || 70);
  return { good, total: pack.length, percent, passed: percent >= pass };
}

export function randomAccessCode() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  let body = "";
  for (const value of bytes) body += alphabet[value % alphabet.length];
  return "GC-" + body.slice(0, 4) + "-" + body.slice(4);
}

export function randomUnlockCode() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  let body = "";
  for (const value of bytes) body += alphabet[value % alphabet.length];
  return "MU-" + body.slice(0, 4) + "-" + body.slice(4);
}

export function accessCodeFromEmail(email) {
  return randomAccessCode();
}

export async function ensureUnlockCode(env, row) {
  if (!row) return row;
  if (row.monthly_unlock_code) return row;
  row.monthly_unlock_code = randomUnlockCode();
  await env.DB.prepare(
    "UPDATE learners SET monthly_unlock_code = ?, updated_at = datetime('now') WHERE code = ?"
  ).bind(row.monthly_unlock_code, row.code).run();
  return row;
}

export async function ensureLearner(env, { code, name, niveau, inscriptionId }) {
  const normalized = normalizeCode(code);
  const existing = await getLearner(env, normalized);
  if (existing) {
    if (!existing.monthly_unlock_code) await ensureUnlockCode(env, existing);
    return getLearner(env, normalized);
  }
  const unlock = randomUnlockCode();
  await env.DB.prepare(
    `INSERT INTO learners (code, inscription_id, name, niveau, paid_month, access, badges_json, progress_json, paid_tracks_json, monthly_unlock_code)
     VALUES (?, ?, ?, ?, 0, 'free', '[]', '{}', '[]', ?)`
  ).bind(normalized, inscriptionId || null, name || "Apprenant", safeNiveau(niveau || "n1"), unlock).run();
  return getLearner(env, normalized);
}

export function followUp(row) {
  const empty = {
    percent: 0,
    lessonsDone: 0,
    lessons: 0,
    lastLesson: "",
    paidMonth: false,
    paidTracks: [],
    needsPayment: false
  };
  if (!row) return empty;

  const progress = (() => {
    try { return JSON.parse(row.learner_progress || row.progress_json || "{}"); }
    catch (_) { return {}; }
  })();
  const niveau = row.learner_niveau || row.niveau || "n1";
  const modules = courseModules(niveau);
  const paidTracks = parsePaidTracks({
    paid_tracks_json: row.learner_paid_tracks || row.paid_tracks_json,
    paid_month: row.learner_paid ?? row.paid_month,
    access: row.learner_access || row.access,
    niveau
  });
  const paidMonth = hasPaidTrack({ paid_tracks_json: JSON.stringify(paidTracks), niveau }, niveau);
  let lessonsDone = 0;
  let lessons = 0;
  let lastLesson = "";

  modules.forEach((module, moduleIndex) => {
    const done = moduleProgress(progress, module.id).lessonsDone;
    lessons += module.lessons.length;
    lessonsDone += done.filter((id) => module.lessons.includes(id)).length;
    if (done.length) {
      const lessonId = done[done.length - 1];
      const lessonIndex = module.lessons.indexOf(lessonId);
      lastLesson = "Module " + (moduleIndex + 1) + " · leçon " + ((lessonIndex >= 0 ? lessonIndex : done.length - 1) + 1);
    }
  });

  const first = modules[0];
  const freeCount = CATALOG.freeLessons || 3;
  const firstDone = first ? moduleProgress(progress, first.id).lessonsDone : [];
  const freeFinished = !!first && first.lessons.slice(0, freeCount).every((id) => firstDone.includes(id));

  return {
    percent: lessons ? Math.round((lessonsDone / lessons) * 100) : 0,
    lessonsDone,
    lessons,
    lastLesson,
    paidMonth,
    paidTracks,
    needsPayment: !paidMonth && freeFinished
  };
}

export function mapInscription(row) {
  const follow = followUp(row);
  return {
    id: row.id,
    prenom: row.prenom,
    nom: row.nom,
    email: row.email,
    telephone: row.telephone,
    ville: row.ville,
    niveau: row.niveau,
    mode: row.mode,
    formule: row.formule,
    situation: row.situation,
    message: row.message,
    statut: row.statut,
    accessCode: row.access_code,
    unlockCode: row.learner_unlock_code || row.monthly_unlock_code || null,
    notes: row.notes,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    paymentAlertAt: row.payment_alert_at || null,
    progressPercent: follow.percent,
    lessonsDone: follow.lessonsDone,
    lessonsTotal: follow.lessons,
    lastLesson: follow.lastLesson,
    paidMonth: follow.paidMonth,
    paidTracks: follow.paidTracks,
    needsPayment: follow.needsPayment
  };
}

export { createId, moduleProgress };
