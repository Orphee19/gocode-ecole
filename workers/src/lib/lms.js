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
  if (paidMonthCount(learner, id) > 0) return true;
  const tracks = parsePaidTracks(learner);
  return tracks.includes(id) || tracks.includes("*");
}

function gabonYmd(date = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Libreville",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).format(date);
}

function addMonthsYmd(ymd, count) {
  const [year, month, day] = String(ymd || "").split("-").map(Number);
  const cursor = new Date(Date.UTC(year, month - 1 + count, 1));
  const lastDay = new Date(Date.UTC(cursor.getUTCFullYear(), cursor.getUTCMonth() + 1, 0)).getUTCDate();
  const safeDay = Math.min(day || 1, lastDay);
  const out = new Date(Date.UTC(cursor.getUTCFullYear(), cursor.getUTCMonth(), safeDay));
  return out.toISOString().slice(0, 10);
}

export function parseCalendarStarts(row) {
  let parsed = {};
  try {
    const raw = JSON.parse(row?.calendar_starts_json || row?.learner_calendar_starts || "{}");
    if (raw && typeof raw === "object" && !Array.isArray(raw)) parsed = raw;
  } catch (_) {}
  const starts = {};
  Object.keys(parsed).forEach((key) => {
    const value = String(parsed[key] || "").trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) starts[safeNiveau(key)] = value;
  });
  return starts;
}

export function learnerCalendarStart(row, courseId) {
  const id = safeNiveau(courseId || row?.niveau);
  const stored = parseCalendarStarts(row)[id];
  if (stored) return stored;
  if (paidMonthCount(row, id) > 0) return gabonYmd();
  return "";
}

export function monthOpensOn(row, courseId, monthNumber) {
  const start = learnerCalendarStart(row, courseId);
  if (!start) return "";
  return addMonthsYmd(start, Math.max(0, Number(monthNumber) - 1));
}

export function calendarMonth(row, courseId, now = new Date()) {
  const id = safeNiveau(courseId || row?.niveau);
  const start = learnerCalendarStart(row, id);
  if (!start) return 0;
  const today = gabonYmd(now);
  if (today < start) return 0;
  let month = 1;
  while (month < 36 && today >= monthOpensOn(row, id, month + 1)) month += 1;
  return month;
}

export function formatGabonDate(ymd) {
  const [year, month, day] = String(ymd || "").split("-");
  if (!year || !month || !day) return "";
  return day + "/" + month + "/" + year;
}

export function parsePaidMonths(row) {
  let parsed = {};
  try {
    const raw = JSON.parse(row?.paid_months_json || row?.learner_paid_months || "{}");
    if (raw && typeof raw === "object" && !Array.isArray(raw)) parsed = raw;
  } catch (_) {}
  const months = {};
  Object.keys(parsed).forEach((key) => {
    const id = safeNiveau(key);
    const count = Math.max(0, Math.min(36, Number(parsed[key]) || 0));
    if (count > (months[id] || 0)) months[id] = count;
  });
  if (!Object.keys(months).length && (row?.paid_month || row?.access === "paid" || row?.learner_paid)) {
    parsePaidTracks(row).forEach((id) => {
      months[id] = Math.max(months[id] || 0, 1);
    });
  }
  return months;
}

export function paidMonthCount(row, courseId) {
  const id = safeNiveau(courseId || row?.niveau);
  return parsePaidMonths(row)[id] || 0;
}

export function grantPaidTrack(row, courseId) {
  return grantNextPaidMonth(row, courseId, null, { ignoreCalendar: true });
}

export function grantNextPaidMonth(row, courseId, env, options = {}) {
  const id = safeNiveau(courseId || row.niveau);
  const modules = courseModules(id);
  const paid = paidMonthCount(row, id);
  const next = paid + 1;
  if (!modules.length || next > modules.length) {
    const err = new Error("Tous les mois de cette formation sont déjà payés.");
    err.status = 409;
    err.expose = true;
    throw err;
  }
  if (next === 1) {
    const starts = parseCalendarStarts(row);
    if (!starts[id]) starts[id] = gabonYmd();
    row.calendar_starts_json = JSON.stringify(starts);
  }
  const openMonth = calendarMonth(row, id);
  if (!options.ignoreCalendar && next > 1 && openMonth < next) {
    const err = new Error(
      "Le mois " + next + " se règle à partir du " + formatGabonDate(monthOpensOn(row, id, next)) + "."
    );
    err.status = 409;
    err.expose = true;
    throw err;
  }
  const months = parsePaidMonths(row);
  months[id] = next;
  row.paid_months_json = JSON.stringify(months);
  const tracks = parsePaidTracks(row);
  if (!tracks.includes(id)) tracks.push(id);
  row.paid_tracks_json = JSON.stringify(tracks);
  row.paid_month = 1;
  row.access = "paid";
  return { month: next, opensOn: monthOpensOn(row, id, next) };
}

function monthIsOpen(row, courseId, monthNumber, env) {
  if (monthNumber < 1) return false;
  return paidMonthCount(row, courseId) >= monthNumber && calendarMonth(row, courseId) >= monthNumber;
}

export function canAccessMonth(row, courseId, monthNumber, env) {
  return monthIsOpen(row, courseId, monthNumber, env);
}

export function publicLearner(row, env) {
  let badges = [];
  let progress = {};
  try { badges = JSON.parse(row.badges_json || "[]"); } catch (_) {}
  try { progress = JSON.parse(row.progress_json || "{}"); } catch (_) {}
  const courseId = safeNiveau(row.niveau || "n1");
  const paidMonthsMap = parsePaidMonths(row);
  const paidTracks = Object.keys(paidMonthsMap).filter((id) => paidMonthsMap[id] > 0);
  const paidMonths = paidMonthsMap[courseId] || 0;
  const modules = courseModules(courseId);
  const openMonth = calendarMonth(row, courseId);
  return {
    code: row.code,
    name: row.name,
    niveau: row.niveau || "n1",
    paidTracks,
    paidMonths,
    paidMonth: paidMonths > 0,
    access: paidMonths > 0 ? "paid" : "free",
    calendarMonth: openMonth,
    courseMonths: modules.length,
    calendarStart: learnerCalendarStart(row, courseId) || null,
    nextMonthOpensOn: paidMonths < modules.length ? monthOpensOn(row, courseId, paidMonths + 1) || null : null,
    badges: Array.isArray(badges) ? badges : [],
    progress: progress && typeof progress === "object" ? progress : {}
  };
}

export async function getLearner(env, code) {
  return env.DB.prepare("SELECT * FROM learners WHERE code = ?").bind(normalizeCode(code)).first();
}

export async function saveLearner(env, row) {
  const paidMonthsMap = parsePaidMonths(row);
  const paidTracks = Object.keys(paidMonthsMap).filter((id) => paidMonthsMap[id] > 0);
  const paid = paidTracks.length > 0;
  const starts = parseCalendarStarts(row);
  paidTracks.forEach((id) => {
    if (!starts[id]) starts[id] = gabonYmd();
  });
  row.calendar_starts_json = JSON.stringify(starts);
  row.paid_months_json = JSON.stringify(paidMonthsMap);
  row.paid_tracks_json = JSON.stringify(paidTracks);
  row.paid_month = paid ? 1 : 0;
  row.access = paid ? "paid" : "free";
  if (!row.monthly_unlock_code) row.monthly_unlock_code = randomUnlockCode();

  await env.DB.prepare(
    `UPDATE learners
     SET name = ?, niveau = ?, paid_month = ?, access = ?, badges_json = ?, progress_json = ?,
         paid_tracks_json = ?, paid_months_json = ?, calendar_starts_json = ?, monthly_unlock_code = ?, updated_at = datetime('now')
     WHERE code = ?`
  ).bind(
    row.name,
    row.niveau,
    row.paid_month ? 1 : 0,
    row.access,
    row.badges_json,
    row.progress_json,
    row.paid_tracks_json,
    row.paid_months_json,
    row.calendar_starts_json,
    row.monthly_unlock_code,
    row.code
  ).run();
}

export async function issueLearnerToken(env, row) {
  const token = await signToken(
    { sub: row.code, role: "eleve", kind: "learner", name: row.name },
    env.JWT_SECRET
  );
  return { token, learner: publicLearner(row, env) };
}

function courseModules(niveau) {
  return CATALOG.courses[safeNiveau(niveau)] || [];
}

function moduleMonthNumber(niveau, moduleId) {
  const modules = courseModules(niveau);
  const index = modules.findIndex((module) => module.id === moduleId);
  return index >= 0 ? index + 1 : 0;
}

export function canAccessLesson(learner, moduleId, lessonId, env) {
  const modules = courseModules(learner.niveau);
  const monthNumber = moduleMonthNumber(learner.niveau, moduleId);
  if (monthNumber && monthIsOpen(learner, learner.niveau, monthNumber, env)) {
    const module = modules[monthNumber - 1];
    return !!module && module.lessons.includes(lessonId);
  }
  if (!modules.length || modules[0].id !== moduleId) return false;
  const index = modules[0].lessons.indexOf(lessonId);
  return index >= 0 && index < (CATALOG.freeLessons || 3);
}

export function canAccessPremium(learner, courseId, env, moduleId) {
  const id = safeNiveau(courseId || learner.niveau);
  if (moduleId) {
    const monthNumber = moduleMonthNumber(id, moduleId);
    return monthIsOpen(learner, id, monthNumber, env);
  }
  return paidMonthCount(learner, id) > 0 && calendarMonth(learner, id) >= 1;
}

export function monthAccessMessage(learner, moduleId, env) {
  const courseId = safeNiveau(learner.niveau);
  const monthNumber = moduleMonthNumber(courseId, moduleId) || 1;
  const openMonth = calendarMonth(learner, courseId);
  const paid = paidMonthCount(learner, courseId);
  if (openMonth < monthNumber) {
    const opens = monthOpensOn(learner, courseId, monthNumber);
    return opens
      ? "Le mois " + monthNumber + " ouvre le " + formatGabonDate(opens) + "."
      : "Le mois " + monthNumber + " ouvre un mois après le début de votre calendrier.";
  }
  if (paid < monthNumber) {
    return "Le mois " + monthNumber + " s'ouvre après le paiement de ce mois.";
  }
  return "Ce contenu appartient à un mois pas encore ouvert.";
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
      certificateCode: randomCertificateCode()
    });
  }
  return badges;
}

/** Ancien code lisible, conservé pour les attestations déjà délivrées. */
export function certificateCode(learner) {
  const niveau = String(safeNiveau(learner?.niveau)).toUpperCase();
  const tail = String(learner?.code || "").replace(/[^A-Za-z0-9]/g, "").slice(-4).toUpperCase() || "0000";
  return "GOC-" + niveau + "-" + tail;
}

/** Nouveau code : assez long pour ne pas se deviner à partir du niveau. */
export function randomCertificateCode() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(12));
  let body = "";
  for (const value of bytes) body += alphabet[value % alphabet.length];
  return "GOC-" + body;
}

export function parseBadges(row) {
  if (Array.isArray(row?.badges)) return row.badges;
  try {
    const parsed = JSON.parse(row?.badges_json || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch (_) {
    return [];
  }
}

export function badgeForCourse(row, niveau = row?.niveau) {
  const id = safeNiveau(niveau || "n1");
  return parseBadges(row).find((item) => item.id === id) || null;
}

export function storedCertificateCode(row) {
  const badge = badgeForCourse(row);
  if (badge?.certificateCode) return String(badge.certificateCode);
  return certificateCode(row);
}

export function certificateIssuedAt(row) {
  const badge = badgeForCourse(row);
  return badge?.earnedAt || new Date().toISOString();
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

export function followUp(row, env) {
  const empty = {
    percent: 0,
    lessonsDone: 0,
    lessons: 0,
    lastLesson: "",
    paidMonth: false,
    paidTracks: [],
    paidMonths: 0,
    calendarMonth: 0,
    courseMonths: 0,
    needsPayment: false
  };
  if (!row) return empty;

  const progress = (() => {
    try { return JSON.parse(row.learner_progress || row.progress_json || "{}"); }
    catch (_) { return {}; }
  })();
  const niveau = row.learner_niveau || row.niveau || "n1";
  const modules = courseModules(niveau);
  const paidSource = {
    paid_months_json: row.learner_paid_months || row.paid_months_json,
    calendar_starts_json: row.learner_calendar_starts || row.calendar_starts_json,
    paid_tracks_json: row.learner_paid_tracks || row.paid_tracks_json,
    paid_month: row.learner_paid ?? row.paid_month,
    access: row.learner_access || row.access,
    niveau
  };
  const paidMonthsMap = parsePaidMonths(paidSource);
  const paidTracks = Object.keys(paidMonthsMap).filter((id) => paidMonthsMap[id] > 0);
  const paidMonths = paidMonthCount(paidSource, niveau);
  const paidMonth = paidMonths > 0;
  const openMonth = calendarMonth(paidSource, niveau);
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
    paidMonths,
    calendarMonth: openMonth,
    courseMonths: modules.length,
    nextMonthOpensOn: paidMonths < modules.length ? monthOpensOn(paidSource, niveau, paidMonths + 1) || null : null,
    needsPayment: paidMonths < modules.length && (
      (paidMonths === 0 && freeFinished) ||
      (paidMonths > 0 && openMonth > paidMonths)
    )
  };
}

export function mapInscription(row, env) {
  const follow = followUp(row, env);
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
    paidMonths: follow.paidMonths,
    calendarMonth: follow.calendarMonth,
    courseMonths: follow.courseMonths,
    nextMonthOpensOn: follow.nextMonthOpensOn,
    needsPayment: follow.needsPayment
  };
}

export { createId, moduleProgress };
