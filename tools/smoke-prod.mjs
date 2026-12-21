/**
 * Smoke test production (sans envoi Brevo requis).
 * Usage : node tools/smoke-prod.mjs
 * Option : GOCODE_API=https://... node tools/smoke-prod.mjs
 */

const API = (process.env.GOCODE_API || "https://gocode-api.orpheengouessi0810.workers.dev").replace(/\/$/, "");
const SITE = (process.env.GOCODE_SITE || "https://gocode-ecole.pages.dev").replace(/\/$/, "");

async function call(pathname, options = {}) {
  const response = await fetch(API + pathname, {
    ...options,
    headers: {
      "content-type": "application/json",
      ...(options.headers || {})
    }
  });
  const text = await response.text();
  let body = null;
  try { body = JSON.parse(text); } catch { body = { raw: text }; }
  return { status: response.status, body };
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

const health = await call("/api/health");
assert(health.status === 200 && health.body?.ok === true, "API /api/health KO");
if (health.body?.auth) {
  assert(health.body.auth.jwtReady === true, "JWT_SECRET absent sur le Worker (auth.jwtReady=false)");
} else {
  console.warn("WARN: /api/health sans champ auth — Worker à redéployer pour le diagnostic JWT.");
}
if (health.body?.mail && !health.body.mail.sendReady) {
  console.warn("WARN: BREVO_API_KEY absent — inscriptions OK mais e-mails non envoyés.");
} else if (!health.body?.mail) {
  console.warn("WARN: /api/health sans champ mail — Worker à redéployer.");
}
if (health.body?.mail && health.body.mail.receiveReady === false) {
  console.warn("WARN: BREVO_INBOUND_SECRET absent — les réponses ne peuvent pas entrer dans l'espace école.");
}

const site = await fetch(SITE + "/");
assert(site.ok, "Site Pages KO : " + SITE);

const stamp = Date.now();
const inscription = await call("/api/inscriptions", {
  method: "POST",
  body: JSON.stringify({
    prenom: "Smoke",
    nom: "Prod",
    email: "smoke.prod." + stamp + "@example.invalid",
    telephone: "077000000",
    ville: "Libreville",
    niveau: "py-1",
    formule: "mensuel"
  })
});
assert(inscription.status === 201 || inscription.status === 200, "Inscription KO: " + inscription.status);
const accessCode = inscription.body?.accessCode || "";
assert(/^GC-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(accessCode), "accessCode attendu GC-XXXX-XXXX, reçu: " + accessCode);

const login = await call("/api/lms/login", {
  method: "POST",
  body: JSON.stringify({ code: accessCode })
});
assert(login.status === 200 && login.body?.token, "Login LMS KO");
const token = login.body.token;
const learner = login.body.learner;
assert(learner?.paidMonth !== true, "Nouvel apprenant ne doit pas être payé");

const scopedReady = Array.isArray(learner?.paidTracks);
if (!scopedReady) {
  console.warn("WARN: paidTracks absent — déploiement hardening pas encore live.");
} else {
  assert(learner.paidTracks.length === 0, "Nouveau compte ne doit avoir aucune formation payée");
}

const sharedLeak = await call("/api/lms/unlock", {
  method: "POST",
  headers: { Authorization: "Bearer " + token },
  body: JSON.stringify({ code: "MOIS-GOCODE", courseId: "py-1" })
});
assert(sharedLeak.status === 401, "L'ancien code partagé MOIS-GOCODE ne doit plus débloquer");

const badPersonal = await call("/api/lms/unlock", {
  method: "POST",
  headers: { Authorization: "Bearer " + token },
  body: JSON.stringify({ code: "MU-FAKE-CODE", courseId: "py-1" })
});
assert(badPersonal.status === 401, "Code personnel invalide doit être refusé");

console.log(JSON.stringify({
  ok: true,
  api: API,
  site: SITE,
  env: health.body.env || null,
  jwtReady: health.body.auth?.jwtReady ?? null,
  mailSendReady: health.body.mail?.sendReady ?? null,
  inscription: inscription.status,
  accessCodePattern: true,
  learnerLogin: login.status,
  paidTracksScoped: scopedReady,
  sharedCodeRejected: true
}, null, 2));
