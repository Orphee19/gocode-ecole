(function () {
  const header = document.querySelector(".site-header");
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector(".nav");
  const page = document.body.dataset.page;
  const backTop = document.getElementById("back-top");

  document.querySelectorAll("[data-nav]").forEach((link) => {
    if (link.dataset.nav === page) link.setAttribute("aria-current", "page");
  });

  document.querySelectorAll("[data-year]").forEach((node) => {
    node.textContent = String(new Date().getFullYear());
  });

  if (window.GOCODE) {
    document.querySelectorAll("[data-bind='email']").forEach((node) => {
      node.textContent = GOCODE.email;
      if (node.tagName === "A") node.href = "mailto:" + GOCODE.email;
    });
    document.querySelectorAll("[data-bind='phone']").forEach((node) => {
      // Pas de numéro public : retirer tout lien téléphone restant.
      if (!GOCODE.phoneDisplay || !GOCODE.phoneTel) {
        node.remove();
        return;
      }
      node.textContent = GOCODE.phoneDisplay;
      if (node.tagName === "A") node.href = "tel:" + GOCODE.phoneTel;
    });
  }

  toggle?.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
  });

  nav?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      nav.classList.remove("is-open");
      toggle?.setAttribute("aria-expanded", "false");
    });
  });

  const onScroll = () => {
    header?.classList.toggle("is-stuck", window.scrollY > 8);
    backTop?.classList.toggle("is-visible", window.scrollY > 480);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  backTop?.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  const niveauRaw = window.GocodESecurity
    ? GocodESecurity.safeNiveau(GocodESecurity.param("niveau"))
    : "";
  const select = document.querySelector("#inscription-form select[name='niveau']");
  if (niveauRaw && select) {
    const map = {
      n1: "Niveau 1 — Fondations (7 mois)",
      n2: "Niveau 2 — Spécialisation (5 mois)",
      complet: "Parcours complet — Niveau 1 puis niveau 2"
    };
    const value = map[niveauRaw];
    if (value) select.value = value;
  }
})();
