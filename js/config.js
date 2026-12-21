(function () {
  const host = String(location.hostname || "");
  const local = host === "localhost" || host === "127.0.0.1";
  const preview = host !== "gocode-ecole.pages.dev" && host.endsWith(".gocode-ecole.pages.dev");

  window.GOCODE = {
    name: "GocodE",
    env: local ? "local" : preview ? "preview" : "production",
    // Local : Worker de développement. Aperçu de pull request : API et base séparées. Production : API école.
    apiBaseUrl: local
      ? "http://127.0.0.1:8787"
      : preview
        ? "https://gocode-api-preview.orpheengouessi0810.workers.dev"
        : "https://gocode-api.orpheengouessi0810.workers.dev",
    email: "gocode21@gmail.com",
    // WhatsApp école : affiché en Contact (texte / tel:), jamais en lien wa.me.
    whatsappDisplay: "+241 06 60 80 178",
    whatsappTel: "+241066080178",
    phoneDisplay: "+241 07 74 26 365",
    phoneTel: "+241077426365",
    softLaunchSeats: 10,
    freeLessonsPerCourse: 3,
    // Tous les niveaux des formations du catalogue sont ouverts à l'inscription.
    cohortCourseIds: ["bur-1", "bur-2", "bur-3", "auto-1", "auto-2", "auto-3", "algo-1", "algo-2", "algo-3", "ux", "html-1", "html-2", "html-3", "js-1", "js-2", "js-3", "dj-1", "dj-2", "dj-3", "py-1", "py-2", "py-3", "data-1", "data-2", "data-3"],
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
      "py-3": { comptant: 340000, deux: 350000, mensuel: 360000, monthly: 45000 },
      "data-1": { comptant: 120000, deux: 120000, mensuel: 120000, monthly: 30000 },
      "data-2": { comptant: 155000, deux: 158000, mensuel: 160000, monthly: 40000 },
      "data-3": { comptant: 185000, deux: 189000, mensuel: 192000, monthly: 48000 },
      "algo-1": { comptant: 85000, deux: 88000, mensuel: 90000, monthly: 30000 },
      "algo-2": { comptant: 120000, deux: 130000, mensuel: 140000, monthly: 35000 },
      "algo-3": { comptant: 155000, deux: 162000, mensuel: 168000, monthly: 42000 }
    }
  };

  function showPreviewBanner() {
    if (!preview || !document.body || document.getElementById("gocode-preview-banner")) return;
    const bar = document.createElement("div");
    bar.id = "gocode-preview-banner";
    bar.className = "preview-banner";
    bar.setAttribute("role", "status");
    bar.textContent = "Aperçu — cette version n’est pas le site public. Les données restent hors production.";
    document.body.prepend(bar);
  }

  if (document.body) showPreviewBanner();
  else document.addEventListener("DOMContentLoaded", showPreviewBanner);
})();
