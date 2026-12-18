(function () {
  const schoolsNav = document.getElementById("catalog-schools");
  const listEl = document.getElementById("catalog-list");
  const spotlight = document.getElementById("catalog-spotlight");
  const search = document.getElementById("course-search");
  const count = document.getElementById("catalog-count");
  const catalog = window.COURSES_DATA;
  if (!schoolsNav || !listEl || !spotlight || !search || !catalog) return;

  let schoolId = "all";
  let selectedId = "";

  function money(value) {
    return Number(value).toLocaleString("fr-FR") + " FCFA";
  }

  function hrefFor(course) {
    if (course.href) return course.href;
    return "formation.html?id=" + encodeURIComponent(course.id);
  }

  function normalize(value) {
    return String(value || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  }

  function lineFor(course) {
    const raw = String(course.summary || course.project || "").trim();
    if (!raw) return course.goal || "";
    const cut = raw.split(/[.!?]/)[0].trim();
    return cut.length > 110 ? cut.slice(0, 107).trim() + "…" : cut;
  }

  function schoolLabel(id) {
    if (id === "all") return "Toutes les écoles";
    const school = catalog.schools.find((item) => item.id === id);
    return school ? school.title.replace(/^École\s+/i, "") : id;
  }

  function schoolMeta(id) {
    if (id === "all") {
      return {
        id: "all",
        title: "Toutes les formations",
        summary: "Parcourez les écoles GocodE : bureautique, automatisme, design, web, Python, données et algorithmique.",
      };
    }
    return catalog.schools.find((item) => item.id === id) || { id, title: id, summary: "" };
  }

  function filteredCourses() {
    const query = normalize(search.value.trim());
    return catalog.courses.filter((course) => {
      const inSchool = schoolId === "all" || course.schoolId === schoolId;
      if (!inSchool) return false;
      if (!query) return true;
      const hay = normalize(
        [course.title, course.summary, course.project, course.badge, course.level, course.tags.join(" ")].join(" ")
      );
      return hay.includes(query);
    });
  }

  function pickSelected(courses) {
    if (!courses.length) return null;
    if (selectedId && courses.some((c) => c.id === selectedId)) {
      return courses.find((c) => c.id === selectedId);
    }
    selectedId = courses[0].id;
    return courses[0];
  }

  function buildSchools() {
    schoolsNav.replaceChildren();
    const items = [{ id: "all", title: "Toutes les écoles", countLabel: catalog.courses.length + " programmes" }].concat(
      catalog.schools
    );
    items.forEach((school) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "catalog-school";
      btn.dataset.school = school.id;
      btn.setAttribute("aria-pressed", school.id === schoolId ? "true" : "false");
      const title = school.id === "all" ? school.title : school.title.replace(/^École\s+/i, "");
      const n =
        school.id === "all"
          ? catalog.courses.length
          : catalog.courses.filter((c) => c.schoolId === school.id).length;
      btn.innerHTML = `<span class="catalog-school-title"></span><span class="catalog-school-meta"></span><span class="catalog-school-chevron" aria-hidden="true">›</span>`;
      btn.querySelector(".catalog-school-title").textContent = title;
      btn.querySelector(".catalog-school-meta").textContent = n + " formation" + (n > 1 ? "s" : "");
      btn.addEventListener("click", () => {
        schoolId = school.id;
        selectedId = "";
        render();
      });
      schoolsNav.append(btn);
    });
  }

  function renderSpotlight(course, school) {
    spotlight.replaceChildren();
    if (!course) {
      spotlight.innerHTML = `<div class="catalog-spotlight-empty"><p>Aucune formation ne correspond à votre recherche.</p></div>`;
      return;
    }
    const programHref = hrefFor(course);
    const startHref = "inscription.html?niveau=" + encodeURIComponent(course.id);
    spotlight.innerHTML = `
      <div class="catalog-spotlight-copy">
        <p class="catalog-spotlight-kicker"></p>
        <h3></h3>
        <p class="catalog-spotlight-lead"></p>
        <p class="catalog-spotlight-meta"></p>
        <div class="catalog-spotlight-actions">
          <a class="btn btn-primary" href="${programHref}">Voir le programme</a>
          <a class="btn btn-ghost" href="${startHref}">3 leçons gratuites</a>
        </div>
      </div>
      <figure class="catalog-spotlight-visual">
        <img alt="" width="720" height="480" loading="lazy" decoding="async">
        <figcaption>Apprendre. Pratiquer. Progresser.</figcaption>
      </figure>
    `;
    spotlight.querySelector(".catalog-spotlight-kicker").textContent = schoolLabel(course.schoolId).toUpperCase();
    spotlight.querySelector("h3").textContent = course.title;
    spotlight.querySelector(".catalog-spotlight-lead").textContent = lineFor(course);
    spotlight.querySelector(".catalog-spotlight-meta").textContent =
      course.level + " · " + course.duration + " · dès " + money(course.price.comptant);
    const img = spotlight.querySelector("img");
    img.src = course.image;
    img.alt = course.title;
  }

  function renderList(courses) {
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
      row.querySelector(".catalog-row-sub").textContent = course.level + " · " + course.duration;
      row.querySelector(".catalog-row-price").textContent = "dès " + money(course.price.comptant);
      row.addEventListener("click", () => {
        selectedId = course.id;
        render();
      });
      listEl.append(row);
    });
  }

  function render() {
    const courses = filteredCourses();
    const selected = pickSelected(courses);
    const school = schoolMeta(schoolId);

    schoolsNav.querySelectorAll(".catalog-school").forEach((btn) => {
      btn.setAttribute("aria-pressed", btn.dataset.school === schoolId ? "true" : "false");
    });

    renderSpotlight(selected, school);
    renderList(courses);

    if (count) {
      const label = schoolId === "all" ? "au catalogue" : "dans « " + schoolLabel(schoolId) + " »";
      count.textContent = courses.length + " formation" + (courses.length > 1 ? "s" : "") + " " + label;
    }
  }

  buildSchools();
  search.addEventListener("input", () => {
    selectedId = "";
    render();
  });
  render();
})();
