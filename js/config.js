window.GOCODE = {
  name: "GocodE",
  // API Cloudflare Worker (Pages + GitHub Pages appellent cette URL).
  apiBaseUrl: "https://gocode-api.orpheengouessi0810.workers.dev",
  email: "gocode21@gmail.com",
  // Numéro école non affiché sur le site (envoyé par e-mail après inscription).
  phoneDisplay: "",
  phoneTel: "",
  // SHA-256 du mot de passe admin (pas le mot de passe en clair).
  // Mot de passe actuel : GocodE-Admin-2026!
  // Changez-le puis remplacez ce hash (voir README).
  adminPasswordHash: "35d20725b884f586d5b0bd1b8247fe18475f8c7c36f93b13ce3510dcae5bcbc8",
  demoAccessCode: "DEMO-GOCODE",
  // Déblocage mensuel après les 3 premières leçons gratuites du module 1.
  monthlyUnlockCode: "MOIS-GOCODE",
  freeLessonsPerCourse: 3,
  prices: {
    inscription: 10000,
    "bur-1": { comptant: 45000, deux: 50000, mensuel: 54000, monthly: 18000 },
    "bur-2": { comptant: 65000, deux: 69000, mensuel: 72000, monthly: 18000 },
    "bur-3": { comptant: 68000, deux: 72000, mensuel: 75000, monthly: 25000 },
    "auto-1": { comptant: 110000, deux: 115000, mensuel: 120000, monthly: 30000 },
    "auto-2": { comptant: 145000, deux: 149000, mensuel: 152000, monthly: 38000 },
    "auto-3": { comptant: 175000, deux: 178000, mensuel: 180000, monthly: 45000 },
    ux: { comptant: 120000, deux: 123000, mensuel: 126000, monthly: 42000 },
    "html-1": { comptant: 85000, deux: 88000, mensuel: 90000, monthly: 30000 },
    "html-2": { comptant: 105000, deux: 110000, mensuel: 114000, monthly: 38000 },
    "html-3": { comptant: 140000, deux: 160000, mensuel: 180000, monthly: 45000 },
    "js-1": { comptant: 90000, deux: 90000, mensuel: 90000, monthly: 30000 },
    "js-2": { comptant: 145000, deux: 149000, mensuel: 152000, monthly: 38000 },
    "js-3": { comptant: 175000, deux: 178000, mensuel: 180000, monthly: 45000 },
    "dj-1": { comptant: 95000, deux: 95000, mensuel: 95000, monthly: 30000 },
    "dj-2": { comptant: 150000, deux: 151000, mensuel: 152000, monthly: 38000 },
    "dj-3": { comptant: 180000, deux: 180000, mensuel: 180000, monthly: 45000 },
    "py-1": { comptant: 110000, deux: 115000, mensuel: 120000, monthly: 30000 },
    "py-2": { comptant: 145000, deux: 149000, mensuel: 152000, monthly: 38000 },
    "py-3": { comptant: 340000, deux: 350000, mensuel: 360000, monthly: 45000 }
  }
};
