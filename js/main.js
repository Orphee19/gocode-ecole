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

  const select = document.querySelector("#inscription-form select[name='niveau']");
  const catalog = window.COURSES_DATA;
  if (select && catalog && typeof catalog.cohortCourses === "function") {
    select.replaceChildren();
    const placeholder = document.createElement("option");
    placeholder.value = "";
    placeholder.textContent = "Choisir une formation et un niveau";
    select.append(placeholder);
    const schools = Array.isArray(catalog.schools) ? catalog.schools : [];
    const openCourses = catalog.cohortCourses();
    const addOption = (parent, course) => {
      const option = document.createElement("option");
      option.value = course.id;
      const monthly = course.price && course.price.monthly
        ? Number(course.price.monthly).toLocaleString("fr-FR") + " FCFA / mois"
        : course.duration;
      option.textContent = course.title + " — " + course.duration + " (" + monthly + ")";
      parent.append(option);
    };
    if (schools.length) {
      schools.forEach((school) => {
        const group = document.createElement("optgroup");
        group.label = school.shortTitle || school.title;
        openCourses.filter((course) => course.schoolId === school.id).forEach((course) => addOption(group, course));
        if (group.children.length) select.append(group);
      });
      openCourses.filter((course) => !schools.some((school) => school.id === course.schoolId)).forEach((course) => addOption(select, course));
    } else {
      openCourses.forEach((course) => addOption(select, course));
    }
  }
  const niveauRaw = window.GocodESecurity
    ? GocodESecurity.safeNiveau(GocodESecurity.param("niveau"))
    : "";
  if (niveauRaw && select) {
    const option = Array.from(select.options).find((item) => item.value === niveauRaw);
    if (option) select.value = niveauRaw;
    else if (catalog && catalog.byId[niveauRaw] && catalog.isCohortOpen && !catalog.isCohortOpen(niveauRaw)) {
      const hint = select.parentElement && select.parentElement.querySelector(".field-hint");
      if (!hint) {
        const note = document.createElement("small");
        note.className = "field-hint";
        note.textContent = "Cette formation ouvre à une prochaine cohorte. Choisissez un programme ouvert, ou écrivez à l’école.";
        select.parentElement.append(note);
      }
    }
  }
})();

