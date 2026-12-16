import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");

const schools = [
  { id: "bureautique", title: "École des outils bureautiques", countLabel: "3 programmes", summary: "Word, Excel, PowerPoint et Google Workspace : débutant, intermédiaire et expert.", tags: ["bureautique", "excel", "debutant"] },
  { id: "industrie", title: "École automatisme & informatique industrielle", countLabel: "3 programmes", summary: "Commande, GRAFCET, automates et supervision. L'étudiant voit le procédé réagir en direct.", tags: ["industrie", "automatisme", "debutant"] },
  { id: "design", title: "École de design UX/UI", countLabel: "1 programme", summary: "Recherche utilisateur, Figma, wireframes et interfaces prêtes pour le web.", tags: ["ux", "design", "figma"] },
  { id: "web", title: "École de développement web", countLabel: "9 programmes", summary: "HTML & CSS, JavaScript et Django, chacun en débutant, intermédiaire et expert. Git dès le premier mois.", tags: ["web", "html", "javascript", "django", "git"] },
  { id: "python", title: "École Python", countLabel: "3 programmes", summary: "Python débutant, intermédiaire et niveau 3 : 7 mois de cours, puis l'examen.", tags: ["python", "algo", "debutant"] }
];

function price(comptant, months, monthly) {
  const mensuel = monthly * months;
  const deux = Math.max(comptant, Math.round((comptant + mensuel) / 2 / 1000) * 1000);
  return { comptant, deux, mensuel: Math.max(comptant, mensuel), monthly, months };
}

const courses = [
  course("bur-1", "bureautique", "Bureautique débutant", "Débutant", 3, price(45000, 3, 18000), "Dossier pro : CV, tableau de suivi, présentation.", ["bureautique", "debutant"], ["Prise en main et fichiers", "Word : styles et documents", "Excel essentiel et graphiques"]),
  course("bur-2", "bureautique", "Bureautique intermédiaire", "Intermédiaire", 4, price(65000, 4, 18000), "Classeur de gestion pour une petite structure.", ["bureautique"], ["Formules et contrôles", "Tableaux croisés", "Modèles et publipostage", "Projet de gestion"]),
  course("bur-3", "bureautique", "Bureautique expert", "Expert", 3, price(68000, 3, 25000), "Tableau de bord ventes ou RH.", ["bureautique", "excel"], ["Power Query et nettoyage", "Tableaux de bord", "Introduction VBA et soutenance"]),
  course("auto-1", "industrie", "Automatisme débutant", "Débutant", 4, price(110000, 4, 30000), "Cycle d'une machine simulée, marche/arrêt et sécurité.", ["industrie", "automatisme", "debutant"], ["Électricité de commande", "Capteurs et actionneurs", "GRAFCET de base", "Projet machine simulée"]),
  course("auto-2", "industrie", "Automatisme intermédiaire", "Intermédiaire", 4, price(145000, 4, 38000), "Convoyeur ou pompage avec modes et alarmes.", ["industrie", "automatisme"], ["Ladder et temporisations", "Modes manu / auto", "Alarmes et défauts", "Projet convoyeur"]),
  course("auto-3", "industrie", "Informatique industrielle expert", "Expert", 4, price(175000, 4, 45000), "Mini-supervision : états, courbes et journal d'alarmes.", ["industrie", "automatisme"], ["Supervision et synoptique", "Mesures temps réel", "Journal et consignes", "Projet supervision"]),
  course("ux", "design", "UX / UI Design avec Figma", "Parcours", 3, price(120000, 3, 42000), "Prototype Figma d'une application.", ["ux", "design", "figma", "debutant"], ["Recherche UX", "Wireframes et Figma", "UI et projet prototype"]),
  course("html-1", "web", "HTML & CSS débutant", "Débutant", 3, price(85000, 3, 30000), "Site vitrine d'une page, aperçu en direct.", ["web", "html", "css", "debutant"], ["HTML sémantique", "CSS et mise en page", "Git, GitHub et projet"]),
  course("html-2", "web", "HTML & CSS intermédiaire", "Intermédiaire", 3, price(105000, 3, 38000), "Site multi-pages responsive.", ["web", "html", "css"], ["Responsive", "Formulaires et médias", "Projet multi-pages"]),
  course("html-3", "web", "HTML & CSS expert", "Expert", 4, price(140000, 4, 45000), "Interface accessible et soignée, prête portfolio.", ["web", "html", "css"], ["Accessibilité", "Composants CSS", "Performance", "Projet portfolio"]),
  course("js-1", "web", "JavaScript débutant", "Débutant", 3, price(90000, 3, 30000), "Page interactive : menu, formulaire, résultat immédiat.", ["web", "javascript", "debutant"], ["Bases JavaScript", "DOM et événements", "Git et projet interactif"]),
  course("js-2", "web", "JavaScript intermédiaire", "Intermédiaire", 4, price(145000, 4, 38000), "Application navigateur avec données locales.", ["web", "javascript"], ["Tableaux et objets", "Fetch et JSON", "Organisation du code", "Projet application"]),
  course("js-3", "web", "JavaScript expert", "Expert", 4, price(175000, 4, 45000), "Application complète, tests manuels et README GitHub.", ["web", "javascript"], ["Modules et état", "API et erreurs", "Qualité et Git", "Projet final"]),
  course("dj-1", "web", "Django débutant", "Débutant", 3, price(95000, 3, 30000), "Site Django avec pages et modèle simple.", ["web", "django", "python", "debutant"], ["Projet Django et Git", "Modèles et admin", "Vues, templates, projet"]),
  course("dj-2", "web", "Django intermédiaire", "Intermédiaire", 4, price(150000, 4, 38000), "Application CRUD avec comptes utilisateurs.", ["web", "django"], ["Formulaires", "Authentification", "CRUD protégé", "Projet métier"]),
  course("dj-3", "web", "Django expert", "Expert", 4, price(180000, 4, 45000), "Application déployable, API et documentation.", ["web", "django"], ["API", "Sécurité", "Déploiement", "Projet final"]),
  course("py-1", "python", "Python débutant", "Débutant", 4, price(110000, 4, 30000), "Outil console utile, exécuté dans le navigateur.", ["python", "debutant", "algo"], ["Logique et premiers scripts", "Conditions et boucles", "Fonctions et listes", "Git et projet console"]),
  course("py-2", "python", "Python intermédiaire", "Intermédiaire", 4, price(145000, 4, 38000), "Script de traitement de fichiers et données.", ["python"], ["Fichiers et erreurs", "Dictionnaires et modules", "Données tabulaires", "Projet données"]),
  course("py-3", "python", "Python niveau 3", "Expert", 8, price(340000, 8, 45000), "7 mois de cours, 8e mois : examen et projet soutenu.", ["python", "avance"], ["POO", "SQL", "Tests", "API Python", "Données", "Projet guidé", "Préparation examen", "Examen et soutenance"], "7 mois de cours + 1 mois d'examen")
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
    tags,
    image: schoolId === "bureautique" ? "assets/photos/bureautique.jpg" : schoolId === "design" ? "assets/photos/qcm-score.jpg" : schoolId === "industrie" ? "assets/photos/card-projet.jpg" : schoolId === "python" || schoolId === "web" ? "assets/photos/card-competence.jpg" : "assets/photos/mentorat-en-ligne.jpg",
    tone: level === "Expert" ? "tone-peach" : level === "Intermédiaire" ? "tone-lavender" : "tone-mint",
    price: priceValue,
    modulesOutline: modules
  };
}

function lessonHtml(courseTitle, moduleTitle, lessonTitle, points) {
  return `<p><strong>${lessonTitle}</strong> — ${courseTitle}.</p><p>Objectif du module : ${moduleTitle}.</p><ul>${points.map((p) => `<li>${p}</li>`).join("")}</ul><p>À la fin de la leçon, refaites l'exemple sans regarder, puis notez une question encore floue.</p>`;
}

function buildTrack(course) {
  const modules = course.modulesOutline.map((title, index) => {
    const exam = course.id === "py-3" && index === course.modulesOutline.length - 1;
    const prefix = course.id.replace(/[^a-z0-9]/g, "");
    return {
      id: `${prefix}m${index + 1}`,
      title,
      month: exam ? "Mois 8 · Examen" : `Mois ${index + 1}`,
      summary: exam
        ? "Examen final : QCM, validation et projet à soutenir. Le suivi affiche le score et le badge."
        : `${title}. Leçons, pratique visible, QCM, puis validation.`,
      lessons: [
        { id: "l1", title: title + " — comprendre", minutes: 14, content: lessonHtml(course.title, title, "Comprendre", ["Lire le vocabulaire du mois", "Repérer un exemple professionnel", "Reformuler l'objectif avec vos mots"]) },
        { id: "l2", title: title + " — pratiquer", minutes: 16, content: lessonHtml(course.title, title, "Pratiquer", ["Suivre la démonstration pas à pas", "Modifier un paramètre et observer le résultat", "Corriger l'erreur la plus fréquente"]) },
        { id: "l3", title: title + " — vérifier", minutes: 12, content: lessonHtml(course.title, title, "Vérifier", ["Contrôler le livrable avec une checklist", "Préparer le QCM du module", "Noter ce qui ira dans le projet"]) }
      ],
      quiz: {
        title: "QCM — " + title,
        questions: [
          { q: `Dans « ${title} », la bonne démarche est de :`, choices: ["Aller au résultat sans vérifier", "Comprendre, pratiquer, puis contrôler", "Copier sans lire", "Sauter le projet"], answer: 1 },
          { q: "Le suivi GocodE enregistre :", choices: ["Uniquement le paiement", "Leçons, pratique, scores et projet", "Le mot de passe e-mail", "Rien"], answer: 1 },
          { q: "Un projet de niveau sert à :", choices: ["Décorer le site", "Prouver une compétence réelle", "Remplacer les leçons", "Éviter l'évaluation"], answer: 1 }
        ]
      },
      validation: {
        title: (exam ? "Examen — " : "Validation — ") + title,
        questions: [
          { q: "Avant de valider, vous devez :", choices: ["Avoir un livrable vérifié", "Fermer le cours", "Changer de formation", "Ignorer les consignes"], answer: 0 },
          { q: "Le seuil de validation est :", choices: ["20 %", "50 %", "80 %", "100 % obligatoire sans reprise"], answer: 2 },
          { q: "Git, quand le parcours est technique, sert à :", choices: ["Dessiner", "Garder l'historique et publier sur GitHub", "Remplacer Python", "Payer la formation"], answer: 1 },
          { q: "Le projet de ce niveau doit être :", choices: ["Concret et présentable", "Invisible", "Sans consigne", "Fait par quelqu'un d'autre"], answer: 0 }
        ]
      }
    };
  });
  return { id: course.id, title: course.title, duration: course.duration, modules };
}

const tracks = {};
for (const item of courses) tracks[item.id] = buildTrack(item);
const aliases = { "bur-base": "bur-1", "bur-adv": "bur-3", n1: "py-1", n2: "py-2", complet: "py-3", web: "html-1", django: "dj-1", git: "html-1", algo: "py-1" };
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

const prices = { inscription: 10000 };
for (const item of courses) prices[item.id] = { comptant: item.price.comptant, deux: item.price.deux, mensuel: item.price.mensuel, monthly: item.price.monthly };
fs.writeFileSync(path.join(root, "tools/generated-prices.json"), JSON.stringify(prices, null, 2));
console.log("courses", courses.length, "tracks", Object.keys(tracks).length);
