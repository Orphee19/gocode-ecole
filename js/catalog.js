(function () {
  const schoolsNav = document.getElementById("catalog-schools");
  const listEl = document.getElementById("catalog-list");
  const spotlight = document.getElementById("catalog-spotlight");
  const search = document.getElementById("course-search");
  const count = document.getElementById("catalog-count");
  const catalog = window.COURSES_DATA;
  if (!schoolsNav || !listEl || !spotlight || !search || !catalog) return;

  const isTarifs = document.body.dataset.page === "tarifs";
  const listWrap = listEl.closest(".catalog-list-wrap") || listEl.parentElement;
  const fadeEl = listWrap && listWrap.querySelector(".catalog-list-fade");
  const hintEl = document.getElementById("catalog-scroll-hint");
  let schoolId = "";
  let selectedId = "";

  function money(value) {
    return Number(value).toLocaleString("fr-FR") + " FCFA";
  }

  function hrefFor(course) {
    if (course.href) return course.href;
    return "formation.html?id=" + encodeURIComponent(course.id);
  }

  function isOpen(course) {
    return catalog.isCohortOpen ? catalog.isCohortOpen(course.id) : true;
  }

  function normalize(value) {
    return String(value || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  }

  function query() {
    return normalize(search.value.trim());
  }

  function lineFor(course) {
    const raw = String(course.summary || course.project || "").trim();
    if (!raw) return course.goal || "";
    const cut = raw.split(/[.!?]/)[0].trim();
    return cut.length > 110 ? cut.slice(0, 107).trim() + "…" : cut;
  }

  function schoolOf(id) {
    return catalog.schools.find((item) => item.id === id) || { id, title: id, shortTitle: id, summary: "" };
  }

  function schoolLabel(id) {
    const school = schoolOf(id);
    return school.shortTitle || school.title.replace(/^École\s+/i, "");
  }

  function statusLabel(course) {
    return isOpen(course) ? "Ouverte" : "Prochaine cohorte";
  }

  function matchesQuery(course, q) {
    const hay = normalize(
      [course.title, course.summary, course.project, course.badge, course.level, schoolLabel(course.schoolId), (course.tags || []).join(" ")].join(" ")
    );
    return hay.includes(q);
  }

  function visibleCourses() {
    const q = query();
    if (q) return catalog.courses.filter((course) => matchesQuery(course, q));
    if (schoolId) return catalog.courses.filter((course) => course.schoolId === schoolId);
    return catalog.cohortCourses ? catalog.cohortCourses() : catalog.courses.slice(0, 6);
  }

  function pickSelected(courses) {
    if (!courses.length) return null;
    if (selectedId && courses.some((c) => c.id === selectedId)) {
      return courses.find((c) => c.id === selectedId);
    }
    selectedId = courses[0].id;
    return courses[0];
  }

  function openCount(id) {
    return catalog.courses.filter((c) => c.schoolId === id && isOpen(c)).length;
  }

  function buildSchools() {
    schoolsNav.replaceChildren();
    catalog.schools.forEach((school) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "catalog-school";
      btn.dataset.school = school.id;
      btn.setAttribute("aria-pressed", school.id === schoolId ? "true" : "false");
      const n = catalog.courses.filter((c) => c.schoolId === school.id).length;
      const open = openCount(school.id);
      btn.innerHTML = `<span class="catalog-school-title"></span><span class="catalog-school-meta"></span><span class="catalog-school-chevron" aria-hidden="true">›</span>`;
      btn.querySelector(".catalog-school-title").textContent = school.shortTitle || school.title;
      const meta = n + " formation" + (n > 1 ? "s" : "");
      btn.querySelector(".catalog-school-meta").textContent = open
        ? meta + " · " + open + " ouverte" + (open > 1 ? "s" : "")
        : meta + " · prochaine cohorte";
      btn.addEventListener("click", () => {
        schoolId = school.id;
        selectedId = "";
        search.value = "";
        listEl.scrollTop = 0;
        render();
      });
      schoolsNav.append(btn);
    });
  }

  function enrollHref(course) {
    if (isOpen(course)) return "inscription.html?niveau=" + encodeURIComponent(course.id);
    return "index.html#contact";
  }

  function enrollLabel(course) {
    return isOpen(course) ? "3 leçons gratuites" : "Prochaine cohorte";
  }

  function renderSpotlight(course) {
    spotlight.replaceChildren();
    if (!course) {
      const empty = query()
        ? "Aucune formation ne correspond à votre recherche."
        : "Choisissez une école à gauche pour voir ses programmes.";
      spotlight.innerHTML = `<div class="catalog-spotlight-empty"><p></p></div>`;
      spotlight.querySelector("p").textContent = empty;
      return;
    }
    const programHref = hrefFor(course);
    const startHref = enrollHref(course);
    const prices = isTarifs
      ? `<p class="catalog-spotlight-meta catalog-spotlight-prices"></p>`
      : "";
    spotlight.innerHTML = `
      <div class="catalog-spotlight-copy">
        <p class="catalog-spotlight-kicker"></p>
        <h3></h3>
        <p class="catalog-spotlight-lead"></p>
        <p class="catalog-spotlight-meta"></p>
        ${prices}
        <div class="catalog-spotlight-actions">
          <a class="btn btn-primary" href="${programHref}">Voir le programme</a>
          <a class="btn btn-ghost" href="${startHref}"></a>
        </div>
      </div>
      <figure class="catalog-spotlight-visual">
        <img alt="" width="720" height="480" loading="lazy" decoding="async">
        <figcaption>Apprendre. Pratiquer. Progresser.</figcaption>
      </figure>
    `;
    spotlight.querySelector(".catalog-spotlight-kicker").textContent =
      schoolLabel(course.schoolId).toUpperCase() + " · " + statusLabel(course).toUpperCase();
    spotlight.querySelector("h3").textContent = course.title;
    spotlight.querySelector(".catalog-spotlight-lead").textContent = lineFor(course);
    spotlight.querySelector(".catalog-spotlight-meta").textContent =
      course.level + " · " + course.duration + " · dès " + money(course.price.comptant);
    if (isTarifs) {
      const fee = catalog.inscriptionFee || 10000;
      const monthly = course.price.monthly
        ? money(course.price.monthly) + " / mois"
        : "Mensuel " + money(course.price.mensuel);
      spotlight.querySelector(".catalog-spotlight-prices").textContent =
        "2 versements " + money(course.price.deux) + " · " + monthly +
        " · tout compris dès " + money(course.price.comptant + fee);
    }
    spotlight.querySelector(".btn-ghost").textContent = enrollLabel(course);
    const img = spotlight.querySelector("img");
    img.src = course.image;
    img.alt = course.title;
  }

  function renderList(courses) {
    const previousScroll = listEl.scrollTop;
    listEl.replaceChildren();
    courses.forEach((course) => {
      const row = document.createElement("button");
      row.type = "button";
      row.className = "catalog-row";
      row.dataset.id = course.id;
      row.setAttribute("aria-pressed", course.id === selectedId ? "true" : "false");
      row.innerHTML = `
        <span class="catalog-row-main">
          <span class="catalog-row-title"></span>
          <span class="catalog-row-sub"></span>
        </span>
        <span class="catalog-row-side">
          <span class="catalog-row-price"></span>
          <span class="catalog-row-chevron" aria-hidden="true">›</span>
        </span>
      `;
      row.querySelector(".catalog-row-title").textContent = course.title;
      const where = query() ? schoolLabel(course.schoolId) + " · " : "";
      row.querySelector(".catalog-row-sub").textContent =
        where + course.level + " · " + course.duration + " · " + statusLabel(course);
      row.querySelector(".catalog-row-price").textContent = "dès " + money(course.price.comptant);
      row.addEventListener("click", () => {
        selectedId = course.id;
        render();
      });
      listEl.append(row);
    });
    const active = listEl.querySelector('[aria-pressed="true"]');
    if (!active) {
      listEl.scrollTop = 0;
      return;
    }
    listEl.scrollTop = previousScroll;
    const listBox = listEl.getBoundingClientRect();
    const rowBox = active.getBoundingClientRect();
    if (rowBox.top < listBox.top) listEl.scrollTop -= listBox.top - rowBox.top;
    else if (rowBox.bottom > listBox.bottom) listEl.scrollTop += rowBox.bottom - listBox.bottom;
  }

  function countText(courses) {
    if (query()) {
      return courses.length + " résultat" + (courses.length > 1 ? "s" : "") + " dans toutes les écoles";
    }
    if (schoolId) {
      return courses.length + " formation" + (courses.length > 1 ? "s" : "") + " dans « " + schoolLabel(schoolId) + " »";
    }
    return courses.length + " formation" + (courses.length > 1 ? "s" : "") + " ouverte" + (courses.length > 1 ? "s" : "") + " maintenant";
  }

  function render() {
    const courses = visibleCourses();
    const selected = pickSelected(courses);

    schoolsNav.querySelectorAll(".catalog-school").forEach((btn) => {
      const pressed = !query() && btn.dataset.school === schoolId;
      btn.setAttribute("aria-pressed", pressed ? "true" : "false");
    });

    renderSpotlight(selected);
    renderList(courses);

    if (count) count.textContent = countText(courses);
    requestAnimationFrame(updateScrollHint);
  }

  function remainingBelow() {
    const box = listEl.getBoundingClientRect();
    return Array.from(listEl.querySelectorAll(".catalog-row")).filter((row) => {
      return row.getBoundingClientRect().bottom > box.bottom + 2;
    }).length;
  }

  function updateScrollHint() {
    if (!hintEl || !listWrap) return;
    const overflow = listEl.scrollHeight > listEl.clientHeight + 4;
    const atEnd = listEl.scrollTop + listEl.clientHeight >= listEl.scrollHeight - 8;
    const remaining = remainingBelow();
    const show = overflow && !atEnd && remaining > 0;
    listWrap.classList.toggle("is-more", show);
    hintEl.hidden = !show;
    if (fadeEl) fadeEl.hidden = !show;
    if (!show) return;
    hintEl.textContent =
      remaining +
      (remaining > 1 ? " autres formations" : " autre formation") +
      " · faites défiler";
  }

  function applyHash() {
    const id = String(location.hash || "").replace(/^#/, "");
    const course = catalog.byId[id];
    if (!course) return;
    selectedId = course.id;
    schoolId = course.schoolId;
    search.value = "";
  }

  applyHash();
  buildSchools();
  search.addEventListener("input", () => {
    selectedId = "";
    schoolId = "";
    listEl.scrollTop = 0;
    render();
  });
  listEl.addEventListener("scroll", updateScrollHint, { passive: true });
  window.addEventListener("resize", updateScrollHint);
  if (hintEl) {
    hintEl.addEventListener("click", () => {
      listEl.scrollBy({ top: Math.max(Math.round(listEl.clientHeight * 0.75), 120), behavior: "smooth" });
    });
  }
  render();
})();
