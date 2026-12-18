(function () {
  const grid = document.getElementById("course-grid");
  const search = document.getElementById("course-search");
  const count = document.getElementById("catalog-count");
  const chips = Array.from(document.querySelectorAll(".chip[data-filter]"));
  const catalog = window.COURSES_DATA;
  if (!grid || !search || !chips.length || !catalog) return;

  let filter = "all";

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

  /** One short line for the card — detail stays on formation.html */
  function cardLine(course) {
    const raw = String(course.summary || course.project || "").trim();
    if (!raw) return course.goal || "";
    const cut = raw.split(/[.!?]/)[0].trim();
    return cut.length > 90 ? cut.slice(0, 87).trim() + "…" : cut;
  }

  function buildCards() {
    grid.replaceChildren();
    catalog.courses.forEach((course) => {
      const card = document.createElement("article");
      card.className = "course-card course-card-compact";
      card.dataset.tags = course.tags.join(" ");
      // Search also matches project/badge text even if not shown on the card
      card.dataset.title = [course.title, course.summary, course.project, course.badge, course.level]
        .filter(Boolean)
        .join(" ");
      const programHref = hrefFor(course);
      const startHref = "inscription.html?niveau=" + encodeURIComponent(course.id);
      card.innerHTML = `
        <a class="card-hit" href="${programHref}"><span class="sr-only"></span></a>
        <div class="course-cover">
          <img src="${course.image}" alt="" width="640" height="360" loading="lazy">
        </div>
        <div class="course-body ${course.tone || "tone-lavender"}">
          <div class="course-meta"><span></span><span></span></div>
          <h3></h3>
          <p class="course-price"></p>
          <p class="course-summary"></p>
          <div class="course-actions">
            <a class="course-link" href="${programHref}">Voir le programme <span aria-hidden="true">↗</span></a>
            <a class="btn btn-primary btn-sm" href="${startHref}">3 leçons gratuites</a>
          </div>
        </div>
      `;
      const meta = card.querySelectorAll(".course-meta span");
      meta[0].textContent = course.level;
      meta[1].textContent = course.duration;
      card.querySelector("h3").textContent = course.title;
      card.querySelector(".course-price").textContent = "dès " + money(course.price.comptant);
      card.querySelector(".course-summary").textContent = cardLine(course);
      card.querySelector("img").alt = course.title;
      card.querySelector(".card-hit .sr-only").textContent = "Voir le programme " + course.title;
      grid.append(card);
    });
  }

  function render() {
    const query = normalize(search.value.trim());
    let visible = 0;
    grid.querySelectorAll(".course-card").forEach((card) => {
      const tags = normalize(card.dataset.tags || "");
      const title = normalize(card.dataset.title || card.textContent);
      const matchFilter = filter === "all" || tags.includes(filter);
      const matchQuery = !query || title.includes(query) || tags.includes(query);
      const show = matchFilter && matchQuery;
      card.hidden = !show;
      if (show) visible += 1;
    });
    if (count) {
      count.textContent = visible + " formation" + (visible > 1 ? "s" : "") + " correspondant à votre sélection";
    }
  }

  chips.forEach((chip) => {
    chip.addEventListener("click", () => {
      filter = chip.dataset.filter || "all";
      chips.forEach((item) => item.setAttribute("aria-pressed", item === chip ? "true" : "false"));
      render();
    });
  });

  search.addEventListener("input", render);
  buildCards();
  render();
})();
