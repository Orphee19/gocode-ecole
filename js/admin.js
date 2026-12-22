(function () {
  if (!window.GOCODE) return;

  const api = window.GocodEApi;
  let studentsCache = [];

  const STATUSES = [
    { id: "nouveau", label: "Nouveau" },
    { id: "contacte", label: "Contacté" },
    { id: "whatsapp", label: "WhatsApp envoyé" },
    { id: "paiement", label: "Paiement reçu" },
    { id: "actif", label: "Accès ouvert" },
    { id: "suspendu", label: "Suspendu" }
  ];

  const LEVELS = {
    "bur-1": "Bureautique débutant",
    "bur-2": "Bureautique intermédiaire",
    "bur-3": "Bureautique expert",
    "auto-1": "Automatisme débutant",
    "auto-2": "Automatisme intermédiaire",
    "auto-3": "Industrie expert",
    ux: "UX / UI Design",
    "html-1": "HTML & CSS débutant",
    "html-2": "HTML & CSS intermédiaire",
    "html-3": "HTML & CSS expert",
    "js-1": "JavaScript débutant",
    "js-2": "JavaScript intermédiaire",
    "js-3": "JavaScript expert",
    "dj-1": "Django débutant",
    "dj-2": "Django intermédiaire",
    "dj-3": "Django expert",
    "py-1": "Python débutant",
    "py-2": "Python intermédiaire",
    "py-3": "Python niveau 3",
    "data-1": "Données débutant",
    "data-2": "Données intermédiaire",
    "data-3": "Big Data expert",
    "algo-1": "Bases de la programmation",
    "algo-2": "Algorithmique intermédiaire",
    "algo-3": "Algorithmique expert"
  };

  const PLANS = {
    comptant: "Comptant",
    deux: "2 versements",
    mensuel: "Mensuel",
    conseil: "À conseiller"
  };

  const gate = document.getElementById("gate");
  const app = document.getElementById("app");
  const dialog = document.getElementById("student-dialog");
  const studentForm = document.getElementById("student-form");

  const load = () => studentsCache;
  const save = (list) => { studentsCache = list; };

  async function refreshStudents() {
    const data = await api.request("/api/admin/inscriptions");
    studentsCache = Array.isArray(data.students) ? data.students : [];
  }

  const fcfa = (value) => new Intl.NumberFormat("fr-FR").format(value) + " FCFA";

  function expected(level, plan) {
    if (!level || !plan || plan === "conseil") return null;
    const fee = GOCODE.prices.inscription;
    const pack = GOCODE.prices[level];
    if (!pack || pack[plan] == null) return null;
    return fee + Number(pack[plan]);
  }

  function labelOf(list, id) {
    return list.find((item) => item.id === id)?.label || id || "—";
  }

  function whatsappAccessMessage(student) {
    const name = (student.prenom || "").trim() || "Bonjour";
    const course = LEVELS[student.niveau] || "votre formation";
    const code = student.accessCode ? "Votre code d'accès : " + student.accessCode + ". " : "";
    const month = (Number(student.paidMonths) || 0) + 1;
    return "Bonjour " + name + ", votre paiement GocodE du mois " + month + " pour « " + course + " » est bien reçu. "
      + "Les cours et exercices du mois " + month + " sont ouverts. Les mois déjà payés restent accessibles. "
      + code
      + "Connectez-vous sur " + location.origin + "/cours/ avec votre code. Bon apprentissage !";
  }

  function whatsappPaymentMessage(student) {
    const name = (student.prenom || "").trim() || "Bonjour";
    const course = LEVELS[student.niveau] || "votre formation";
    const wa = (window.GOCODE?.whatsappDisplay || "").trim();
    const month = (Number(student.paidMonths) || 0) + 1;
    const unlock = student.unlockCode
      ? "Après paiement, entrez ce code personnel pour ouvrir le mois " + month + " de « " + course + " » : " + student.unlockCode + ". "
      : "Après paiement, l'école ouvrira le mois " + month + " de « " + course + " ». ";
    return "Bonjour " + name + ", le mois " + month + " de « " + course + " » est à régler. "
      + "Ce WhatsApp sert aux paiements FCFA et au suivi des cours. "
      + (wa ? "Numéro école : " + wa + ". " : "")
      + "Le paiement ouvre les cours et exercices de ce mois. "
      + unlock
      + unlock
      + "Connexion : " + location.origin + "/cours/";
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (_) {
      return false;
    }
  }

  async function openPaidAccess(student) {
    try {
      await api.request("/api/admin/inscriptions/" + encodeURIComponent(student.id), {
        method: "PATCH",
        body: { ...student, statut: "actif", recordPayment: true }
      });
      const message = whatsappAccessMessage(student);
      const copied = await copyText(message);
      await refreshStudents();
      render();
      alert(copied
        ? "Mois ouvert. Le message WhatsApp est copié : collez-le dans la conversation avec l'apprenant."
        : "Mois ouvert. Copiez ce message WhatsApp :\n\n" + message);
    } catch (err) {
      alert(err.message || "Accès non ouvert.");
    }
  }

  async function openApp() {
    gate.hidden = true;
    app.hidden = false;
    const note = document.getElementById("security-note");
    if (note) note.hidden = false;
    fillFilters();
    try {
      await refreshStudents();
    } catch (err) {
      alert(err.message || "Impossible de charger les fiches.");
    }
    render();
  }

  function fillFilters() {
    const filter = document.getElementById("filter-status");
    if (filter.options.length) return;
    const all = document.createElement("option");
    all.value = "";
    all.textContent = "Tous les statuts";
    filter.append(all);
    const relancer = document.createElement("option");
    relancer.value = "relancer";
    relancer.textContent = "Essai terminé · à relancer";
    filter.append(relancer);
    STATUSES.forEach((status) => {
      const option = document.createElement("option");
      option.value = status.id;
      option.textContent = status.label;
      filter.append(option);
    });
    ["niveau", "formule", "statut"].forEach((name) => {
      const select = studentForm.elements[name];
      const source = name === "niveau" ? LEVELS : name === "formule" ? PLANS : null;
      if (source) {
        Object.entries(source).forEach(([value, text]) => {
          const option = document.createElement("option");
          option.value = value;
          option.textContent = text;
          select.append(option);
        });
      }
      if (name === "statut") {
        STATUSES.forEach((status) => {
          const option = document.createElement("option");
          option.value = status.id;
          option.textContent = status.label;
          select.append(option);
        });
      }
    });
  }

  function render() {
    const students = load();
    const query = document.getElementById("search").value.trim().toLowerCase();
    const status = document.getElementById("filter-status").value;
    const visible = students.filter((student) => {
      const blob = [student.prenom, student.nom, student.email, student.telephone].join(" ").toLowerCase();
      const matchesQuery = !query || blob.includes(query);
      const matchesStatus = !status || (status === "relancer" ? student.needsPayment : student.statut === status);
      return matchesQuery && matchesStatus;
    });

    const counts = {
      total: students.length,
      attente: students.filter((s) => ["nouveau", "contacte", "whatsapp"].includes(s.statut)).length,
      payes: students.filter((s) => s.statut === "paiement" || s.statut === "actif").length,
      actifs: students.filter((s) => s.statut === "actif").length,
      aPayer: students.filter((s) => s.needsPayment).length
    };

    const stats = document.getElementById("stats");
    stats.replaceChildren();
    [
      [counts.total, "Fiches"],
      [counts.attente, "En cours de contact"],
      [counts.payes, "Paiement reçu ou accès ouvert"],
      [counts.actifs, "Accès aux cours ouvert"],
      [counts.aPayer, "Essai terminé · à relancer"]
    ].forEach(([value, text]) => {
      const card = document.createElement("article");
      card.className = "stat";
      const number = document.createElement("b");
      number.textContent = String(value);
      const label = document.createElement("span");
      label.textContent = text;
      card.append(number, label);
      stats.append(card);
    });

    const alerts = document.getElementById("payment-alerts");
    const due = students.filter((student) => student.needsPayment);
    alerts.replaceChildren();
    alerts.hidden = !due.length;
    if (due.length) {
      const title = document.createElement("strong");
      title.textContent = due.length === 1
        ? "1 apprenant a terminé les leçons gratuites et doit payer le mois."
        : due.length + " apprenants ont terminé les leçons gratuites et doivent payer le mois.";
      alerts.append(title);
      due.forEach((student) => {
        const line = document.createElement("p");
        line.textContent = (student.prenom || "") + " " + (student.nom || "") + " · " + (student.email || "sans e-mail") + " · " + (student.lastLesson || "3 leçons gratuites");
        alerts.append(line);
      });
      const hint = document.createElement("p");
      hint.textContent = "Relancez par WhatsApp, puis utilisez « Paiement → accès » sur la fiche dès le paiement reçu.";
      const showDue = document.createElement("button");
      showDue.type = "button";
      showDue.className = "btn btn-ghost btn-sm";
      showDue.textContent = "Voir les apprenants à relancer";
      showDue.addEventListener("click", () => {
        document.getElementById("filter-status").value = "relancer";
        render();
      });
      alerts.append(hint, showDue);
    }

    const backup = document.getElementById("backup-note");
    if (!students.length) backup.hidden = true;
    else {
      backup.hidden = false;
      backup.textContent = "Fiches enregistrées dans la base école (Cloudflare D1). Export JSON/CSV toujours disponible.";
    }

    const wrap = document.getElementById("table-wrap");
    wrap.replaceChildren();
    if (!visible.length) {
      const empty = document.createElement("p");
      empty.className = "empty panel";
      empty.textContent = students.length
        ? "Aucun dossier ne correspond à cette recherche."
        : "Aucune fiche pour l'instant. Les demandes arrivent sur " + GOCODE.email + ". Créez une fiche après chaque e-mail reçu.";
      wrap.append(empty);
      return;
    }

    const table = document.createElement("table");
    table.className = "sheet";
    const head = document.createElement("thead");
    const headRow = document.createElement("tr");
    ["Apprenant", "Formation", "Avancement", "Mois", "Statut", "Montant indicatif", ""].forEach((title) => {
      const cell = document.createElement("th");
      cell.textContent = title;
      headRow.append(cell);
    });
    head.append(headRow);
    const body = document.createElement("tbody");

    visible.forEach((student) => {
      const row = document.createElement("tr");
      const who = document.createElement("td");
      const name = document.createElement("strong");
      name.textContent = (student.prenom || "") + " " + (student.nom || "");
      const meta = document.createElement("div");
      meta.textContent = [student.email, student.telephone].filter(Boolean).join(" · ");
      who.append(name, meta);

      const training = document.createElement("td");
      training.textContent = (LEVELS[student.niveau] || "—") + " · " + (PLANS[student.formule] || "—");

      const progress = document.createElement("td");
      const progressMain = document.createElement("strong");
      progressMain.textContent = (student.progressPercent || 0) + " %";
      const progressMeta = document.createElement("div");
      progressMeta.textContent = student.lastLesson
        ? student.lastLesson + " · " + (student.lessonsDone || 0) + "/" + (student.lessonsTotal || 0)
        : "Pas encore commencé";
      progress.append(progressMain, progressMeta);

      const month = document.createElement("td");
      const paidMonths = Number(student.paidMonths) || 0;
      const courseMonths = Number(student.courseMonths) || 0;
      if (paidMonths > 0) {
        month.textContent = "Mois payés " + paidMonths + (courseMonths ? "/" + courseMonths : "")
          + " · calendrier mois " + (student.calendarMonth || "—");
      } else {
        month.textContent = student.needsPayment ? "À payer · mois 1" : "Essai gratuit";
      }
      if (student.unlockCode && student.needsPayment) {
        const unlockMeta = document.createElement("div");
        unlockMeta.textContent = "Code : " + student.unlockCode;
        month.append(unlockMeta);
      }

      const state = document.createElement("td");
      const select = document.createElement("select");
      select.setAttribute("aria-label", "Statut de " + name.textContent);
      STATUSES.forEach((item) => {
        const option = document.createElement("option");
        option.value = item.id;
        option.textContent = item.label;
        option.selected = item.id === student.statut;
        select.append(option);
      });
      select.addEventListener("change", async () => {
        if (select.value === "actif" && student.statut !== "actif") {
          await openPaidAccess(student);
          return;
        }
        try {
          await api.request("/api/admin/inscriptions/" + encodeURIComponent(student.id), {
            method: "PATCH",
            body: { ...student, statut: select.value }
          });
          await refreshStudents();
          render();
        } catch (err) {
          alert(err.message || "Statut non enregistré.");
        }
      });
      state.append(select);

      const money = document.createElement("td");
      const amount = expected(student.niveau, student.formule);
      money.textContent = amount ? fcfa(amount) : "—";

      const actions = document.createElement("td");
      const edit = document.createElement("button");
      edit.type = "button";
      edit.className = "linkish";
      edit.textContent = "Fiche";
      edit.addEventListener("click", () => openDialog(student.id));
      actions.append(edit);
      if (student.needsPayment || !student.paidMonths) {
        const pay = document.createElement("button");
        pay.type = "button";
        pay.className = "linkish";
        pay.textContent = "Paiement → accès";
        pay.addEventListener("click", () => openPaidAccess(student));
        actions.append(" ", pay);
      }
      if (student.needsPayment && student.unlockCode) {
        const copyPay = document.createElement("button");
        copyPay.type = "button";
        copyPay.className = "linkish";
        copyPay.textContent = "WhatsApp paiement";
        copyPay.addEventListener("click", async () => {
          const message = whatsappPaymentMessage(student);
          const copied = await copyText(message);
          alert(copied ? "Message WhatsApp (avec code personnel) copié." : message);
        });
        actions.append(" ", copyPay);
      }

      row.append(who, training, progress, month, state, money, actions);
      body.append(row);
    });

    table.append(head, body);
    const scroller = document.createElement("div");
    scroller.className = "table-scroll panel";
    scroller.style.padding = "0";
    scroller.append(table);
    wrap.append(scroller);
  }

  function openDialog(id) {
    const student = id ? load().find((item) => item.id === id) : null;
    const defaults = { niveau: "n1", formule: "conseil", statut: "nouveau", telephone: "+241 " };
    studentForm.reset();
    studentForm.elements.id.value = student?.id || "";
    ["prenom", "nom", "email", "telephone", "ville", "accessCode", "niveau", "formule", "statut", "notes"].forEach((name) => {
      if (studentForm.elements[name]) {
        studentForm.elements[name].value = student?.[name] || defaults[name] || "";
      }
    });
    document.getElementById("dialog-title").textContent = student ? "Dossier apprenant" : "Nouvelle fiche";
    document.getElementById("delete-student").hidden = !student;
    const hint = document.getElementById("amount-hint");
    const amount = expected(studentForm.elements.niveau.value, studentForm.elements.formule.value);
    hint.textContent = amount ? "Montant indicatif, frais d'inscription inclus : " + fcfa(amount) : "Le montant se calcule quand le niveau et la formule sont choisis.";
    dialog.showModal();
  }

  function updateHint() {
    const hint = document.getElementById("amount-hint");
    const amount = expected(studentForm.elements.niveau.value, studentForm.elements.formule.value);
    hint.textContent = amount ? "Montant indicatif, frais d'inscription inclus : " + fcfa(amount) : "Le montant se calcule quand le niveau et la formule sont choisis.";
  }

  document.getElementById("login-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const input = document.getElementById("password");
    const error = document.getElementById("login-error");
    try {
      const result = await api.request("/api/auth/login", {
        method: "POST",
        body: { email: GOCODE.email, password: input.value }
      });
      api.setToken(result.token);
      error.hidden = true;
      await openApp();
    } catch (_) {
      error.hidden = false;
      error.textContent = "Mot de passe incorrect.";
      input.value = "";
      input.focus();
    }
  });

  document.getElementById("logout").addEventListener("click", () => {
    api.setToken("");
    location.reload();
  });

  document.getElementById("add-student").addEventListener("click", () => openDialog(null));
  document.getElementById("search").addEventListener("input", render);
  document.getElementById("filter-status").addEventListener("change", render);
  studentForm.elements.niveau.addEventListener("change", updateHint);
  studentForm.elements.formule.addEventListener("change", updateHint);

  studentForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const raw = Object.fromEntries(new FormData(studentForm).entries());
    const clean = window.GocodESecurity?.cleanText || ((v) => String(v || "").trim());
    const data = {
      id: raw.id,
      prenom: clean(raw.prenom, 80),
      nom: clean(raw.nom, 80),
      email: clean(raw.email, 120),
      telephone: clean(raw.telephone, 40),
      ville: clean(raw.ville, 80),
      accessCode: (window.GocodESecurity?.safeAccessCode(raw.accessCode) || clean(raw.accessCode, 32).toUpperCase()),
      niveau: raw.niveau,
      formule: raw.formule,
      statut: raw.statut,
      notes: clean(raw.notes, 1000)
    };
    if (!data.prenom || !data.nom) return;
    if (raw.accessCode && !data.accessCode) {
      alert("Code d'accès invalide. Utilisez 6 à 32 caractères : lettres, chiffres, tirets.");
      return;
    }
    try {
      if (data.id) {
        await api.request("/api/admin/inscriptions/" + encodeURIComponent(data.id), { method: "PATCH", body: data });
      } else {
        await api.request("/api/admin/inscriptions", { method: "POST", body: data });
      }
      await refreshStudents();
      dialog.close();
      render();
    } catch (err) {
      alert(err.message || "Enregistrement impossible.");
    }
  });

  document.getElementById("delete-student").addEventListener("click", async () => {
    const id = studentForm.elements.id.value;
    if (!id || !confirm("Supprimer cette fiche ?")) return;
    try {
      await api.request("/api/admin/inscriptions/" + encodeURIComponent(id), { method: "DELETE" });
      await refreshStudents();
      dialog.close();
      render();
    } catch (err) {
      alert(err.message || "Suppression impossible.");
    }
  });

  document.getElementById("close-dialog").addEventListener("click", () => dialog.close());

  function download(filename, content, type) {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
    render();
  }

  document.getElementById("export-json").addEventListener("click", () => {
    const content = JSON.stringify({ version: 1, exportedAt: new Date().toISOString(), students: load() }, null, 2);
    download("gocode-apprenants.json", content, "application/json");
  });

  document.getElementById("export-csv").addEventListener("click", () => {
    const headers = ["prenom", "nom", "email", "telephone", "ville", "niveau", "formule", "statut", "progressPercent", "lastLesson", "paidMonth", "needsPayment", "notes", "createdAt"];
    const lines = [headers.join(";")];
    load().forEach((student) => {
      lines.push(headers.map((key) => {
        const value = String(student[key] ?? "");
        return /[";\n]/.test(value) ? '"' + value.replaceAll('"', '""') + '"' : value;
      }).join(";"));
    });
    download("gocode-apprenants.csv", "\uFEFF" + lines.join("\n"), "text/csv");
  });

  document.getElementById("import-file").addEventListener("change", async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      const incoming = Array.isArray(parsed) ? parsed : parsed.students;
      if (!Array.isArray(incoming)) throw new Error("format");
      for (const item of incoming) {
        if (!item || !item.nom) continue;
        await api.request("/api/admin/inscriptions", { method: "POST", body: item });
      }
      await refreshStudents();
      render();
    } catch {
      alert("Ce fichier n'est pas une sauvegarde GocodE.");
    }
  });

  async function loadMail() {
    const status = document.getElementById("mail-status");
    const list = document.getElementById("mail-list");
    if (!status || !list) return;
    try {
      const info = await api.request("/api/admin/mail-status");
      const messages = (await api.request("/api/admin/mails")).messages || [];
      status.textContent = (info.sendReady ? "Envoi prêt. " : "Envoi pas encore configuré. ")
        + (info.receiveReady
          ? "Réception automatique active. Gmail et l'espace cours restent alignés."
          : "Réception automatique pas encore active. Les réponses Gmail n'arrivent pas encore dans l'espace cours.");
      list.replaceChildren();
      if (!messages.length) {
        const empty = document.createElement("p");
        empty.className = "note";
        empty.textContent = "Aucun e-mail enregistré pour l'instant.";
        list.append(empty);
        return;
      }
      messages.forEach((message) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "mail-item";
        const title = document.createElement("strong");
        title.textContent = (message.direction === "in" ? "Reçu · " : "Envoyé · ") + (message.subject || "(sans objet)");
        const meta = document.createElement("span");
        meta.textContent = [message.from_email, message.to_email, message.created_at].filter(Boolean).join(" · ");
        const excerpt = document.createElement("span");
        excerpt.textContent = String(message.body || "").replace(/\s+/g, " ").slice(0, 140);
        button.append(title, meta, excerpt);
        button.addEventListener("click", () => {
          const form = document.getElementById("mail-reply");
          const preview = document.getElementById("mail-preview");
          form.elements.to.value = message.direction === "in" ? (message.from_email || "") : (message.to_email || "");
          form.elements.subject.value = message.subject && message.subject.indexOf("Re:") === 0 ? message.subject : "Re: " + (message.subject || "Message GocodE");
          form.elements.body.value = "";
          form.elements.inscriptionId.value = message.inscription_id || "";
          if (preview) {
            preview.hidden = false;
            preview.replaceChildren();
            const heading = document.createElement("strong");
            heading.textContent = message.subject || "Message";
            const body = document.createElement("p");
            body.textContent = message.body || "";
            preview.append(heading, body);
          }
          form.elements.body.focus();
        });
        list.append(button);
      });
    } catch (err) {
      status.textContent = err.message || "Boîte mail indisponible tant que l'API n'est pas à jour.";
    }
  }

  document.getElementById("mail-reply")?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const status = document.getElementById("mail-reply-status");
    try {
      const result = await api.request("/api/admin/mails/reply", {
        method: "POST",
        body: {
          to: form.elements.to.value,
          subject: form.elements.subject.value,
          body: form.elements.body.value,
          inscriptionId: form.elements.inscriptionId.value
        }
      });
      status.hidden = false;
      status.textContent = result.emailed === false
        ? "Réponse visible dans l'espace cours. L'e-mail n'a pas pu partir."
        : "Réponse envoyée. L'élève la voit dans Messages de son espace cours.";
      form.elements.body.value = "";
      await loadMail();
    } catch (err) {
      status.hidden = false;
      status.textContent = err.message || "Envoi impossible.";
    }
  });

  const openAppWithMail = openApp;
  openApp = async function () {
    await openAppWithMail();
    await loadMail();
  };

  if (api?.getToken()) {
    api.request("/api/auth/me").then((me) => {
      if (me.role === "admin") openApp();
    }).catch(() => api.setToken(""));
  }
})();
