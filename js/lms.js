(function () {
  const KEY = "gocode.lms.v1";
  const SESSION = "gocode.lms.session";
  const data = window.LMS_DATA;
  if (!data) return;

  const store = {
    load() {
      try { return JSON.parse(localStorage.getItem(KEY)) || { learners: {} }; }
      catch { return { learners: {} }; }
    },
    save(db) { localStorage.setItem(KEY, JSON.stringify(db)); },
    session() {
      try { return JSON.parse(sessionStorage.getItem(SESSION)); }
      catch { return null; }
    },
    setSession(value) {
      if (!value) sessionStorage.removeItem(SESSION);
      else sessionStorage.setItem(SESSION, JSON.stringify(value));
    }
  };

  function learnerKey(code) {
    return String(code || "").trim().toUpperCase();
  }

  function courseMeta(courseId) {
    return window.COURSES_DATA?.byId?.[courseId] || null;
  }

  const FREE_LESSONS = Math.max(1, Number(window.GOCODE?.freeLessonsPerCourse) || 3);
  const MONTHLY_CODE = learnerKey(window.GOCODE?.monthlyUnlockCode || "MOIS-GOCODE");

  function ensureLearner(code, name, extras) {
    const db = store.load();
    const id = learnerKey(code);
    if (!db.learners[id]) {
      db.learners[id] = {
        code: id,
        name: name || (id === data.demoCode ? "Apprenant démo" : "Apprenant"),
        niveau: (extras && extras.niveau) || "n1",
        badges: [],
        progress: {},
        paidMonth: false,
        access: "free",
        createdAt: new Date().toISOString()
      };
      store.save(db);
    } else {
      if (!Array.isArray(db.learners[id].badges)) db.learners[id].badges = [];
      if (db.learners[id].paidMonth == null) db.learners[id].paidMonth = false;
      if (!db.learners[id].access) db.learners[id].access = db.learners[id].paidMonth ? "paid" : "free";
      store.save(db);
    }
    return db.learners[id];
  }

  function hasPaidAccess(learner) {
    if (!learner) return false;
    if (learner.paidMonth || learner.access === "paid") return true;
    return false;
  }

  function paywallHtml(reason) {
    return `
      <div class="panel paywall-panel">
        <p class="eyebrow">Accès gratuit terminé</p>
        <h2>Continuez avec le paiement du mois</h2>
        <p>${reason || "Les 3 premières leçons du premier module sont gratuites après inscription. Pour la suite du parcours (leçons suivantes, QCM, labs, modules), réglez le mois en cours."}</p>
        <p>Après règlement, GocodE vous envoie le code mensuel par e-mail. Entrez-le ci-dessous.</p>
        <form id="unlock-month-form" class="advise-form" style="max-width:420px;margin-top:16px">
          <label class="field">
            <span>Code de déblocage mensuel</span>
            <input name="monthCode" autocomplete="off" spellcheck="false" placeholder="Code reçu par e-mail" required>
          </label>
          <p id="unlock-error" class="form-status" hidden></p>
          <button class="btn btn-primary" type="submit">Débloquer mon mois</button>
        </form>
        <div class="hero-actions" style="margin-top:14px">
          <a class="btn btn-ghost" href="../inscription.html">Demander le paiement du mois</a>
          <a class="btn btn-ghost" href="index.html">Retour à mes cours</a>
        </div>
      </div>
    `;
  }

  function bindUnlockForm(root) {
    root.querySelector("#unlock-month-form")?.addEventListener("submit", (event) => {
      event.preventDefault();
      const input = event.target.elements.monthCode;
      const raw = learnerKey(input.value);
      const error = root.querySelector("#unlock-error");
      const ok = raw === MONTHLY_CODE || raw === learnerKey(window.GOCODE?.demoAccessCode);
      if (!ok) {
        if (error) {
          error.hidden = false;
          error.textContent = "Code invalide. Utilisez le code mensuel reçu après paiement.";
        }
        return;
      }
      updateLearner((current) => {
        current.paidMonth = true;
        current.access = "paid";
        current.paidAt = new Date().toISOString();
      });
      location.reload();
    });
  }

  function canAccessLesson(learner, course, moduleIndex, lessonIndex) {
    if (hasPaidAccess(learner)) return true;
    return moduleIndex === 0 && lessonIndex < FREE_LESSONS;
  }

  function canAccessPremium(learner) {
    return hasPaidAccess(learner);
  }

  function awardBadgeIfReady(learner, course) {
    if (!course || !learner) return null;
    const allDone = course.modules.every((module) => moduleProgress(learner, module.id).validationPassed);
    if (!allDone) return null;
    const meta = courseMeta(course.id);
    const badgeName = meta?.badge || ("Badge " + course.title);
    const badges = Array.isArray(learner.badges) ? learner.badges : [];
    if (badges.some((item) => item.id === course.id)) return badgeName;
    updateLearner((current) => {
      current.badges = Array.isArray(current.badges) ? current.badges : [];
      if (!current.badges.some((item) => item.id === course.id)) {
        current.badges.push({
          id: course.id,
          name: badgeName,
          earnedAt: new Date().toISOString()
        });
      }
    });
    return badgeName;
  }

  function getLearner() {
    const session = store.session();
    if (!session?.code) return null;
    const db = store.load();
    return db.learners[learnerKey(session.code)] || null;
  }

  function updateLearner(mutator) {
    const session = store.session();
    if (!session?.code) return null;
    const db = store.load();
    const id = learnerKey(session.code);
    const learner = db.learners[id];
    if (!learner) return null;
    mutator(learner);
    learner.updatedAt = new Date().toISOString();
    store.save(db);
    return learner;
  }

  function moduleProgress(learner, moduleId) {
    const current = learner.progress[moduleId] || {};
    return {
      lessonsDone: Array.isArray(current.lessonsDone) ? current.lessonsDone : [],
      labsDone: Array.isArray(current.labsDone) ? current.labsDone : [],
      labScores: current.labScores || {},
      quizScore: current.quizScore ?? null,
      quizPassed: !!current.quizPassed,
      validationScore: current.validationScore ?? null,
      validationPassed: !!current.validationPassed
    };
  }

  function labsForModule(moduleId) {
    return (window.LAB_DATA?.labs || []).filter((lab) => lab.moduleId === moduleId);
  }

  function courseStats(learner, course) {
    let lessons = 0;
    let lessonsDone = 0;
    let modulesDone = 0;
    let scoreSum = 0;
    let scoreCount = 0;
    course.modules.forEach((module) => {
      lessons += module.lessons.length;
      const progress = moduleProgress(learner, module.id);
      lessonsDone += progress.lessonsDone.length;
      if (progress.validationPassed) modulesDone += 1;
      if (typeof progress.quizScore === "number") {
        scoreSum += progress.quizScore;
        scoreCount += 1;
      }
      if (typeof progress.validationScore === "number") {
        scoreSum += progress.validationScore;
        scoreCount += 1;
      }
    });
    return {
      lessons,
      lessonsDone,
      modulesDone,
      modules: course.modules.length,
      avgScore: scoreCount ? Math.round(scoreSum / scoreCount) : null,
      percent: lessons ? Math.round((lessonsDone / lessons) * 100) : 0
    };
  }

  function isModuleUnlocked(learner, course, index) {
    if (index === 0) return true;
    if (!hasPaidAccess(learner)) return false;
    const previous = course.modules[index - 1];
    return moduleProgress(learner, previous.id).validationPassed;
  }

  function scoreQuiz(questions, answers) {
    let good = 0;
    questions.forEach((item, index) => {
      if (Number(answers[index]) === item.answer) good += 1;
    });
    const percent = Math.round((good / questions.length) * 100);
    return { good, total: questions.length, percent };
  }

  function qsModule() {
    return window.GocodESecurity ? GocodESecurity.safeModuleId() : "";
  }
  function qsLesson() {
    return window.GocodESecurity ? GocodESecurity.safeLessonId() : "";
  }
  function qsType() {
    return window.GocodESecurity ? GocodESecurity.safeExerciseType() : "quiz";
  }

  function renderGate() {
    const gate = document.getElementById("lms-gate");
    const app = document.getElementById("lms-app");
    if (!gate || !app) return;
    const learner = getLearner();
    if (learner) {
      gate.hidden = true;
      app.hidden = false;
      return learner;
    }
    gate.hidden = false;
    app.hidden = true;
    document.getElementById("lms-login")?.addEventListener("submit", (event) => {
      event.preventDefault();
      const raw = document.getElementById("access-code").value;
      let code = window.GocodESecurity ? GocodESecurity.safeAccessCode(raw) : learnerKey(raw).replace(/\s+/g, "");
      const demo = learnerKey(data.demoCode || window.GOCODE?.demoAccessCode || "DEMO-GOCODE");
      if (!code && learnerKey(raw).replace(/[\u2010-\u2015\u2212\s]/g, "-").replace(/-+/g, "-") === demo) {
        code = demo;
      }
      const error = document.getElementById("lms-login-error");
      if (!code) {
        error.hidden = false;
        error.textContent = "Code invalide. Utilisez DEMO-GOCODE, votre code d'inscription, ou le code mensuel reçu par e-mail.";
        return;
      }
      try {
        ensureLearner(code);
        if (code === MONTHLY_CODE) {
          const db = store.load();
          if (db.learners[code]) {
            db.learners[code].paidMonth = true;
            db.learners[code].access = "paid";
            store.save(db);
          }
        }
        store.setSession({ code });
      } catch (err) {
        error.hidden = false;
        error.textContent = "Impossible d'enregistrer la session (stockage navigateur bloqué ?). Autorisez les cookies/localStorage pour ce site.";
        return;
      }
      location.href = "index.html";
    });
    return null;
  }

  function renderDashboard() {
    const learner = renderGate();
    if (!learner) return;
    if (!data.niveaux[learner.niveau]) learner.niveau = "n1";
    const course = data.niveaux[learner.niveau];
    const stats = courseStats(learner, course);
    const nameNode = document.getElementById("learner-name");
    const statsNode = document.getElementById("learner-stats");
    const list = document.getElementById("module-list");
    const switcher = document.getElementById("course-switcher");
    const badgeBox = document.getElementById("learner-badges");
    if (nameNode) nameNode.textContent = learner.name;
    if (switcher) {
      switcher.replaceChildren();
      Object.values(data.niveaux).forEach((item) => {
        const option = document.createElement("option");
        option.value = item.id;
        option.textContent = item.title;
        if (item.id === learner.niveau) option.selected = true;
        switcher.append(option);
      });
    }
    if (badgeBox) {
      const badges = Array.isArray(learner.badges) ? learner.badges : [];
      badgeBox.replaceChildren();
      if (!badges.length) {
        const empty = document.createElement("p");
        empty.className = "note";
        empty.textContent = "Aucun badge encore. Validez tous les modules + projet certifiant.";
        badgeBox.append(empty);
      } else {
        badges.forEach((badge) => {
          const pill = document.createElement("span");
          pill.className = "pill ok";
          pill.textContent = badge.name;
          badgeBox.append(pill);
        });
      }
    }
    if (statsNode) {
      statsNode.innerHTML = `
        <article class="stat"><b>${stats.percent}%</b><span>Leçons avancées</span></article>
        <article class="stat"><b>${stats.modulesDone}/${stats.modules}</b><span>Modules validés</span></article>
        <article class="stat"><b>${stats.avgScore === null ? "—" : stats.avgScore + "%"}</b><span>Score moyen</span></article>
        <article class="stat"><b>${stats.lessonsDone}/${stats.lessons}</b><span>Leçons terminées</span></article>
      `;
    }
    if (!list) return;
    list.replaceChildren();
    course.modules.forEach((module, index) => {
      const progress = moduleProgress(learner, module.id);
      const unlocked = isModuleUnlocked(learner, course, index);
      const card = document.createElement("article");
      card.className = "module-card" + (unlocked ? "" : " is-locked");
      const lessonRatio = `${progress.lessonsDone.length}/${module.lessons.length}`;
      card.innerHTML = `
        <div class="module-top">
          <p class="num">${module.month}</p>
          ${progress.validationPassed ? '<span class="pill ok">Validé</span>' : unlocked ? '<span class="pill">Ouvert</span>' : '<span class="pill">Verrouillé</span>'}
        </div>
        <h3>${module.title}</h3>
        <p>${module.summary}</p>
        <div class="progress-line"><span style="width:${Math.round((progress.lessonsDone.length / module.lessons.length) * 100)}%"></span></div>
        <p class="module-meta">Leçons ${lessonRatio} · QCM ${progress.quizScore === null ? "—" : progress.quizScore + "%"} · Validation ${progress.validationScore === null ? "—" : progress.validationScore + "%"}</p>
        <div class="module-actions"></div>
      `;
      const actions = card.querySelector(".module-actions");
      if (unlocked) {
        const open = document.createElement("a");
        open.className = "btn btn-primary btn-sm";
        open.href = "module.html?id=" + encodeURIComponent(module.id);
        open.textContent = progress.validationPassed ? "Revoir le module" : "Continuer";
        actions.append(open);
      } else {
        const hint = document.createElement("p");
        hint.className = "lock-hint";
        hint.textContent = hasPaidAccess(learner)
          ? "Validez le module précédent pour débloquer celui-ci."
          : "Payez le mois pour débloquer la suite du parcours (après 3 leçons gratuites).";
        actions.append(hint);
      }
      list.append(card);
    });
    if (!hasPaidAccess(learner)) {
      const banner = document.createElement("aside");
      banner.className = "panel paywall-banner";
      banner.innerHTML = `<strong>Essai gratuit :</strong> 3 leçons du premier module. Ensuite, paiement du mois requis pour continuer.`;
      list.parentNode?.insertBefore(banner, list);
    }
  }

  function renderModule() {
    const learner = renderGate();
    if (!learner) return;
    const course = data.niveaux[learner.niveau];
    const module = course.modules.find((item) => item.id === qsModule());
    const root = document.getElementById("module-root");
    if (!module || !root) {
      if (root) root.innerHTML = "<p class='empty panel'>Module introuvable ou identifiant non autorisé.</p>";
      return;
    }
    const index = course.modules.findIndex((item) => item.id === module.id);
    if (!isModuleUnlocked(learner, course, index)) {
      root.innerHTML = hasPaidAccess(learner)
        ? "<p class='empty panel'>Ce module est encore verrouillé. Validez le module précédent.</p>"
        : paywallHtml("Ce module est réservé après le paiement du mois.");
      bindUnlockForm(root);
      return;
    }
    const progress = moduleProgress(learner, module.id);
    const lessonsDone = new Set(progress.lessonsDone);
    const moduleLabs = labsForModule(module.id);
    const labsDone = new Set(progress.labsDone);
    const paid = hasPaidAccess(learner);
    const labsReady = paid && moduleLabs.every((lab) => labsDone.has(lab.id));
    root.innerHTML = `
      <p class="eyebrow">${module.month}</p>
      <h1>${module.title}</h1>
      <p class="lede">${module.summary}</p>
      ${paid ? "" : `<p class="note" style="display:inline-block;margin-bottom:12px">Essai gratuit : ${FREE_LESSONS} premières leçons. Le reste du parcours se débloque avec le paiement du mois.</p>`}
      <div class="score-band">
        <div><strong>Leçons</strong><span>${progress.lessonsDone.length}/${module.lessons.length}</span></div>
        <div><strong>Labs code</strong><span>${progress.labsDone.length}/${moduleLabs.length || 0}</span></div>
        <div><strong>QCM / Validation</strong><span>${progress.quizScore === null ? "—" : progress.quizScore + "%"} · ${progress.validationScore === null ? "—" : progress.validationScore + "%"}</span></div>
      </div>
      <h2>Leçons</h2>
      <div class="lesson-list" id="lesson-list"></div>
      <h2>Labs &amp; pratique</h2>
      <p class="lede" style="margin-bottom:12px">${paid ? "Tous les labs du module doivent être validés avant le QCM." : "Labs réservés après paiement du mois."}</p>
      <div class="lesson-list" id="lab-list"></div>
      <h2>Entraînement QCM</h2>
      <p class="lede" style="margin-bottom:12px">Score minimum : ${data.passQuiz}%. ${paid ? (labsReady || !moduleLabs.length ? "" : "Terminez d'abord les labs code.") : "Disponible après paiement du mois."}</p>
      <a class="btn btn-ghost ${paid && (labsReady || !moduleLabs.length) ? "" : "is-disabled"}" href="${paid && (labsReady || !moduleLabs.length) ? `exercice.html?module=${module.id}&type=quiz` : "#"}">Lancer le QCM</a>
      <h2 style="margin-top:28px">Validation des compétences</h2>
      <p class="lede" style="margin-bottom:12px">Score minimum : ${data.passValidation}%. Débloque le module suivant.</p>
      <a class="btn btn-primary ${paid && progress.quizPassed ? "" : "is-disabled"}" href="${paid && progress.quizPassed ? `exercice.html?module=${module.id}&type=validation` : "#"}">Passer la validation</a>
      ${paid ? "" : paywallHtml()}
    `;
    if (!paid) bindUnlockForm(root);
    const list = root.querySelector("#lesson-list");
    module.lessons.forEach((lesson, lessonIndex) => {
      const done = lessonsDone.has(lesson.id);
      const open = canAccessLesson(learner, course, index, lessonIndex);
      const row = document.createElement(open ? "a" : "div");
      row.className = "lesson-row" + (open ? "" : " is-locked");
      if (open) row.href = "lecon.html?module=" + module.id + "&lecon=" + lesson.id;
      row.innerHTML = `<span class="lesson-index">${String(lessonIndex + 1).padStart(2, "0")}</span><span><strong></strong><small></small></span><span class="lesson-state"></span>`;
      row.querySelector("strong").textContent = lesson.title;
      row.querySelector("small").textContent = lesson.minutes + " min";
      row.querySelector(".lesson-state").textContent = open ? (done ? "Terminée" : "À lire") : "Payant · mois";
      list.append(row);
    });
    const labList = root.querySelector("#lab-list");
    moduleLabs.forEach((lab, labIndex) => {
      const done = labsDone.has(lab.id);
      const row = document.createElement(paid ? "a" : "div");
      row.className = "lesson-row" + (paid ? "" : " is-locked");
      if (paid) row.href = "lab.html?lab=" + encodeURIComponent(lab.id);
      row.innerHTML = `<span class="lesson-index">${String(labIndex + 1).padStart(2, "0")}</span><span><strong></strong><small></small></span><span class="lesson-state"></span>`;
      row.querySelector("strong").textContent = lab.title;
      row.querySelector("small").textContent = lab.minutes + " min · pratique";
      row.querySelector(".lesson-state").textContent = paid ? (done ? ("Réussi · " + (progress.labScores[lab.id] || 100) + "%") : "À faire") : "Payant · mois";
      labList.append(row);
    });
    if (!moduleLabs.length) {
      const empty = document.createElement("p");
      empty.className = "note";
      empty.textContent = paid ? "Pas encore de lab sur ce module." : "Les activités avancées se débloquent après paiement.";
      labList.append(empty);
    }
  }

  function renderLesson() {
    const learner = renderGate();
    if (!learner) return;
    const course = data.niveaux[learner.niveau];
    const module = course.modules.find((item) => item.id === qsModule());
    const lesson = module?.lessons.find((item) => item.id === qsLesson());
    const root = document.getElementById("lesson-root");
    if (!module || !lesson || !root) {
      if (root) root.innerHTML = "<p class='empty panel'>Leçon introuvable.</p>";
      return;
    }
    const moduleIndex = course.modules.findIndex((item) => item.id === module.id);
    const lessonIndex = module.lessons.findIndex((item) => item.id === lesson.id);
    if (!canAccessLesson(learner, course, moduleIndex, lessonIndex)) {
      root.innerHTML = paywallHtml("Cette leçon est au-delà des " + FREE_LESSONS + " leçons gratuites du premier module.");
      bindUnlockForm(root);
      return;
    }
    root.innerHTML = `
      <p class="eyebrow">${module.title}</p>
      <h1>${lesson.title}</h1>
      <p class="lede">${lesson.minutes} minutes de lecture active.</p>
      <article class="lesson-body panel">${lesson.content}</article>
      <div class="hero-actions">
        <button class="btn btn-primary" id="mark-done" type="button">Marquer comme terminée</button>
        <a class="btn btn-ghost" href="module.html?id=${module.id}">Retour au module</a>
      </div>
      <p id="lesson-status" class="note" hidden></p>
    `;
    document.getElementById("mark-done").addEventListener("click", () => {
      updateLearner((current) => {
        const progress = moduleProgress(current, module.id);
        if (!progress.lessonsDone.includes(lesson.id)) progress.lessonsDone.push(lesson.id);
        current.progress[module.id] = progress;
      });
      const status = document.getElementById("lesson-status");
      status.hidden = false;
      status.textContent = "Leçon enregistrée. Votre progression a été mise à jour.";
    });
  }

  function renderExercise() {
    const learner = renderGate();
    if (!learner) return;
    const course = data.niveaux[learner.niveau];
    const module = course.modules.find((item) => item.id === qsModule());
    const type = qsType();
    const pack = module?.[type];
    const root = document.getElementById("exercise-root");
    if (!module || !pack || !root) {
      if (root) root.innerHTML = "<p class='empty panel'>Exercice introuvable.</p>";
      return;
    }
    const progress = moduleProgress(learner, module.id);
    if (!canAccessPremium(learner)) {
      root.innerHTML = paywallHtml("Les QCM et validations sont inclus après le paiement du mois.");
      bindUnlockForm(root);
      return;
    }
    if (type === "validation" && !progress.quizPassed) {
      root.innerHTML = "<p class='empty panel'>Réussissez d'abord le QCM d'entraînement.</p>";
      return;
    }
    const pass = type === "validation" ? data.passValidation : data.passQuiz;
    root.innerHTML = `
      <p class="eyebrow">${module.title}</p>
      <h1>${pack.title}</h1>
      <p class="lede">Répondez à toutes les questions. Correction immédiate. Score minimum : ${pass}%.</p>
      <form id="quiz-form" class="quiz-form"></form>
      <div class="hero-actions">
        <button class="btn btn-primary" type="submit" form="quiz-form">Valider mes réponses</button>
        <a class="btn btn-ghost" href="module.html?id=${module.id}">Retour au module</a>
      </div>
      <div id="quiz-result" class="quiz-result" hidden></div>
    `;
    const form = document.getElementById("quiz-form");
    pack.questions.forEach((item, index) => {
      const fieldset = document.createElement("fieldset");
      fieldset.className = "quiz-item";
      const legend = document.createElement("legend");
      legend.textContent = (index + 1) + ". " + item.q;
      fieldset.append(legend);
      item.choices.forEach((choice, choiceIndex) => {
        const label = document.createElement("label");
        label.className = "quiz-choice";
        label.innerHTML = `<input type="radio" name="q${index}" value="${choiceIndex}" required> <span>${choice}</span>`;
        fieldset.append(label);
      });
      form.append(fieldset);
    });
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const answers = pack.questions.map((_, index) => form.elements["q" + index].value);
      const result = scoreQuiz(pack.questions, answers);
      const passed = result.percent >= pass;
      updateLearner((current) => {
        const next = moduleProgress(current, module.id);
        if (type === "quiz") {
          next.quizScore = result.percent;
          next.quizPassed = passed;
        } else {
          next.validationScore = result.percent;
          next.validationPassed = passed;
        }
        current.progress[module.id] = next;
      });
      let badgeMsg = "";
      if (type === "validation" && passed) {
        const refreshed = getLearner();
        const earned = awardBadgeIfReady(refreshed, course);
        if (earned) badgeMsg = " Badge obtenu : " + earned + ".";
      }
      const box = document.getElementById("quiz-result");
      box.hidden = false;
      box.className = "quiz-result " + (passed ? "is-pass" : "is-fail");
      box.innerHTML = `
        <p class="score-big">${result.percent}%</p>
        <p><strong>${result.good}/${result.total}</strong> bonnes réponses · ${passed ? "Objectif atteint" : "Objectif non atteint"}</p>
        <p>${passed ? (type === "validation" ? "Module validé. Le suivant est débloqué." + badgeMsg : "Vous pouvez passer la validation du module.") : "Relisez les leçons, puis retentez."}</p>
        <a class="btn btn-primary btn-sm" href="module.html?id=${module.id}">Retour au module</a>
      `;
      box.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  }

  document.getElementById("course-switcher")?.addEventListener("change", (event) => {
    const next = window.GocodESecurity?.safeNiveau(event.target.value) || "";
    if (!next || !data.niveaux[next]) return;
    updateLearner((current) => { current.niveau = next; });
    location.reload();
  });

  document.getElementById("lms-logout")?.addEventListener("click", () => {
    store.setSession(null);
    location.href = "index.html";
  });

  const page = document.body.dataset.lms;
  if (page === "dashboard") renderDashboard();
  if (page === "module") renderModule();
  if (page === "lesson") renderLesson();
  if (page === "exercise") renderExercise();
})();
