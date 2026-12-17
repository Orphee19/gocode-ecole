(function () {
  const page = document.body.dataset.page;
  if (page !== "accueil" && page !== "inscription") return;
  if (sessionStorage.getItem("gocode.guideDismissed") === "1") return;

  const guide = document.createElement("aside");
  guide.className = "guide";
  guide.hidden = true;
  guide.innerHTML =
    '<button class="guide-close" type="button" aria-label="Masquer l\'aide">×</button>' +
    '<p class="guide-bubble" role="status"></p>' +
    '<button class="guide-face" type="button" aria-label="Afficher le conseil">' +
      '<span class="guide-eye"></span><span class="guide-eye"></span><span class="guide-mouth"></span>' +
    "</button>";
  document.body.append(guide);

  const bubble = guide.querySelector(".guide-bubble");
  const face = guide.querySelector(".guide-face");
  let hideTimer = 0;
  let idleTimer = 0;
  let started = false;

  function say(message, mood) {
    bubble.textContent = message;
    guide.hidden = false;
    guide.dataset.mood = mood || "talk";
    window.clearTimeout(hideTimer);
    hideTimer = window.setTimeout(() => {
      if (guide.dataset.mood !== "alert") guide.hidden = true;
    }, 7000);
  }

  guide.querySelector(".guide-close").addEventListener("click", () => {
    sessionStorage.setItem("gocode.guideDismissed", "1");
    guide.remove();
  });

  face.addEventListener("click", () => {
    if (page === "inscription") {
      const first = document.querySelector("#inscription-form [aria-invalid='true']") || document.querySelector("#inscription-form input, #inscription-form select");
      first?.focus();
      say("Je vous montre le champ à compléter.", "talk");
    } else {
      document.getElementById("apprentissage")?.scrollIntoView({ behavior: "smooth", block: "start" });
      say("Voici les 5 étapes, dans l'ordre.", "talk");
    }
  });

  if (page === "accueil") {
    const target = document.getElementById("apprentissage");
    if (!target || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      say("Suivez les flèches : inscription, 3 leçons, puis le mois.", "talk");
      observer.disconnect();
    }, { threshold: 0.45 });
    observer.observe(target);
    return;
  }

  const form = document.getElementById("inscription-form");
  if (!form) return;

  function armIdle() {
    window.clearTimeout(idleTimer);
    idleTimer = window.setTimeout(() => {
      if (started || form.hidden) return;
      say("On commence par le prénom, puis la formation.", "talk");
    }, 8000);
  }

  form.addEventListener("input", () => {
    started = true;
    window.clearTimeout(idleTimer);
  });
  form.addEventListener("change", () => {
    started = true;
  });

  form.addEventListener("gocode:form-invalid", () => {
    const error = form.querySelector(".field-error:not(:empty)");
    say(error ? error.textContent : "Il manque une information pour envoyer la demande.", "alert");
  });
  form.addEventListener("gocode:form-failed", () => {
    say("L'envoi a échoué. Réessayez, ou écrivez-nous.", "alert");
  });
  form.addEventListener("gocode:form-success", () => {
    say("C'est envoyé. Vos 3 premières leçons sont ouvertes.", "ok");
  });

  armIdle();
})();
