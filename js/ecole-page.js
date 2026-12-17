(function () {
  const root = document.getElementById("ecole-root");
  const catalog = window.COURSES_DATA;
  const sec = window.GocodESecurity;
  if (!root || !catalog || !sec) return;

  function money(value) {
    return Number(value).toLocaleString("fr-FR") + " FCFA";
  }

  function courseHref(course) {
    if (course.href && (course.id === "n1" || course.id === "n2" || course.id === "complet")) return course.href;
    return "formation.html?id=" + encodeURIComponent(course.id);
  }

  const id = sec.safeSchoolId();
  const school = catalog.schoolsById[id];
  if (!school) {
    root.innerHTML = "<p class='empty panel'>École introuvable.</p><p><a class='btn btn-primary' href='index.html#ecoles'>Voir les écoles</a></p>";
    return;
  }

  document.title = school.title + " — GocodE";
  const courses = catalog.courses.filter((item) => item.schoolId === school.id);

  root.innerHTML = `
    <header class="page-hero" style="padding-top:0">
      <p class="eyebrow">Écoles GocodE</p>
      <h1>${sec.escapeHtml(school.title)}</h1>
      <p class="lede">${sec.escapeHtml(school.summary)}</p>
      <p class="note" style="display:inline-block">${sec.escapeHtml(school.countLabel)}</p>
    </header>
    <section class="section" style="padding-top:8px">
      <div class="section-head">
        <p class="eyebrow">Explorer les programmes</p>
        <h2>Choisissez le parcours adapté à votre objectif.</h2>
      </div>
      <div class="program-list" id="school-programs"></div>
    </section>
  `;

  const list = root.querySelector("#school-programs");
  courses.forEach((course) => {
    const row = document.createElement("article");
    row.className = "program-row";
    const programHref = courseHref(course);
    const startHref = "inscription.html?niveau=" + encodeURIComponent(course.id);
    row.innerHTML = `
      <a class="card-hit" href="${programHref}"><span class="sr-only"></span></a>
      <div>
        <div class="course-meta"><span>${sec.escapeHtml(course.level)}</span><span>${sec.escapeHtml(course.duration)}</span></div>
        <h3></h3>
        <p></p>
        <p class="note" style="display:inline-block;margin-top:8px">dès ${money(course.price.comptant)} · ${sec.escapeHtml(course.badge)}</p>
      </div>
      <div class="course-actions">
        <a class="course-link" href="${programHref}">Voir le programme <span aria-hidden="true">↗</span></a>
        <a class="btn btn-primary btn-sm" href="${startHref}">Commencer les 3 leçons gratuites</a>
      </div>
    `;
    row.querySelector("h3").textContent = course.title;
    row.querySelector("p").textContent = course.summary;
    row.querySelector(".card-hit .sr-only").textContent = "Voir le programme " + course.title;
    list.append(row);
  });
})();
