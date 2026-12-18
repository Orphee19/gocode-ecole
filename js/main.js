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
    const waDisplay = String(GOCODE.whatsappDisplay || "").trim();
    const waTel = String(GOCODE.whatsappTel || "").trim();
    const phoneDisplay = String(GOCODE.phoneDisplay || "").trim();
    const phoneTel = String(GOCODE.phoneTel || "").trim();
    const hasWhatsapp = !!(waDisplay && waTel);
    const hasPhone = !!(phoneDisplay && phoneTel);
    const hasSchoolPhone = hasWhatsapp || hasPhone;

    document.querySelectorAll("[data-bind='email']").forEach((node) => {
      node.textContent = GOCODE.email;
      if (node.tagName === "A") node.href = "mailto:" + GOCODE.email;
    });

    document.querySelectorAll("[data-bind='whatsapp']").forEach((node) => {
      if (!hasWhatsapp) {
        node.remove();
        return;
      }
      node.textContent = waDisplay;
      if (node.tagName === "A") node.href = "tel:" + waTel;
    });

    document.querySelectorAll("[data-bind-wa]").forEach((node) => {
      node.hidden = !hasSchoolPhone;
    });
    document.querySelectorAll("[data-bind-wa-fallback]").forEach((node) => {
      node.hidden = hasSchoolPhone;
    });
    document.querySelectorAll("[data-bind-phone]").forEach((node) => {
      node.hidden = !hasPhone;
    });

    document.querySelectorAll("[data-bind='phone']").forEach((node) => {
      if (!hasPhone) {
        node.remove();
        return;
      }
      node.textContent = phoneDisplay;
      if (node.tagName === "A") node.href = "tel:" + phoneTel;
    });

    document.querySelectorAll("[data-bind='seats']").forEach((node) => {
      const seats = Number(GOCODE.softLaunchSeats) || 10;
      node.textContent = String(seats);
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
    const option = Array.from(select.options).find((item) => item.value === niveauRaw);
    if (option) select.value = niveauRaw;
  }
})();

