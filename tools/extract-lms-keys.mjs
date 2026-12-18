import fs from "node:fs";
import vm from "node:vm";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const context = { window: {} };
context.window.window = context.window;
vm.createContext(context);
vm.runInContext(fs.readFileSync(path.join(root, "js/lms-data.js"), "utf8"), context);
vm.runInContext(fs.readFileSync(path.join(root, "js/lms-tracks.js"), "utf8"), context);

const data = context.window.LMS_DATA;
const catalog = { freeLessons: 3, passQuiz: data.passQuiz, passValidation: data.passValidation, courses: {} };
const keys = {};

/** PRNG déterministe (même rebuild → mêmes positions). */
function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashSeed(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Mélange les choix et met à jour l'index de la bonne réponse. */
function shuffleQuestion(question, seedKey) {
  const choices = Array.isArray(question.choices) ? question.choices.slice() : [];
  const answer = Number(question.answer);
  if (choices.length < 2 || !Number.isInteger(answer) || answer < 0 || answer >= choices.length) {
    return question;
  }
  const indexed = choices.map((text, index) => ({ text, index }));
  const rng = mulberry32(hashSeed(seedKey));
  for (let i = indexed.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = indexed[i];
    indexed[i] = indexed[j];
    indexed[j] = tmp;
  }
  return {
    ...question,
    choices: indexed.map((item) => item.text),
    answer: indexed.findIndex((item) => item.index === answer)
  };
}

let totalQuestions = 0;
let answerAtZero = 0;

for (const course of Object.values(data.niveaux)) {
  catalog.courses[course.id] = (course.modules || []).map((module) => ({
    id: module.id,
    lessons: (module.lessons || []).map((lesson) => lesson.id)
  }));
  keys[course.id] = {};
  for (const module of course.modules || []) {
    for (const type of ["quiz", "validation"]) {
      const pack = module[type];
      if (!pack?.questions) continue;
      pack.questions = pack.questions.map((item, index) => {
        const shuffled = shuffleQuestion(item, course.id + ":" + module.id + ":" + type + ":" + index);
        totalQuestions += 1;
        if (Number(shuffled.answer) === 0) answerAtZero += 1;
        return shuffled;
      });
    }
    keys[course.id][module.id] = {
      quiz: (module.quiz?.questions || []).map((item) => item.answer),
      validation: (module.validation?.questions || []).map((item) => item.answer)
    };
  }
}

const zeroShare = totalQuestions ? answerAtZero / totalQuestions : 1;
if (totalQuestions > 50 && zeroShare > 0.45) {
  console.error(
    "QCM trop prévisibles après mélange : " +
      Math.round(zeroShare * 100) +
      "% de bonnes réponses en position 0 (" +
      answerAtZero +
      "/" +
      totalQuestions +
      ")."
  );
  process.exit(1);
}

const outDir = path.join(root, "workers/src/data");
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(
  path.join(outDir, "catalog.js"),
  `/** Catalogue cours — généré, ne pas éditer à la main. */\nexport const CATALOG = ${JSON.stringify(catalog, null, 2)};\n`
);
fs.writeFileSync(
  path.join(outDir, "quiz-keys.js"),
  `/** Corrigés QCM — généré, jamais envoyé au navigateur. */\nexport const QUIZ_KEYS = ${JSON.stringify(keys, null, 2)};\n`
);

for (const course of Object.values(data.niveaux)) {
  for (const module of course.modules || []) {
    for (const question of module.quiz?.questions || []) delete question.answer;
    for (const question of module.validation?.questions || []) delete question.answer;
  }
}
const publicTracks = {};
for (const course of Object.values(data.niveaux)) publicTracks[course.id] = course;
fs.writeFileSync(
  path.join(root, "js/lms-tracks.js"),
  `(function () {\n  const data = window.LMS_DATA;\n  if (!data) return;\n  const tracks = ${JSON.stringify(publicTracks)};\n  Object.keys(tracks).forEach((id) => { data.niveaux[id] = tracks[id]; });\n})();\n`
);
console.log(
  "courses",
  Object.keys(catalog.courses).join(", "),
  "| QCM mélangés",
  totalQuestions,
  "| bonnes réponses en A :",
  Math.round(zeroShare * 100) + "%"
);
