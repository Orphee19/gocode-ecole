(function () {
  const KEY = "gocode-lang";
  const dict = {
    fr: {
      "nav.online": "En ligne",
      "nav.home": "Accueil",
      "nav.courses": "Mes cours",
      "nav.formations": "Formations",
      "nav.pricing": "Tarifs",
      "nav.signup": "S'inscrire",
      "nav.contact": "Contact",
      "lang.fr": "FR",
      "lang.en": "EN",
      "lang.label": "Langue",
      "atelier.eyebrow": "Pratique",
      "atelier.title": "Atelier — voir le résultat",
      "atelier.help": "Modifiez à gauche, observez l’exécution à droite — comme dans un éditeur professionnel.",
      "atelier.helpProcess": "Pilotez la machine simulée : marche, arrêt, voyant et moteur réagissent tout de suite.",
      "atelier.code": "Code",
      "atelier.preview": "Exécution / aperçu",
      "atelier.hint": "Astuce : cliquez un mot du code (ex. h1, p, button) pour voir sa définition.",
      "atelier.save": "Enregistrer la pratique",
      "atelier.saved": "Pratique enregistrée dans votre suivi.",
      "atelier.start": "Marche",
      "atelier.stop": "Arrêt",
      "atelier.reset": "Réarmer",
      "atelier.stateStop": "État : arrêt",
      "atelier.stateRun": "État : marche — le moteur tourne, le voyant est allumé",
      "atelier.stateAlarm": "État : défaut — réarmez après l'arrêt",
      "atelier.sensor": "Capteur marche",
      "atelier.motor": "Moteur",
      "atelier.lamp": "Voyant",
      "video.welcomeTitle": "Bienvenue",
      "video.welcomeBody": "Votre mascotte GocodE vous présente l’espace cours.",
      "video.lessonTitle": "Mascotte GocodE",
      "video.lessonBody": "Regardez cette intro courte avant de lire la leçon."
    },
    en: {
      "nav.online": "Online",
      "nav.home": "Home",
      "nav.courses": "My courses",
      "nav.formations": "Courses",
      "nav.pricing": "Pricing",
      "nav.signup": "Sign up",
      "nav.contact": "Contact",
      "lang.fr": "FR",
      "lang.en": "EN",
      "lang.label": "Language",
      "atelier.eyebrow": "Practice",
      "atelier.title": "Workshop — see the result",
      "atelier.help": "Edit on the left, watch the output on the right — like a real IDE.",
      "atelier.helpProcess": "Drive the simulated machine: start, stop, lamp and motor react instantly.",
      "atelier.code": "Code",
      "atelier.preview": "Run / preview",
      "atelier.hint": "Tip: click a code word (e.g. h1, p, button) to see its definition.",
      "atelier.save": "Save practice",
      "atelier.saved": "Practice saved to your progress.",
      "atelier.start": "Start",
      "atelier.stop": "Stop",
      "atelier.reset": "Reset",
      "atelier.stateStop": "State: stopped",
      "atelier.stateRun": "State: running — motor on, lamp on",
      "atelier.stateAlarm": "State: fault — reset after stop",
      "atelier.sensor": "Start sensor",
      "atelier.motor": "Motor",
      "atelier.lamp": "Lamp",
      "video.welcomeTitle": "Welcome",
      "video.welcomeBody": "Your GocodE mascot introduces the course space.",
      "video.lessonTitle": "GocodE mascot",
      "video.lessonBody": "Watch this short intro before reading the lesson."
    }
  };

  function lang() {
    const saved = localStorage.getItem(KEY);
    if (saved === "en" || saved === "fr") return saved;
    return "fr";
  }

  function t(key) {
    const pack = dict[lang()] || dict.fr;
    return pack[key] || dict.fr[key] || key;
  }

  function apply(root) {
    const scope = root || document;
    scope.querySelectorAll("[data-i18n]").forEach((node) => {
      const key = node.getAttribute("data-i18n");
      if (!key) return;
      if (node.tagName === "INPUT" || node.tagName === "TEXTAREA") {
        node.placeholder = t(key);
      } else {
        node.textContent = t(key);
      }
    });
    document.documentElement.lang = lang();
    document.dispatchEvent(new CustomEvent("gocode:lang", { detail: { lang: lang() } }));
  }

  function setLang(next) {
    const value = next === "en" ? "en" : "fr";
    localStorage.setItem(KEY, value);
    apply();
  }

  function mountToggle() {
    if (document.getElementById("lang-toggle")) return;
    const host = document.querySelector(".header-inner") || document.querySelector(".site-header .container");
    if (!host) return;
    const wrap = document.createElement("div");
    wrap.id = "lang-toggle";
    wrap.className = "lang-toggle";
    wrap.setAttribute("role", "group");
    wrap.setAttribute("aria-label", t("lang.label"));
    wrap.innerHTML = `
      <button type="button" data-lang="fr" aria-pressed="false">${t("lang.fr")}</button>
      <button type="button" data-lang="en" aria-pressed="false">${t("lang.en")}</button>
    `;
    const brand = host.querySelector(".brand-cluster") || host.querySelector(".brand");
    if (brand && brand.parentNode === host) brand.after(wrap);
    else {
      const tools = host.querySelector(".header-tools") || host.querySelector(".nav");
      if (tools) tools.before(wrap);
      else host.append(wrap);
    }
    wrap.querySelectorAll("button").forEach((btn) => {
      btn.addEventListener("click", () => setLang(btn.getAttribute("data-lang")));
    });
    syncToggle();
  }

  function syncToggle() {
    const wrap = document.getElementById("lang-toggle");
    if (!wrap) return;
    wrap.querySelectorAll("button").forEach((btn) => {
      const on = btn.getAttribute("data-lang") === lang();
      btn.setAttribute("aria-pressed", on ? "true" : "false");
      btn.classList.toggle("is-on", on);
    });
  }

  document.addEventListener("gocode:lang", syncToggle);

  window.GocodEI18n = { lang, t, apply, setLang, mountToggle };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      mountToggle();
      apply();
    });
  } else {
    mountToggle();
    apply();
  }
})();
