(function () {
  const data = window.LMS_DATA;
  const api = window.GocodEApi;
  if (!data || !api) return;

  let learnerCache = null;

  const store = {
    session() {
      return api.getToken() ? { token: api.getToken() } : null;
    },
    setSession(value) {
      if (!value) {
        api.setToken("");
        learnerCache = null;
      }
    }
  };

  function learnerKey(code) {
    return String(code || "").trim().toUpperCase();
  }

  function courseMeta(courseId) {
    return window.COURSES_DATA?.byId?.[courseId] || null;
  }

  const FREE_LESSONS = Math.max(1, Number(window.GOCODE?.freeLessonsPerCourse) || 3);

  function remember(learner) {
    learnerCache = learner || null;
    return learnerCache;
  }

  function resolveCourseId(learner) {
    const niveau = learner?.niveau || "";
    return data.niveaux[niveau]?.aliasOf || niveau;
  }

  function paidMonthCount(learner) {
    if (!learner) return 0;
    if (typeof learner.paidMonths === "number") return learner.paidMonths;
    return hasLegacyPaidAccess(learner) ? 99 : 0;
  }

  function calendarMonth(learner) {
    if (learner && typeof learner.calendarMonth === "number") return learner.calendarMonth;
    return 1;
  }

  function hasLegacyPaidAccess(learner) {
    if (!learner) return false;
    const courseId = resolveCourseId(learner);
    const tracks = Array.isArray(learner.paidTracks) ? learner.paidTracks : [];
    if (tracks.length) {
      return tracks.includes(courseId) || tracks.includes(learner.niveau) || tracks.includes("*");
    }
    return !!(learner.paidMonth || learner.access === "paid");
  }

  function hasPaidAccess(learner) {
    return paidMonthCount(learner) > 0 && calendarMonth(learner) >= 1;
  }

  function monthOpen(learner, monthNumber) {
    return paidMonthCount(learner) >= monthNumber && calendarMonth(learner) >= monthNumber;
  }

  function formatDay(ymd) {
    const parts = String(ymd || "").split("-");
    if (parts.length !== 3) return "";
    return parts[2] + "/" + parts[1] + "/" + parts[0];
  }

  function monthLockReason(learner, monthNumber) {
    if (paidMonthCount(learner) === 0 && monthNumber === 1) {
      return "Payez le mois 1 pour ouvrir les cours et exercices de ce mois.";
    }
    if (calendarMonth(learner) < monthNumber) {
      const opens = monthNumber === paidMonthCount(learner) + 1
        ? learner?.nextMonthOpensOn
        : "";
      return opens
        ? "Le mois " + monthNumber + " ouvre le " + formatDay(opens) + "."
        : "Le mois " + monthNumber + " n'est pas encore ouvert dans le calendrier.";
    }
    if (paidMonthCount(learner) < monthNumber) {
      return "Payez le mois " + monthNumber + " pour ouvrir les cours et exercices de ce mois.";
    }
    return "Ce mois n'est pas encore accessible.";
  }

  function formatFcfa(value) {
    return new Intl.NumberFormat("fr-FR").format(Number(value) || 0).replace(/[\u202f\u00a0]/g, " ") + " FCFA";
  }

  function paywallHtml(reason, learner) {
    const current = learner || getLearner();
    const courseId = resolveCourseId(current);
    const meta = courseMeta(courseId);
    const pack = window.GOCODE?.prices?.[courseId];
    const monthly = pack?.monthly ? formatFcfa(pack.monthly) : "";
    const badgeName = meta?.badge || (meta?.title ? "Badge " + meta.title : "le badge de la formation");
    const nextMonth = paidMonthCount(current) + 1;
    const waiting = paidMonthCount(current) > 0 && calendarMonth(current) < nextMonth;
    return `
      <div class="panel paywall-panel">
        <p class="eyebrow">${waiting ? "Mois suivant" : "Paiement du mois"}</p>
        <h2>${waiting ? "Ce mois de cours n'est pas encore ouvert" : "Continuez avec le paiement du mois " + nextMonth}</h2>
        <p>${reason || monthLockReason(current, nextMonth)}</p>
        ${monthly ? `<p><strong>Mensualité : ${monthly}</strong>${meta?.title ? " · " + meta.title : ""}</p>` : ""}
        <p>Le paiement ouvre les cours et exercices du mois réglé, uniquement pour « ${meta?.title || "cette formation"} ».</p>
        <p>Si vous terminez avant la fin du mois, vous attendez le mois suivant pour payer et continuer. Les mois déjà payés restent ouverts pour rattraper le travail.</p>
        <p>Le badge « ${badgeName} » demande d'avoir terminé tous les mois du parcours.</p>
        ${waiting ? "" : `<p>1. Réglez le mois via le <a href="../index.html#contact">WhatsApp école</a> (paiements &amp; suivi — numéro en Contact).</p>
        <p>2. Entrez le <strong>code personnel</strong> reçu après confirmation. Il ouvre seulement le mois payé.</p>
        <form id="unlock-month-form" class="advise-form" style="max-width:420px;margin-top:16px">
          <label class="field">
            <span>Code de déblocage personnel</span>
            <input name="monthCode" autocomplete="off" spellcheck="false" placeholder="MU-XXXX-XXXX" required>
          </label>
          <p id="unlock-error" class="form-status" hidden></p>
          <button class="btn btn-primary" type="submit">Débloquer le mois ${nextMonth}</button>
        </form>`}
        <div class="hero-actions" style="margin-top:14px">
          <a class="btn btn-ghost" href="messages.html">Écrire à l’école</a>
          <a class="btn btn-ghost" href="../index.html#contact">Voir le contact</a>
        </div>
      </div>
    `;
  }

  function bindUnlockForm(root) {
    root.querySelector("#unlock-month-form")?.addEventListener("submit", async (event) => {
      event.preventDefault();
      const input = event.target.elements.monthCode;
      const error = root.querySelector("#unlock-error");
      try {
        const learner = getLearner();
        const data = await api.request("/api/lms/unlock", {
          method: "POST",
          body: { code: input.value, courseId: resolveCourseId(learner) }
        });
        remember(data.learner);
        location.reload();
      } catch (err) {
        if (error) {
          error.hidden = false;
          error.textContent = err.message || "Code invalide. Utilisez le code personnel reçu après paiement.";
        }
      }
    });
  }

  function canAccessLesson(learner, course, moduleIndex, lessonIndex) {
    if (monthOpen(learner, moduleIndex + 1)) return true;
    return moduleIndex === 0 && lessonIndex < FREE_LESSONS;
  }

  function canAccessPremium(learner, moduleIndex) {
    if (typeof moduleIndex === "number") return monthOpen(learner, moduleIndex + 1);
    return hasPaidAccess(learner);
  }

  function awardBadgeIfReady(learner, course) {
    if (!course || !learner) return null;
    const badges = Array.isArray(learner.badges) ? learner.badges : [];
    const found = badges.find((item) => item.id === course.id || item.id === learner.niveau);
    if (!found) return null;
    const meta = courseMeta(course.id);
    return meta?.badge || found.name || ("Badge " + course.title);
  }

  function getLearner() {
    return learnerCache;
  }

  function hasCourseBadge(learner) {
    const badges = Array.isArray(learner?.badges) ? learner.badges : [];
    const courseId = resolveCourseId(learner);
    return badges.some((item) => item.id === courseId || item.id === learner.niveau);
  }

  async function downloadCertificate() {
    const base = String(window.GOCODE?.apiBaseUrl || "").replace(/\/$/, "");
    const response = await fetch(base + "/api/lms/certificate", {
      method: "GET",
      headers: { Authorization: "Bearer " + api.getToken() }
    });
    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      throw new Error(body.error || "Certificat indisponible pour le moment.");
    }
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "certificat-reussite-gocode.pdf";
    document.body.append(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  function certificateButton(statusNode) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "btn btn-primary btn-sm";
    button.textContent = "Télécharger le certificat PDF";
    button.addEventListener("click", async () => {
      button.disabled = true;
      try {
        await downloadCertificate();
        if (statusNode) { statusNode.hidden = false; statusNode.textContent = "Certificat téléchargé."; }
      } catch (err) {
        if (statusNode) { statusNode.hidden = false; statusNode.textContent = err.message || "Téléchargement impossible."; }
        else alert(err.message || "Téléchargement impossible.");
      } finally {
        button.disabled = false;
      }
    });
    return button;
  }

  async function hydrateLearner() {
    if (!api.getToken()) {
      learnerCache = null;
      return null;
    }
    try {
      const data = await api.request("/api/lms/me");
      return remember(data.learner);
    } catch (_) {
      api.setToken("");
      learnerCache = null;
      return null;
    }
  }

  async function updateLearner(body) {
    const data = await api.request("/api/lms/progress", { method: "POST", body });
    return remember(data.learner);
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
    return monthOpen(learner, index + 1);
  }

  function moduleHref(moduleId) {
    return "module.html?id=" + encodeURIComponent(moduleId);
  }

  function lessonHref(moduleId, lessonId) {
    return "lecon.html?module=" + encodeURIComponent(moduleId) + "&lecon=" + encodeURIComponent(lessonId);
  }

  function nextAfterLesson(learner, course, module, lessonIndex) {
    const moduleIndex = course.modules.findIndex((item) => item.id === module.id);
    const nextLesson = module.lessons[lessonIndex + 1];
    if (nextLesson && canAccessLesson(learner, course, moduleIndex, lessonIndex + 1)) {
      return { href: lessonHref(module.id, nextLesson.id), label: "Continuer" };
    }
    if (monthOpen(learner, moduleIndex + 1)) {
      const progress = moduleProgress(learner, module.id);
      const nextLab = labsForModule(module.id).find((lab) => !progress.labsDone.includes(lab.id));
      if (nextLab) return { href: "lab.html?lab=" + encodeURIComponent(nextLab.id), label: "Continuer" };
      if (!progress.quizPassed) return { href: "exercice.html?module=" + encodeURIComponent(module.id) + "&type=quiz", label: "Continuer" };
      if (!progress.validationPassed) return { href: "exercice.html?module=" + encodeURIComponent(module.id) + "&type=validation", label: "Continuer" };
    }
    const nextModule = course.modules[moduleIndex + 1];
    if (nextModule && isModuleUnlocked(learner, course, moduleIndex + 1)) {
      return { href: moduleHref(nextModule.id), label: "Continuer" };
    }
    return { href: "index.html", label: "Continuer" };
  }

  function nextAfterValidation(learner, course, module) {
    const moduleIndex = course.modules.findIndex((item) => item.id === module.id);
    const nextModule = course.modules[moduleIndex + 1];
    if (nextModule && isModuleUnlocked(learner, course, moduleIndex + 1)) {
      return { href: moduleHref(nextModule.id), label: "Continuer" };
    }
    return { href: "index.html", label: "Continuer" };
  }

  function navBar(moduleId, next) {
    const primary = next
      ? `<a class="btn btn-primary" id="course-continue" href="${next.href}">${next.label}</a>`
      : "";
    const courses = next && next.href === "index.html"
      ? ""
      : `<a class="btn btn-ghost" href="index.html">Mes cours</a>`;
    return `<div class="hero-actions course-nav">${primary}<a class="btn btn-ghost" href="${moduleHref(moduleId)}">Retour au module</a>${courses}</div>`;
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
    document.getElementById("lms-login")?.addEventListener("submit", async (event) => {
      event.preventDefault();
      const raw = document.getElementById("access-code").value;
      const error = document.getElementById("lms-login-error");
      try {
        const result = await api.request("/api/lms/login", { method: "POST", body: { code: raw } });
        api.setToken(result.token);
        remember(result.learner);
        location.href = "index.html";
      } catch (err) {
        error.hidden = false;
        error.textContent = err.message || "Code invalide. Utilisez votre code d'inscription.";
      }
    });
    return null;
  }

  function renderDashboard() {
    const learner = renderGate();
    if (!learner) return;
    const course = data.niveaux[learner.niveau];
    const list = document.getElementById("module-list");
    if (!course) {
      if (list) list.innerHTML = "<p class='empty panel'>Formation introuvable. Choisissez une formation depuis le catalogue.</p>";
      return;
    }
    const stats = courseStats(learner, course);
    const nameNode = document.getElementById("learner-name");
    const statsNode = document.getElementById("learner-stats");
    const switcher = document.getElementById("course-switcher");
    const badgeBox = document.getElementById("learner-badges");
    if (nameNode) nameNode.textContent = learner.name;
    if (switcher) {
      switcher.replaceChildren();
      Object.values(data.niveaux).filter((item) => !item.aliasOf).forEach((item) => {
        const option = document.createElement("option");
        option.value = item.id;
        option.textContent = item.title;
        if (item.id === (course.aliasOf || learner.niveau)) option.selected = true;
        switcher.append(option);
      });
    }
    if (badgeBox) {
      const badges = Array.isArray(learner.badges) ? learner.badges : [];
      badgeBox.replaceChildren();
      if (!badges.length) {
        const empty = document.createElement("p");
        empty.className = "note";
        empty.textContent = "Le certificat sera téléchargeable seulement quand la formation du niveau choisi sera terminée.";
        badgeBox.append(empty);
      } else {
        badges.forEach((badge) => {
          const pill = document.createElement("span");
          pill.className = "pill ok";
          pill.textContent = badge.name;
          badgeBox.append(pill);
        });
        if (hasCourseBadge(learner)) {
          const certStatus = document.createElement("p");
          certStatus.className = "note";
          certStatus.hidden = true;
          const wrapper = document.createElement("div");
          wrapper.style.marginTop = "10px";
          wrapper.append(certificateButton(certStatus));
          badgeBox.append(wrapper, certStatus);
        } else {
          const locked = document.createElement("p");
          locked.className = "note";
          locked.textContent = "Le certificat du niveau choisi sera téléchargeable quand tous ses modules seront validés.";
          badgeBox.append(locked);
        }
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
    function fillWelcomeVideo() {
      const welcome = document.getElementById("welcome-video");
      const boardHost = document.getElementById("welcome-board");
      const welcomeMascot = document.getElementById("welcome-mascot");
      if (!welcome || !boardHost) return;
      const caps = window.GocodEVoice?.captionsFor?.("welcome")
        || window.GOCODE_VIDEOS?.captions?.()
        || {};
      const title = welcome.querySelector(".eyebrow");
      const body = welcome.querySelector(".lesson-video-head p:not(.eyebrow)");
      if (title) title.textContent = caps.title || caps.welcomeTitle || title.textContent;
      if (body) body.textContent = caps.body || caps.welcomeBody || "Écoute l’explication : la mascotte guide, les schémas avancent avec la voix.";
      if (welcomeMascot && window.GOCODE_VIDEOS?.mascot) welcomeMascot.src = GOCODE_VIDEOS.mascot();
      if (window.GocodEBoard?.mount) {
        GocodEBoard.mount(boardHost, { kind: "welcome" });
      }
      welcome.hidden = false;
    }
    fillWelcomeVideo();
    document.addEventListener("gocode:lang", fillWelcomeVideo);
    document.addEventListener("gocode:voice", fillWelcomeVideo);
    const toolsHost = document.getElementById("learner-tools");
    if (toolsHost && window.GocodEToolsUI) {
      const toolsCourseId = courseMeta(learner.niveau)?.id || learner.niveau;
      window.GocodEToolsUI.render(toolsHost, toolsCourseId, {
        lms: true,
        title: "Les outils du programme.",
        lede: "Cliquez un outil pour l’ouvrir dans l’atelier et l’utiliser tout de suite."
      });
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
        hint.textContent = monthLockReason(learner, index + 1);
        actions.append(hint);
      }
      list.append(card);
    });
    if (!monthOpen(learner, 1)) {
      const banner = document.createElement("aside");
      banner.className = "panel paywall-banner";
      banner.innerHTML = `<strong>Essai gratuit :</strong> 3 leçons du premier module. Ensuite, le paiement du mois 1 ouvre les cours et exercices de ce mois.`;
      list.parentNode?.insertBefore(banner, list);
    } else if (paidMonthCount(learner) < (learner.courseMonths || course.modules.length) && calendarMonth(learner) > paidMonthCount(learner)) {
      const banner = document.createElement("aside");
      banner.className = "panel paywall-banner";
      banner.innerHTML = `<strong>Mois ${paidMonthCount(learner) + 1} :</strong> ${monthLockReason(learner, paidMonthCount(learner) + 1)} Les mois déjà payés restent ouverts.`;
      list.parentNode?.insertBefore(banner, list);
    } else if (paidMonthCount(learner) >= calendarMonth(learner) && calendarMonth(learner) < course.modules.length) {
      const banner = document.createElement("aside");
      banner.className = "panel paywall-banner";
      banner.innerHTML = `<strong>Mois ${calendarMonth(learner)} payé.</strong> Le mois suivant ouvre le ${formatDay(learner.nextMonthOpensOn)}.`;
      list.parentNode?.insertBefore(banner, list);
    }
  }

  function renderModule() {
    const learner = renderGate();
    if (!learner) return;
    const course = data.niveaux[learner.niveau];
    const root = document.getElementById("module-root");
    if (!course) {
      if (root) root.innerHTML = "<p class='empty panel'>Formation introuvable.</p>";
      return;
    }
    const module = course.modules.find((item) => item.id === qsModule());
    if (!module || !root) {
      if (root) root.innerHTML = "<p class='empty panel'>Module introuvable ou identifiant non autorisé.</p>";
      return;
    }
    const index = course.modules.findIndex((item) => item.id === module.id);
    if (!isModuleUnlocked(learner, course, index)) {
      root.innerHTML = paywallHtml(monthLockReason(learner, index + 1), learner);
      bindUnlockForm(root);
      return;
    }
    const progress = moduleProgress(learner, module.id);
    const lessonsDone = new Set(progress.lessonsDone);
    const moduleLabs = labsForModule(module.id);
    const labsDone = new Set(progress.labsDone);
    const paid = monthOpen(learner, index + 1);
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
      <section id="module-tools" class="tools-panel" aria-label="Outils de la formation"></section>
      <h2>Labs &amp; pratique</h2>
      <p class="lede" style="margin-bottom:12px">${paid ? "Tous les labs du module doivent être validés avant le QCM." : "Labs réservés après paiement du mois."}</p>
      <div class="lesson-list" id="lab-list"></div>
      <h2>Entraînement QCM</h2>
      <p class="lede" style="margin-bottom:12px">Score minimum : ${data.passQuiz}%. ${paid ? (labsReady || !moduleLabs.length ? "" : "Terminez d'abord les labs code.") : "Disponible après paiement du mois."}</p>
      <a class="btn btn-ghost ${paid && (labsReady || !moduleLabs.length) ? "" : "is-disabled"}" href="${paid && (labsReady || !moduleLabs.length) ? `exercice.html?module=${module.id}&type=quiz` : "#"}">Lancer le QCM</a>
      <h2 style="margin-top:28px">Validation des compétences</h2>
      <p class="lede" style="margin-bottom:12px">Score minimum : ${data.passValidation}%. Tous les mois validés donnent le badge.</p>
      <a class="btn btn-primary ${paid && progress.quizPassed ? "" : "is-disabled"}" href="${paid && progress.quizPassed ? `exercice.html?module=${module.id}&type=validation` : "#"}">Passer la validation</a>
      ${paid ? "" : paywallHtml("", learner)}
    `;
    if (!paid) bindUnlockForm(root);
    const moduleTools = root.querySelector("#module-tools");
    if (moduleTools && window.GocodEToolsUI) {
      const toolsCourseId = courseMeta(learner.niveau)?.id || learner.niveau;
      window.GocodEToolsUI.render(moduleTools, toolsCourseId, {
        lms: true,
        title: "Outils de ce module",
        lede: "Ouvrez l’outil, pratiquez, revenez à la leçon."
      });
    }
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
    const root = document.getElementById("lesson-root");
    if (!course) {
      if (root) root.innerHTML = "<p class='empty panel'>Formation introuvable.</p>";
      return;
    }
    const module = course.modules.find((item) => item.id === qsModule());
    const lesson = module?.lessons.find((item) => item.id === qsLesson());
    if (!module || !lesson || !root) {
      if (root) root.innerHTML = "<p class='empty panel'>Leçon introuvable.</p>";
      return;
    }
    const moduleIndex = course.modules.findIndex((item) => item.id === module.id);
    const lessonIndex = module.lessons.findIndex((item) => item.id === lesson.id);
    if (!canAccessLesson(learner, course, moduleIndex, lessonIndex)) {
      root.innerHTML = paywallHtml("Cette leçon est au-delà des " + FREE_LESSONS + " leçons gratuites du premier module.", learner);
      bindUnlockForm(root);
      return;
    }
    const caps = window.GocodEVoice?.captionsFor?.("lesson")
      || window.GOCODE_VIDEOS?.captions?.()
      || {};
    const videoBlock = `<figure class="lesson-video panel">
          <div class="lesson-video-head">
            <img src="${window.GOCODE_VIDEOS?.mascot?.() || ""}" alt="" width="56" height="56" loading="lazy">
            <div>
              <p class="eyebrow">${caps.title || caps.lessonTitle || "Prof GocodE"}</p>
              <p>${caps.body || "Écoute l’explication : schémas + voix fluide. Utilise la barre pour avancer ou reculer."}</p>
            </div>
          </div>
          <div id="lesson-board" class="lesson-board-mount"></div>
        </figure>`;
    root.innerHTML = `
      <p class="eyebrow">${module.title}</p>
      <h1>${lesson.title}</h1>
      <p class="lede">${lesson.minutes} minutes de lecture active.</p>
      ${videoBlock}
      <article class="lesson-body panel">${lesson.content}</article>
      <section class="lesson-ask panel" aria-label="Questions sur cette leçon">
        <p class="eyebrow">Aide sur cette leçon</p>
        <h2>Une question ? Posez-la ici</h2>
        <p class="lesson-ask-lede">Ce qui reste flou se note ici — pas dans un carnet à côté. Vous avez une réponse immédiate, et l’école reçoit le fil dans Messages.</p>
        <div id="lesson-ask-thread" class="lesson-ask-thread" aria-live="polite"></div>
        <form id="lesson-ask-form" class="lesson-ask-form">
          <label class="field">
            <span>Votre question sur « ${lesson.title} »</span>
            <textarea name="question" rows="3" required maxlength="2000" placeholder="Ex. Je ne comprends pas pourquoi print affiche None, ou l’étape 2 de l’exercice guidé…"></textarea>
          </label>
          <button class="btn btn-primary" type="submit">Envoyer ma question</button>
          <p id="lesson-ask-status" class="form-status" hidden></p>
        </form>
      </section>
      ${navBar(module.id, nextAfterLesson(learner, course, module, lessonIndex))}
      <p id="lesson-status" class="note" hidden></p>
    `;
    const boardHost = document.getElementById("lesson-board");
    if (boardHost && window.GocodEBoard?.mount) {
      GocodEBoard.mount(boardHost, { kind: "lesson", lesson, course });
    }
    const bodyEl = root.querySelector(".lesson-body");
    if (bodyEl && window.GocodEGlossary?.enhance) {
      GocodEGlossary.enhance(bodyEl);
    }
    patchLessonChecklist(bodyEl);
    bindLessonAsk({
      root,
      lesson,
      module,
      course,
      bodyEl,
      learner
    });
    document.getElementById("course-continue")?.addEventListener("click", async (event) => {
      const status = document.getElementById("lesson-status");
      const link = event.currentTarget;
      event.preventDefault();
      link.setAttribute("aria-disabled", "true");
      try {
        const updated = await updateLearner({ action: "lesson", moduleId: module.id, lessonId: lesson.id });
        const next = nextAfterLesson(updated || getLearner(), course, module, lessonIndex);
        location.href = next.href;
      } catch (err) {
        link.removeAttribute("aria-disabled");
        if (status) {
          status.hidden = false;
          status.textContent = err.message || "Impossible d'enregistrer la leçon.";
        }
      }
    });
  }

  function patchLessonChecklist(bodyEl) {
    if (!bodyEl) return;
    bodyEl.querySelectorAll("li").forEach((li) => {
      if (/reste flou|noté ce qui est clair/i.test(li.textContent || "")) {
        li.textContent = "Si quelque chose reste flou, j’ai posé ma question dans le cadre ci-dessous.";
      }
    });
  }

  function extractLessonTips(bodyEl) {
    if (!bodyEl) return [];
    const headings = Array.from(bodyEl.querySelectorAll("h2"));
    const mistakes = headings.find((h) => /erreurs fréquentes/i.test(h.textContent || ""));
    if (mistakes) {
      let node = mistakes.nextElementSibling;
      while (node && node.tagName !== "UL" && node.tagName !== "OL") node = node.nextElementSibling;
      if (node) {
        return Array.from(node.querySelectorAll("li"))
          .map((li) => (li.textContent || "").trim())
          .filter(Boolean)
          .slice(0, 5);
      }
    }
    const notions = headings.find((h) => /notions/i.test(h.textContent || ""));
    if (notions) {
      let node = notions.nextElementSibling;
      while (node && node.tagName !== "UL" && node.tagName !== "OL") node = node.nextElementSibling;
      if (node) {
        return Array.from(node.querySelectorAll("li"))
          .map((li) => (li.textContent || "").trim())
          .filter(Boolean)
          .slice(0, 3);
      }
    }
    return [];
  }

  function buildInstantReply(lesson, question, tips) {
    const q = String(question || "").toLowerCase();
    const matched = tips.filter((tip) => {
      const words = tip.toLowerCase().split(/[^a-z0-9àâäéèêëïîôùûüç]+/i).filter((w) => w.length > 4);
      return words.some((w) => q.includes(w));
    });
    const picks = (matched.length ? matched : tips).slice(0, 2);
    const lines = [
      "Réponse immédiate — « " + lesson.title + " »",
      "",
      picks.length
        ? picks.map((tip) => "• " + tip).join("\n")
        : "• Reprenez l’exemple du cours, puis l’exercice guidé sans sauter d’étape. Identifiez la première ligne où le résultat ne correspond plus.",
      "",
      "L’école a reçu votre question dans Messages et pourra préciser si besoin."
    ];
    return lines.join("\n");
  }

  function appendAskBubble(thread, who, text, school) {
    const item = document.createElement("article");
    item.className = "lesson-ask-item" + (school ? " is-school" : "");
    const label = document.createElement("strong");
    label.textContent = who;
    const body = document.createElement("p");
    body.textContent = text;
    item.append(label, body);
    thread.append(item);
    thread.scrollTop = thread.scrollHeight;
  }

  function bindLessonAsk({ root, lesson, module, course, bodyEl, learner }) {
    const form = root.querySelector("#lesson-ask-form");
    const thread = root.querySelector("#lesson-ask-thread");
    const status = root.querySelector("#lesson-ask-status");
    if (!form || !thread) return;
    const tips = extractLessonTips(bodyEl);
    const storageKey = "gocode-ask:" + (learner?.code || "anon") + ":" + (course?.id || "") + ":" + module.id + ":" + lesson.id;
    try {
      const saved = JSON.parse(sessionStorage.getItem(storageKey) || "[]");
      saved.forEach((entry) => appendAskBubble(thread, entry.who, entry.text, entry.school));
    } catch (_) {}

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const question = String(form.elements.question.value || "").trim();
      if (!question) return;
      status.hidden = false;
      status.textContent = "Envoi…";
      const reply = buildInstantReply(lesson, question, tips);
      appendAskBubble(thread, "Vous", question, false);
      appendAskBubble(thread, "GocodE", reply, true);
      try {
        const history = JSON.parse(sessionStorage.getItem(storageKey) || "[]");
        history.push({ who: "Vous", text: question, school: false }, { who: "GocodE", text: reply, school: true });
        sessionStorage.setItem(storageKey, JSON.stringify(history.slice(-12)));
      } catch (_) {}
      form.elements.question.value = "";
      try {
        await api.request("/api/lms/messages", {
          method: "POST",
          body: {
            body: question,
            lessonTitle: lesson.title,
            moduleTitle: module.title,
            courseTitle: course?.title || course?.id || "",
            instantReply: reply
          }
        });
        status.textContent = "Réponse affichée ici. Fil aussi visible dans Messages.";
      } catch (err) {
        status.textContent =
          "Réponse affichée ici. (" +
          (err.message || "Enregistrement école indisponible pour ce compte") +
          ")";
      }
    });
  }

  function renderExercise() {
    const learner = renderGate();
    if (!learner) return;
    const course = data.niveaux[learner.niveau];
    const root = document.getElementById("exercise-root");
    if (!course) {
      if (root) root.innerHTML = "<p class='empty panel'>Formation introuvable.</p>";
      return;
    }
    const module = course.modules.find((item) => item.id === qsModule());
    const type = qsType();
    const pack = module?.[type];
    if (!module || !pack || !root) {
      if (root) root.innerHTML = "<p class='empty panel'>Exercice introuvable.</p>";
      return;
    }
    const progress = moduleProgress(learner, module.id);
    const moduleIndex = course.modules.findIndex((item) => item.id === module.id);
    if (!canAccessPremium(learner, moduleIndex)) {
      root.innerHTML = paywallHtml(monthLockReason(learner, moduleIndex + 1), learner);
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
      <div class="hero-actions course-nav">
        <button class="btn btn-primary" type="submit" form="quiz-form">Valider mes réponses</button>
        <a class="btn btn-ghost" href="${moduleHref(module.id)}">Retour au module</a>
        <a class="btn btn-ghost" href="index.html">Mes cours</a>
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
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const answers = pack.questions.map((_, index) => Number(form.elements["q" + index].value));
      let result;
      try {
        const payload = await api.request("/api/lms/quiz", {
          method: "POST",
          body: { moduleId: module.id, type, answers }
        });
        remember(payload.learner);
        result = payload.result;
      } catch (err) {
        const box = document.getElementById("quiz-result");
        box.hidden = false;
        box.className = "quiz-result is-fail";
        box.innerHTML = "<p>" + (err.message || "Correction impossible pour le moment.") + "</p>";
        return;
      }
      const passed = result.passed;
      let badgeMsg = "";
      if (type === "validation" && passed) {
        const refreshed = getLearner();
        const earned = awardBadgeIfReady(refreshed, course);
        if (earned) badgeMsg = " Badge obtenu : " + earned + ". Votre certificat de réussite est disponible au téléchargement.";
      }
      const box = document.getElementById("quiz-result");
      box.hidden = false;
      box.className = "quiz-result " + (passed ? "is-pass" : "is-fail");
      box.innerHTML = `
        <p class="score-big">${result.percent}%</p>
        <p><strong>${result.good}/${result.total}</strong> bonnes réponses · ${passed ? "Objectif atteint" : "Objectif non atteint"}</p>
        <p>${passed ? (type === "validation" ? (nextAfterValidation(getLearner(), course, module).href === "index.html" ? "Module validé." : "Module validé. Le suivant est ouvert.") + badgeMsg : "Vous pouvez passer la validation du module.") : "Relisez les leçons, puis retentez."}</p>
      `;
      const next = !passed
        ? { href: moduleHref(module.id), label: "Retour au module" }
        : type === "quiz"
          ? { href: "exercice.html?module=" + encodeURIComponent(module.id) + "&type=validation", label: "Continuer" }
          : nextAfterValidation(getLearner(), course, module);
      box.insertAdjacentHTML("beforeend", navBar(module.id, next.label === "Retour au module" ? null : next));
      if (type === "validation" && passed && hasCourseBadge(getLearner())) {
        const certStatus = document.createElement("p");
        certStatus.className = "note";
        certStatus.hidden = true;
        const wrapper = document.createElement("div");
        wrapper.style.marginTop = "10px";
        wrapper.append(certificateButton(certStatus));
        box.append(wrapper, certStatus);
      }
      box.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  }

  document.getElementById("course-switcher")?.addEventListener("change", async (event) => {
    const next = window.GocodESecurity?.safeNiveau(event.target.value) || "";
    if (!next || !data.niveaux[next]) return;
    await updateLearner({ niveau: next });
    location.reload();
  });

  document.getElementById("lms-logout")?.addEventListener("click", () => {
    store.setSession(null);
    location.href = "index.html";
  });

  async function boot() {
    await hydrateLearner();
    const page = document.body.dataset.lms;
    if (page === "dashboard") renderDashboard();
    if (page === "module") renderModule();
    if (page === "lesson") renderLesson();
    if (page === "exercise") renderExercise();
  }

  boot();
})();
