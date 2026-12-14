window.COURSES_DATA = {
  inscriptionFee: 10000,
  schools: [
    {
      id: "bureautique",
      title: "École des outils bureautiques",
      countLabel: "2 programmes",
      summary: "Word, Excel, PowerPoint et Google Workspace : des bases solides jusqu'à l'automatisation avancée.",
      tags: ["bureautique", "excel", "debutant"]
    },
    {
      id: "design",
      title: "École de design UX/UI",
      countLabel: "1 programme",
      summary: "Recherche utilisateur, Figma, wireframes et interfaces prêtes pour le web.",
      tags: ["ux", "design", "figma"]
    },
    {
      id: "web",
      title: "École de développement web",
      countLabel: "3 programmes",
      summary: "HTML, CSS, JavaScript, puis Django et GitHub pour publier et collaborer.",
      tags: ["web", "html", "javascript", "django", "git"]
    },
    {
      id: "python",
      title: "École Python & data",
      countLabel: "4 programmes",
      summary: "Algorithmique, Python, full-stack et IA : du premier script au projet pro.",
      tags: ["python", "algo", "ia", "debutant"]
    }
  ],
  courses: [
    {
      id: "bur-base",
      schoolId: "bureautique",
      title: "Formation bureautique",
      level: "Introduction",
      duration: "8 semaines",
      weeks: 8,
      summary: "Word, Excel, PowerPoint et outils Google. Organisez documents, tableaux et présentations pour le quotidien pro.",
      goal: "Productivité · Emploi admin",
      badge: "Badge Bureautique — Fondamentaux",
      project: "Dossier pro complet : CV Word, tableau Excel de suivi, présentation PowerPoint.",
      tags: ["bureautique", "debutant", "excel", "word"],
      image: "assets/illustrations/mentorat-en-ligne.jpg",
      tone: "tone-mint",
      price: { comptant: 95000, deux: 105000, mensuel: 120000 },
      modulesOutline: [
        "Prise en main Word et mise en page",
        "Excel essentiel : calculs, filtres, graphiques",
        "PowerPoint + Google Workspace",
        "Projet certifiant : dossier professionnel"
      ]
    },
    {
      id: "bur-adv",
      schoolId: "bureautique",
      title: "Excel avancé & tableaux de bord",
      level: "Cours avancé",
      duration: "12 semaines",
      weeks: 12,
      summary: "Fonctions avancées, TCD, tableaux de bord, intro macros/VBA et préparation Power BI.",
      goal: "Analyse · Reporting",
      badge: "Badge Excel — Analyste junior",
      project: "Tableau de bord Excel interactif sur un jeu de données réel (ventes ou RH).",
      tags: ["bureautique", "excel", "avance"],
      image: "assets/illustrations/qcm-score.jpg",
      tone: "tone-lavender",
      price: { comptant: 165000, deux: 175000, mensuel: 195000 },
      modulesOutline: [
        "Fonctions avancées et validation de données",
        "Tableaux croisés dynamiques",
        "Dashboards et visualisation",
        "Projet certifiant : dashboard métier"
      ]
    },
    {
      id: "ux",
      schoolId: "design",
      title: "UX / UI Design avec Figma",
      level: "Parcours pro",
      duration: "12 semaines",
      weeks: 12,
      summary: "Recherche UX, wireframes, prototypage Figma, UI visuelle et principes d'interaction.",
      goal: "Portfolio design",
      badge: "Badge UX/UI — Designer junior",
      project: "Prototype Figma haute fidélité d'une app (parcours utilisateur complet + UI kit).",
      tags: ["ux", "design", "figma", "debutant"],
      image: "assets/illustrations/hero-apprenant.jpg",
      tone: "tone-peach",
      price: { comptant: 195000, deux: 210000, mensuel: 230000 },
      modulesOutline: [
        "Introduction au design UX et recherche",
        "Wireframing et prototypage Figma",
        "UI visuelle et interactions",
        "Projet certifiant : prototype app"
      ]
    },
    {
      id: "web",
      schoolId: "web",
      title: "Web — HTML, CSS & JavaScript",
      level: "Fondations web",
      duration: "10 semaines",
      weeks: 10,
      summary: "Pages sémantiques, mise en page responsive, interactivité JS. Base solide avant un framework.",
      goal: "Intégrateur · Front junior",
      badge: "Badge Web — Front foundations",
      project: "Site vitrine responsive multi-pages avec interactions JS (formulaire, menu, galerie).",
      tags: ["web", "html", "css", "javascript", "debutant"],
      image: "assets/illustrations/card-niveau-2.jpg",
      tone: "tone-lavender",
      price: { comptant: 185000, deux: 200000, mensuel: 220000 },
      modulesOutline: [
        "HTML sémantique et accessibilité",
        "CSS moderne et responsive",
        "JavaScript du DOM",
        "Projet certifiant : site vitrine"
      ]
    },
    {
      id: "django",
      schoolId: "web",
      title: "Django — applications web",
      level: "Backend",
      duration: "10 semaines",
      weeks: 10,
      summary: "Modèles, vues, templates, auth et déploiement d'une appli Django structurée.",
      goal: "Back-end Python",
      badge: "Badge Django — Builder",
      project: "Application web Django (CRUD + auth) déployable, avec README et schéma.",
      tags: ["web", "django", "python"],
      image: "assets/illustrations/card-complet.jpg",
      tone: "tone-peach",
      price: { comptant: 175000, deux: 190000, mensuel: 210000 },
      modulesOutline: [
        "Architecture Django et MTV",
        "Modèles, admin et formulaires",
        "Auth et vues protégées",
        "Projet certifiant : appli CRUD"
      ]
    },
    {
      id: "git",
      schoolId: "web",
      title: "Git & GitHub",
      level: "Essentiel collab",
      duration: "4 semaines",
      weeks: 4,
      summary: "Commits, branches, pull requests, README et bonnes pratiques d'équipe.",
      goal: "Collaboration · Portfolio GitHub",
      badge: "Badge GitHub — Collaborate",
      project: "Dépôt GitHub public avec historique propre, branches, PR et documentation.",
      tags: ["git", "github", "debutant", "web"],
      image: "assets/illustrations/card-niveau-1.jpg",
      tone: "tone-mint",
      price: { comptant: 75000, deux: 82000, mensuel: 90000 },
      modulesOutline: [
        "Git local : commits et historique",
        "Branches et fusion",
        "GitHub, PR et README",
        "Projet certifiant : repo portfolio"
      ]
    },
    {
      id: "algo",
      schoolId: "python",
      title: "Algorithmique & logique",
      level: "Fondations",
      duration: "6 semaines",
      weeks: 6,
      summary: "Penser avant de coder : problèmes, conditions, boucles, structures et pseudo-code.",
      goal: "Bases logiques",
      badge: "Badge Algo — Thinker",
      project: "Résolution documentée de 5 problèmes (pseudo-code + tests manuels).",
      tags: ["algo", "python", "debutant"],
      image: "assets/illustrations/card-niveau-1.jpg",
      tone: "tone-lavender",
      price: { comptant: 120000, deux: 130000, mensuel: 145000 },
      modulesOutline: [
        "Problèmes et pseudo-code",
        "Conditions et boucles",
        "Structures de données simples",
        "Projet certifiant : 5 défis"
      ]
    },
    {
      id: "n1",
      schoolId: "python",
      title: "Les fondations du développeur",
      level: "Niveau 1",
      duration: "7 mois",
      weeks: 28,
      summary: "Logique, Python, POO, UML, SQL, Pytest et Git. Application console pour le portfolio.",
      goal: "Reconversion · Premiers métiers tech",
      badge: "Badge Python — Fondations",
      project: "Application console + SQL + tests Pytest + documentation UML.",
      tags: ["python", "debutant", "sql", "git"],
      image: "assets/illustrations/card-niveau-1.jpg",
      tone: "tone-lavender",
      href: "formation-niveau-1.html",
      price: { comptant: 210000, deux: 220000, mensuel: 245000 },
      modulesOutline: [
        "Algorithmique et logique",
        "Données, objets, qualité de code",
        "Tests, Git, SQL",
        "Projet de fin de niveau"
      ]
    },
    {
      id: "n2",
      schoolId: "python",
      title: "Spécialisation Full-Stack & IA",
      level: "Niveau 2",
      duration: "5 mois",
      weeks: 20,
      summary: "HTML, Tailwind, Django, Linux et scikit-learn. Application web de prédiction IA.",
      goal: "Profil hybride · Portfolio pro",
      badge: "Badge Full-Stack & IA",
      project: "Application web de prédiction IA structurée et documentée.",
      tags: ["python", "web", "ia", "django"],
      image: "assets/illustrations/card-niveau-2.jpg",
      tone: "tone-peach",
      href: "formation-niveau-2.html",
      price: { comptant: 150000, deux: 145000, mensuel: 175000 },
      modulesOutline: [
        "Linux et interfaces web",
        "Backend Django / Flask",
        "Machine learning appliqué",
        "Projet majeur IA"
      ]
    },
    {
      id: "complet",
      schoolId: "python",
      title: "Expert junior Python",
      level: "Parcours complet",
      duration: "12 mois",
      weeks: 48,
      summary: "Niveau 1 puis niveau 2. Deux livrables, un seul frais d'inscription.",
      goal: "Changement de carrière",
      badge: "Badge Expert junior Python",
      project: "Console pro (N1) + appli web IA (N2).",
      tags: ["python", "web", "ia", "debutant", "django"],
      image: "assets/illustrations/card-complet.jpg",
      tone: "tone-mint",
      href: "inscription.html?niveau=complet",
      price: { comptant: 360000, deux: 365000, mensuel: 420000 },
      modulesOutline: [
        "Tout le niveau 1",
        "Tout le niveau 2",
        "Deux projets portfolio",
        "Badge expert junior"
      ]
    }
  ]
};

window.COURSES_DATA.byId = Object.fromEntries(
  window.COURSES_DATA.courses.map((course) => [course.id, course])
);
window.COURSES_DATA.schoolsById = Object.fromEntries(
  window.COURSES_DATA.schools.map((school) => [school.id, school])
);
