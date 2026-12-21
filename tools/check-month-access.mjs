import {
  calendarMonth,
  canAccessLesson,
  canAccessPremium,
  grantNextPaidMonth,
  monthOpensOn,
  paidMonthCount
} from "../workers/src/lib/lms.js";

const env = {};

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

const learner = {
  niveau: "html-1",
  paid_month: 0,
  access: "free",
  paid_tracks_json: "[]",
  paid_months_json: "{}",
  calendar_starts_json: "{}"
};

assert(calendarMonth(learner, "html-1") === 0, "pas de calendrier avant le premier paiement");
assert(canAccessLesson(learner, "html1m1", "l1", env) === true, "leçon gratuite");
assert(canAccessPremium(learner, "html-1", env, "html1m1") === false, "QCM fermé avant paiement");

grantNextPaidMonth(learner, "html-1", env);
assert(paidMonthCount(learner, "html-1") === 1, "mois 1 enregistré");
assert(calendarMonth(learner, "html-1") === 1, "le calendrier personnel commence au paiement");
assert(canAccessPremium(learner, "html-1", env, "html1m1") === true, "exercices du mois 1");
assert(canAccessPremium(learner, "html-1", env, "html1m2") === false, "mois 2 encore fermé");
assert(monthOpensOn(learner, "html-1", 2) > monthOpensOn(learner, "html-1", 1), "le mois 2 a sa propre date");

const started = JSON.parse(learner.calendar_starts_json)["html-1"];
assert(calendarMonth({ ...learner, calendar_starts_json: JSON.stringify({ "html-1": started }) }, "html-1", new Date(started + "T12:00:00Z")) === 1, "jour de départ");

let blocked = false;
try {
  grantNextPaidMonth(learner, "html-1", env);
} catch (err) {
  blocked = /mois 2/i.test(err.message);
}
assert(blocked, "paiement du mois 2 refusé avant le calendrier personnel");

console.log(JSON.stringify({ ok: true, calendarStart: started, calendarMonth: calendarMonth(learner, "html-1") }));
