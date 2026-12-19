(function () {
  const root = document.getElementById("formation-root");
  const catalog = window.COURSES_DATA;
  const sec = window.GocodESecurity;
  if (!root || !catalog || !sec) return;

  function money(value) {
    return Number(value).toLocaleString("fr-FR") + " FCFA";
  }

  const id = sec.safeCourseId();
  const course = catalog.byId[id];
  if (!course) {
    root.innerHTML = "<p class='empty panel'>Formation introuvable ou identifiant non autorisé.</p><p><a class='btn btn-primary' href='index.html#formations'>Voir le catalogue</a></p>";
    return;
  }

  if (course.href && (course.id === "n1" || course.id === "n2")) {
    location.replace(course.href);
    return;
  }

  const school = catalog.schoolsById[course.schoolId];
  const open = catalog.isCohortOpen ? catalog.isCohortOpen(course.id) : true;
  const enrollHref = open
    ? "inscription.html?niveau=" + encodeURIComponent(course.id)
    : "index.html#contact";
  const enrollCta = open ? "Commencer gratuitement" : "Prochaine cohorte — nous écrire";
  const enrollLessons = open ? "Commencer les 3 leçons gratuites" : "Demander la prochaine cohorte";
  const cohortNote = open
    ? ""
    : "<p class='note' style='display:inline-block'>Cette formation reste au catalogue. L’inscription est ouverte pour 6 programmes de la première cohorte.</p>";
  document.title = course.title + " — GocodE";
  document.querySelectorAll("[data-enroll]").forEach((link) => {
    link.href = enrollHref;
  });

  const modules = course.modulesOutline || [];
  const outline = modules
    .map((item, index) => {
      const label = String(index + 1).padStart(2, "0");
      return `<article class="ambition"><p class="num">${label}</p><h3>${sec.escapeHtml(item)}</h3></article>`;
    })
    .join("");
  const remainder = modules.length % 3;
  const ctaSpan = remainder === 0 ? 3 : (3 - remainder);

  root.innerHTML = `
    <header class="page-hero">
      <div class="page-hero-grid">
        <div>
          <p class="eyebrow">${sec.escapeHtml(school ? school.title : "Formation")}</p>
          <h1>${sec.escapeHtml(course.title)}</h1>
          <p class="lede">${sec.escapeHtml(course.summary)}</p>
          <p class="note" style="display:inline-block">${sec.escapeHtml(course.level)} · ${sec.escapeHtml(course.duration)} · dès ${money(course.price.comptant)}</p>
          ${cohortNote}
          <p><strong>Projet :</strong> ${sec.escapeHtml(course.project || course.summary)}</p>
          <p>${sec.escapeHtml(course.goal || "")} · Badge : <strong>${sec.escapeHtml(course.badge)}</strong></p>
          <div class="hero-actions">
            <a class="btn btn-primary" href="${enrollHref}">${enrollCta}</a>
            <a class="btn btn-ghost" href="tarifs.html#${encodeURIComponent(course.id)}">Voir les tarifs</a>
          </div>
        </div>
        <figure class="page-hero-photo">
          <img src="${sec.escapeHtml(course.image)}" alt="${sec.escapeHtml(course.title)}" width="800" height="560">
        </figure>
      </div>
    </header>

    <div class="formation-tabs" role="tablist" aria-label="Contenu de la formation">
      <button class="formation-tab" type="button" role="tab" id="tab-program" aria-selected="true" aria-controls="panel-program">Programme</button>
      <button class="formation-tab" type="button" role="tab" id="tab-tools" aria-selected="false" aria-controls="panel-tools">Outils</button>
    </div>

    <section class="section formation-body" id="panel-program" role="tabpanel" aria-labelledby="tab-program">
      <div class="section-head path-head">
        <p class="eyebrow">Parcours</p>
        <h2 class="path-title">Leçons → QCM → projet → badge</h2>
        <p>Chaque module a trois leçons, un exercice guidé et un exercice seul. Le QCM demande 70&nbsp;%, la validation 80&nbsp;%. Le dernier module valide un <strong>vrai projet</strong> et délivre le badge <strong>${sec.escapeHtml(course.badge)}</strong>.</p>
        <p>${sec.escapeHtml(course.followUp || "L'école voit l'avancement. Le projet se dépose en fin de niveau.")}</p>
      </div>
      <div class="grid-2" style="margin-bottom:28px">
        <article class="card">
          <p class="num">Projet certifiant</p>
          <h3>Ce que vous livrez</h3>
          <p>${sec.escapeHtml(course.project)}</p>
        </article>
        <article class="card">
          <p class="num">Évaluation</p>
          <h3>Quiz &amp; QCM</h3>
          <p>QCM d'entraînement (70 %) puis validation de module (80 %). Chronométrage possible en session accompagnée.</p>
        </article>
      </div>
      <div class="ambition-grid ambition-grid-cta">
        ${outline}
        <div class="ambition-cta" style="grid-column: span ${ctaSpan}">
          <div class="hero-actions">
            <a class="btn btn-primary" href="${enrollHref}">${enrollLessons}</a>
            <a class="btn btn-ghost" href="ecole.html?id=${encodeURIComponent(course.schoolId)}">Voir l'école</a>
          </div>
        </div>
      </div>
    </section>
    <section class="tools-panel" id="panel-tools" role="tabpanel" aria-labelledby="tab-tools" hidden></section>
    <div class="enroll-sticky" hidden>
      <p>${sec.escapeHtml(course.title)} · ${open ? "3 leçons gratuites" : "prochaine cohorte"}</p>
      <a class="btn btn-primary" href="${enrollHref}">${enrollCta}</a>
    </div>
  `;

  const toolsHost = root.querySelector("#panel-tools");
  if (toolsHost && window.GocodEToolsUI) {
    window.GocodEToolsUI.render(toolsHost, course.id, {
      title: "Les outils de « " + course.title + " »",
      lede: "Ouvrez un outil : il se pratique dans l’atelier GocodE après connexion à l’espace cours. Les 3 premières leçons restent gratuites."
    });
  }

  const tabProgram = root.querySelector("#tab-program");
  const tabTools = root.querySelector("#tab-tools");
  const panelProgram = root.querySelector("#panel-program");
  function showTab(which) {
    const toolsOn = which === "tools";
    tabProgram.setAttribute("aria-selected", toolsOn ? "false" : "true");
    tabTools.setAttribute("aria-selected", toolsOn ? "true" : "false");
    panelProgram.hidden = toolsOn;
    toolsHost.hidden = !toolsOn;
  }
  tabProgram?.addEventListener("click", () => showTab("program"));
  tabTools?.addEventListener("click", () => showTab("tools"));
  if (location.hash === "#outils") showTab("tools");

  const sticky = root.querySelector(".enroll-sticky");
  const heroCta = root.querySelector(".page-hero .btn-primary");
  if (sticky && heroCta && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver(([entry]) => {
      sticky.hidden = entry.isIntersecting;
    }, { threshold: 0.4 });
    observer.observe(heroCta);
  } else if (sticky) {
    sticky.hidden = false;
  }
})();
