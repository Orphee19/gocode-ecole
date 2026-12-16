(function () {
  const grid = document.getElementById("tarifs-grid");
  const catalog = window.COURSES_DATA;
  if (!grid || !catalog) return;

  function money(value) {
    return Number(value).toLocaleString("fr-FR");
  }

  const fee = catalog.inscriptionFee || 10000;
  catalog.courses.forEach((course) => {
    const card = document.createElement("article");
    card.className = "price-card";
    card.id = course.id;
    const comptant = course.price.comptant;
    card.innerHTML = `
      <p class="num"></p>
      <h3 style="font-size:1.2rem;margin:8px 0"></h3>
      <p class="amount">${money(comptant)} <span>FCFA</span></p>
      <p></p>
      <p class="note" style="display:inline-block;margin-top:10px"></p>
      <p style="margin-top:12px"><a class="course-link" href="inscription.html?niveau=${encodeURIComponent(course.id)}">S'inscrire <span aria-hidden="true">↗</span></a></p>
    `;
    card.querySelector(".num").textContent = course.level + " · " + course.duration;
    card.querySelector("h3").textContent = course.title;
    const monthly = course.price.monthly
      ? money(course.price.monthly) + " FCFA / mois"
      : "Mensuel " + money(course.price.mensuel) + " FCFA";
    card.querySelectorAll("p")[2].textContent =
      "2 versements " + money(course.price.deux) + " · " + monthly;
    card.querySelector(".note").textContent =
      "Tout compris dès " + money(comptant + fee) + " FCFA · " + course.badge;
    grid.append(card);
  });
})();
