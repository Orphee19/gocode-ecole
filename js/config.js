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
  // Brevo (Sendinblue) — transactional email.
  // 1) Compte https://app.brevo.com → SMTP & API → Create a new API key
  // 2) Senders → ajouter / vérifier gocode21@gmail.com
  // 3) Coller la clé ci-dessous puis redéployer
  // Attention : sur GitHub Pages la clé est visible dans le JS public.
  // Préférez une clé limitée à l'envoi transactionnel uniquement.
  brevoApiKey: "",
  brevoSender: "gocode21@gmail.com",
  prices: {
    inscription: 10000,
    "bur-base": { comptant: 95000, deux: 105000, mensuel: 120000 },
    "bur-adv": { comptant: 165000, deux: 175000, mensuel: 195000 },
    ux: { comptant: 195000, deux: 210000, mensuel: 230000 },
    web: { comptant: 185000, deux: 200000, mensuel: 220000 },
    django: { comptant: 175000, deux: 190000, mensuel: 210000 },
    git: { comptant: 75000, deux: 82000, mensuel: 90000 },
    algo: { comptant: 120000, deux: 130000, mensuel: 145000 },
    n1: { comptant: 210000, deux: 220000, mensuel: 245000 },
    n2: { comptant: 150000, deux: 145000, mensuel: 175000 },
    complet: { comptant: 360000, deux: 365000, mensuel: 420000 }
  }
};
