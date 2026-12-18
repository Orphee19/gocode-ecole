import fs from "node:fs";
import path from "node:path";
import { CURRICULUM } from "./curriculum.mjs";
import { SUITE } from "./curriculum-suite.mjs";
import { WEB } from "./curriculum-web.mjs";
import { CODE } from "./curriculum-code.mjs";
import { SUITE2 } from "./curriculum-suite2.mjs";
import { FINAL } from "./curriculum-final.mjs";
import { DATA } from "./curriculum-data.mjs";
import { PY3 } from "./curriculum-py3.mjs";
import { ALGO } from "./curriculum-algo.mjs";

const root = path.resolve(import.meta.dirname, "..");
const lessonsByCourse = { ...CURRICULUM, ...SUITE, ...WEB, ...CODE, ...SUITE2, ...FINAL, ...DATA, ...PY3, ...ALGO };

const schools = [
  { id: "bureautique", title: "École des outils bureautiques", countLabel: "3 programmes", summary: "Word, Excel, PowerPoint et Google Workspace : débutant, intermédiaire et expert.", tags: ["bureautique", "excel", "debutant"] },
  { id: "industrie", title: "École automatisme & informatique industrielle", countLabel: "3 programmes", summary: "Commande, GRAFCET, automates et supervision. L'étudiant voit le procédé réagir en direct.", tags: ["industrie", "automatisme", "debutant"] },
  { id: "algo", title: "École bases de la programmation & algorithmique", countLabel: "3 programmes", summary: "Penser le problème, écrire la logique, puis monter en structures et parcours — avant Python ou JavaScript.", tags: ["algo", "programmation", "debutant"] },
  { id: "design", title: "École de design UX/UI", countLabel: "1 programme", summary: "Recherche utilisateur, Figma, wireframes et interfaces prêtes pour le web.", tags: ["ux", "design", "figma"] },
  { id: "web", title: "École de développement web", countLabel: "9 programmes", summary: "HTML & CSS, JavaScript et Django, chacun en débutant, intermédiaire et expert. Git dès le premier mois.", tags: ["web", "html", "javascript", "django", "git"] },
  { id: "python", title: "École Python", countLabel: "3 programmes", summary: "Python débutant, intermédiaire et niveau 3 : 7 mois de cours, puis l'examen.", tags: ["python", "debutant"] },
  { id: "donnees", title: "École gestion des données & Big Data", countLabel: "3 programmes", summary: "Lire, nettoyer et expliquer des données, puis construire une petite chaîne Big Data.", tags: ["donnees", "bigdata", "sql", "debutant"] }
];

function price(comptant, months, monthly) {
  const mensuel = monthly * months;
  const deux = Math.max(comptant, Math.round((comptant + mensuel) / 2 / 1000) * 1000);
  return { comptant, deux, mensuel: Math.max(comptant, mensuel), monthly, months };
}

const courses = [
  course("bur-1", "bureautique", "Bureautique débutant", "Débutant", 3, price(45000, 3, 18000), "Dossier pro : CV, tableau de suivi, présentation.", ["bureautique", "debutant"], ["Fichiers et documents", "Word : styles et documents", "Excel essentiel et dossier pro"]),
  course("bur-2", "bureautique", "Bureautique intermédiaire", "Intermédiaire", 4, price(65000, 4, 18000), "Classeur de gestion pour une petite structure.", ["bureautique"], ["Formules et contrôles", "Tableaux croisés", "Modèles et publipostage", "Projet de gestion"]),
  course("bur-3", "bureautique", "Bureautique expert", "Expert", 3, price(68000, 3, 25000), "Tableau de bord ventes ou RH.", ["bureautique", "excel"], ["Power Query et nettoyage", "Tableaux de bord", "Introduction VBA et soutenance"]),
  course("auto-1", "industrie", "Automatisme débutant", "Débutant", 4, price(110000, 4, 30000), "Cycle d'une machine simulée, marche/arrêt et sécurité.", ["industrie", "automatisme", "debutant"], ["Électricité de commande", "Capteurs et actionneurs", "GRAFCET de base", "Projet machine simulée"]),
  course("auto-2", "industrie", "Automatisme intermédiaire", "Intermédiaire", 4, price(145000, 4, 38000), "Convoyeur ou pompage avec modes et alarmes.", ["industrie", "automatisme"], ["Ladder et temporisations", "Modes manuel et automatique", "Alarmes et défauts", "Projet convoyeur"]),
  course("auto-3", "industrie", "Informatique industrielle expert", "Expert", 4, price(175000, 4, 45000), "Mini-supervision : états, courbes et journal d'alarmes.", ["industrie", "automatisme"], ["Supervision et synoptique", "Mesures et seuils", "Consignes et journal", "Projet supervision"]),
  course("algo-1", "algo", "Bases de la programmation", "Débutant", 3, price(85000, 3, 30000), "Mini outil notes : moyenne, min, max et 3 tests.", ["algo", "programmation", "debutant"], ["Penser le problème", "Variables et expressions", "Conditions", "Boucles, tableaux et projet"]),
  course("algo-2", "algo", "Algorithmique intermédiaire", "Intermédiaire", 4, price(120000, 4, 35000), "Planning de tâches sous contrainte, testé et documenté.", ["algo", "programmation"], ["Fonctions et décomposition", "Recherche, tri et coût", "Récursivité et invariants", "Projet planning"]),
  course("algo-3", "algo", "Algorithmique expert", "Expert", 4, price(155000, 4, 42000), "Itinéraire sur graphe, score prouvé et soutenance portfolio.", ["algo", "programmation"], ["Structures de données", "Graphes et parcours", "Optimisation et revue", "Projet itinéraire"]),
  course("ux", "design", "UX / UI Design avec Figma", "Parcours", 3, price(120000, 3, 42000), "Prototype Figma d'une application.", ["ux", "design", "figma", "debutant"], ["Recherche utilisateur", "Parcours, wireframes et prototype", "Interface, test et correction"]),
  course("html-1", "web", "HTML & CSS débutant", "Débutant", 3, price(85000, 3, 30000), "Site vitrine d'une page, aperçu en direct.", ["web", "html", "css", "debutant"], ["HTML sémantique", "CSS et mise en page", "Git, GitHub et projet"]),
  course("html-2", "web", "HTML & CSS intermédiaire", "Intermédiaire", 3, price(105000, 3, 38000), "Site multi-pages responsive.", ["web", "html", "css"], ["Mise en page responsive", "Formulaires et médias", "Projet multi-pages"]),
  course("html-3", "web", "HTML & CSS expert", "Expert", 4, price(140000, 4, 45000), "Interface accessible et soignée, prête portfolio.", ["web", "html", "css"], ["Accessibilité", "Composants CSS", "Performance", "Projet portfolio"]),
  course("js-1", "web", "JavaScript débutant", "Débutant", 3, price(90000, 3, 30000), "Page interactive : menu, formulaire, résultat immédiat.", ["web", "javascript", "debutant"], ["Bases JavaScript", "DOM, clic et formulaire", "Projet interactif et Git"]),
  course("js-2", "web", "JavaScript intermédiaire", "Intermédiaire", 4, price(145000, 4, 38000), "Application navigateur avec données locales.", ["web", "javascript"], ["Tableaux et objets", "JSON et chargement", "Organisation du code", "Projet application"]),
  course("js-3", "web", "JavaScript expert", "Expert", 4, price(175000, 4, 45000), "Application complète, tests manuels et README GitHub.", ["web", "javascript"], ["Modules, état et rendu", "API et erreurs", "Tests, README et Git", "Projet final"]),
  course("dj-1", "web", "Django débutant", "Débutant", 3, price(95000, 3, 30000), "Site Django avec pages et modèle simple.", ["web", "django", "python", "debutant"], ["Projet Django et Git", "Modèles, migrations et admin", "Vues, templates et projet"]),
  course("dj-2", "web", "Django intermédiaire", "Intermédiaire", 4, price(150000, 4, 38000), "Application CRUD avec comptes utilisateurs.", ["web", "django"], ["Formulaires et validation", "Comptes et pages protégées", "CRUD réservé au propriétaire", "Projet métier"]),
  course("dj-3", "web", "Django expert", "Expert", 4, price(180000, 4, 45000), "Application déployable, API et documentation.", ["web", "django"], ["API JSON et documentation", "Droits et données sensibles", "Mise en ligne", "Projet final"]),
  course("py-1", "python", "Python débutant", "Débutant", 4, price(110000, 4, 30000), "Outil console utile, exécuté dans le navigateur.", ["python", "debutant", "algo"], ["Scripts, types et saisie", "Conditions et boucles", "Fonctions et listes", "Projet console et Git"]),
  course("py-2", "python", "Python intermédiaire", "Intermédiaire", 4, price(145000, 4, 38000), "Script de traitement de fichiers et données.", ["python"], ["Fichiers et erreurs", "Dictionnaires et modules", "CSV et totaux", "Projet données"]),
  course("py-3", "python", "Python niveau 3", "Expert", 8, price(340000, 8, 45000), "7 mois de cours, 8e mois : examen et projet soutenu.", ["python", "avance"], ["Programmation orientée objet", "SQL", "Tests", "API Python", "Données", "Projet guidé", "Préparation de l'examen", "Examen et soutenance"], "7 mois de cours + 1 mois d'examen"),
  course("data-1", "donnees", "Données débutant", "Débutant", 4, price(120000, 4, 30000), "Dossier ventes du mois : fichier propre, 5 réponses et un graphique.", ["donnees", "bigdata", "debutant"], ["Lire un tableau", "Nettoyer les données", "Calculer et conclure", "SQL de base et projet"]),
  course("data-2", "donnees", "Données intermédiaire", "Intermédiaire", 4, price(155000, 4, 40000), "Tableau de bord d'une petite structure, avec une note au responsable.", ["donnees", "bigdata", "sql"], ["SQL : jointures et regroupements", "Python et pandas", "Qualité des données", "Tableau de bord et projet"]),
  course("data-3", "donnees", "Big Data expert", "Expert", 4, price(185000, 4, 48000), "Mini-chaîne de données, du fichier brut au tableau publié.", ["donnees", "bigdata"], ["Fichiers, bases et entrepôt", "Pipeline de données", "Grands volumes", "Gouvernance et projet"])
];

function course(id, schoolId, title, level, months, priceValue, project, tags, modules, durationLabel) {
  return {
    id, schoolId, title, level,
    duration: durationLabel || (months + " mois"),
    months, weeks: months * 4,
    summary: project,
    goal: level + " · projet certifiant",
    badge: "Badge " + title,
    project,
    followUp: "Chaque semaine : 3 leçons, un exercice guidé, un exercice seul, un QCM à 70 % puis une validation à 80 %. L'école voit l'avancement. Le projet se dépose en fin de niveau.",
    tags,
    image: "assets/photos/courses/" + id + ".jpg",
    tone: level === "Expert" ? "tone-peach" : level === "Intermédiaire" ? "tone-lavender" : "tone-mint",
    price: priceValue,
    modulesOutline: modules
  };
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function teachDetail(item) {
  const tip = {
    print: "affiche un résultat dans la console — c’est votre premier feedback.",
    Variable: "donne un nom clair à une valeur pour la réutiliser.",
    Exécution: "lance le script pour vérifier le résultat réel, pas seulement le texte.",
    str: "texte entre guillemets : noms, messages, codes.",
    int: "nombre entier : prix en FCFA sans centimes, quantités.",
    float: "nombre décimal : taux, moyennes, mesures.",
    input: "lit ce que l’utilisateur tape — toujours d’abord du texte.",
    Conversion: "transforme une saisie texte en nombre avant de calculer.",
    Affichage: "montre le résultat pour que l’utilisateur comprenne.",
    if: "exécute un bloc seulement si la condition est vraie.",
    else: "gère le cas contraire — obligatoire dès qu’il y a deux issues.",
    Comparaison: "utilise ==, !=, <, >, <=, >= avec des valeurs du même type.",
    for: "parcourt une liste ou une plage connue à l’avance.",
    while: "répète tant qu’une condition reste vraie — pensez à l’arrêt.",
    def: "déclare une fonction réutilisable.",
    Paramètre: "valeur reçue par la fonction à l’appel.",
    return: "renvoie un résultat utilisable ailleurs dans le programme.",
    append: "ajoute un élément à la fin d’une liste.",
    Liste: "collection ordonnée d’éléments indexés à partir de 0."
  };
  const extra = tip[item] || "retenez ce point, puis retrouvez-le dans l’exemple et l’exercice.";
  return "<li><strong>" + escapeHtml(item) + "</strong> — " + escapeHtml(extra) + "</li>";
}

function defaultMistakes(lesson) {
  if (Array.isArray(lesson.mistakes) && lesson.mistakes.length) return lesson.mistakes;
  return [
    "Coder sans relire l’objectif ni l’exemple.",
    "Modifier une valeur sans relancer le script.",
    "Mélanger texte et nombre sans conversion (surtout avec input)."
  ];
}

function lessonHtml(course, moduleTitle, lesson, moduleIndex, lessonIndex) {
  const points = lesson.teach.map(teachDetail).join("");
  const why = lesson.explain
    || ("Cette leçon du module « " + moduleTitle + " » vous prépare au projet « " + course.project + " ». Travaillez avec des cas concrets (prix en FCFA, quantités, messages clairs) comme en situation réelle.");
  const codeBlock = lesson.code
    ? "<pre><code>" + escapeHtml(lesson.code).replace(/\n/g, "\n") + "</code></pre>"
    : "";
  const exampleBlock = codeBlock
    || ("<p>" + escapeHtml(lesson.example) + "</p>");
  const stepItems = (lesson.steps && lesson.steps.length
    ? lesson.steps
    : [
      "Lisez l’objectif et les notions clés ci-dessus.",
      "Reproduisez l’exemple, puis exécutez pour voir le résultat.",
      lesson.guided,
      "Ensuite : " + lesson.solo
    ]).map((item, i) => "<li><strong>Étape " + (i + 1) + ".</strong> " + escapeHtml(item) + "</li>").join("");
  const mistakes = defaultMistakes(lesson).map((item) => "<li>" + escapeHtml(item) + "</li>").join("");
  const projectNote = moduleIndex === course.modulesOutline.length - 1 && lessonIndex === 2
    ? "<p class=\"lesson-callout\"><strong>Projet du niveau :</strong> " + escapeHtml(course.project) + "</p>"
    : "";
  const success = lesson.success
    || "Vous savez expliquer l’objectif, exécuter l’exemple, et produire le résultat demandé sans recopier à l’aveugle.";

  return [
    "<section class=\"lesson-block\">",
    "<h2>Objectif</h2>",
    "<p>" + escapeHtml(lesson.goal) + "</p>",
    "<p class=\"lesson-meta\">Module « " + escapeHtml(moduleTitle) + " » · " + escapeHtml(String(lesson.minutes || 20)) + " min de travail actif</p>",
    "</section>",
    "<section class=\"lesson-block\">",
    "<h2>Pourquoi c’est important</h2>",
    "<p>" + escapeHtml(why) + "</p>",
    "</section>",
    "<section class=\"lesson-block\">",
    "<h2>Notions à maîtriser</h2>",
    "<ul class=\"lesson-teach\">" + points + "</ul>",
    "</section>",
    "<section class=\"lesson-block\">",
    "<h2>Exemple commenté</h2>",
    exampleBlock,
    lesson.code ? "<p><strong>Ce que fait cet exemple :</strong> " + escapeHtml(lesson.example) + "</p>" : "",
    "</section>",
    "<section class=\"lesson-block\">",
    "<h2>Exercice guidé (pas à pas)</h2>",
    "<ol class=\"lesson-steps\">" + stepItems + "</ol>",
    "</section>",
    "<section class=\"lesson-block\">",
    "<h2>À vous</h2>",
    "<p>" + escapeHtml(lesson.solo) + "</p>",
    "<p><strong>Critère de réussite :</strong> " + escapeHtml(success) + "</p>",
    "</section>",
    "<section class=\"lesson-block\">",
    "<h2>Erreurs fréquentes</h2>",
    "<ul>" + mistakes + "</ul>",
    "</section>",
    "<section class=\"lesson-block\">",
    "<h2>Avant de marquer terminé</h2>",
    "<ul>",
    "<li>J’ai exécuté l’exemple et compris le résultat.</li>",
    "<li>J’ai fait l’exercice guidé sans sauter d’étape.</li>",
    "<li>Si quelque chose reste flou, j’ai posé ma question dans le cadre ci-dessous.</li>",
    "</ul>",
    projectNote,
    "</section>"
  ].join("");
}

function buildTrack(courseItem) {
  const packs = lessonsByCourse[courseItem.id];
  if (!packs || packs.length !== courseItem.modulesOutline.length) {
    throw new Error("Programme incomplet pour " + courseItem.id);
  }
  const prefix = courseItem.id.replace(/[^a-z0-9]/g, "");
  const modules = courseItem.modulesOutline.map((title, index) => {
    const pack = packs[index];
    const exam = courseItem.id === "py-3" && index === courseItem.modulesOutline.length - 1;
    return {
      id: prefix + "m" + (index + 1),
      title,
      month: exam ? "Mois 8 · Examen" : "Mois " + (index + 1),
      summary: title + ". Trois leçons, deux exercices, un QCM à 70 %, puis une validation à 80 %.",
      lessons: pack.lessons.map((lesson, lessonIndex) => ({
        id: "l" + (lessonIndex + 1),
        title: lesson.title,
        minutes: lesson.minutes,
        content: lessonHtml(courseItem, title, lesson, index, lessonIndex)
      })),
      quiz: { title: "QCM — " + title, questions: pack.quiz },
      validation: { title: (exam ? "Examen — " : "Validation — ") + title, questions: pack.validation }
    };
  });
  return { id: courseItem.id, title: courseItem.title, duration: courseItem.duration, modules };
}

const missing = courses.filter((item) => !lessonsByCourse[item.id]).map((item) => item.id);
if (missing.length) throw new Error("Cours sans leçons : " + missing.join(", "));

const tracks = {};
for (const item of courses) tracks[item.id] = buildTrack(item);
const aliases = { "bur-base": "bur-1", "bur-adv": "bur-3", n1: "py-1", n2: "py-2", complet: "py-3", web: "html-1", django: "dj-1", git: "html-1", algo: "algo-1" };
for (const [alias, target] of Object.entries(aliases)) {
  tracks[alias] = { ...tracks[target], id: alias, aliasOf: target };
}

const coursesJs = `window.COURSES_DATA = ${JSON.stringify({ inscriptionFee: 10000, schools, courses }, null, 2)};
window.COURSES_DATA.byId = Object.fromEntries(window.COURSES_DATA.courses.map((course) => [course.id, course]));
window.COURSES_DATA.schoolsById = Object.fromEntries(window.COURSES_DATA.schools.map((school) => [school.id, school]));
`;

const tracksJs = `(function () {
  const data = window.LMS_DATA;
  if (!data) return;
  const tracks = ${JSON.stringify(tracks)};
  Object.keys(tracks).forEach((id) => { data.niveaux[id] = tracks[id]; });
})();
`;

fs.writeFileSync(path.join(root, "js/courses-data.js"), coursesJs);
fs.writeFileSync(path.join(root, "js/lms-tracks.js"), tracksJs);
console.log("courses", courses.length, "tracks", Object.keys(tracks).length);
