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

for (const course of Object.values(data.niveaux)) {
  catalog.courses[course.id] = (course.modules || []).map((module) => ({
    id: module.id,
    lessons: (module.lessons || []).map((lesson) => lesson.id)
  }));
  keys[course.id] = {};
  for (const module of course.modules || []) {
    keys[course.id][module.id] = {
      quiz: (module.quiz?.questions || []).map((item) => item.answer),
      validation: (module.validation?.questions || []).map((item) => item.answer)
    };
  }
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
console.log("courses", Object.keys(catalog.courses).join(", "));
