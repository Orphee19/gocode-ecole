(function () {
  const form = document.getElementById("inscription-form");
  if (!form || !window.GOCODE) return;

  const status = document.getElementById("form-status");
  const success = document.getElementById("form-success");
  const mailto = document.getElementById("mailto-fallback");
  const button = form.querySelector("[type='submit']");
  const SEND_TIMEOUT_MS = 15000;

  const fields = ["prenom", "nom", "email", "telephone", "niveau", "mode", "consent"];
  const phoneInput = form.elements.telephone;

  function slot(name) {
    return form.querySelector('[data-error-for="' + name + '"]');
  }

  function setError(name, message) {
    const input = form.elements[name];
    const target = input?.length ? input[0] : input;
    if (target) target.setAttribute("aria-invalid", message ? "true" : "false");
    const node = slot(name);
    if (node) node.textContent = message || "";
  }

  function digitsOnly(value) {
    return String(value || "").replace(/\D/g, "");
  }

  function formatPhone(value) {
    let raw = String(value || "").replace(/[^\d+]/g, "");
    if (raw.indexOf("+") > 0) raw = raw.replace(/\+/g, "");
    if (raw.startsWith("++")) raw = "+" + raw.slice(2).replace(/\+/g, "");
    const plus = raw.startsWith("+");
    const digits = digitsOnly(raw).slice(0, 15);
    if (!digits) return plus ? "+" : "";
    const chunks = [];
    if (plus) {
      const cc = digits.slice(0, Math.min(3, digits.length));
      const rest = digits.slice(cc.length);
      chunks.push("+" + cc);
      for (let i = 0; i < rest.length; i += 2) chunks.push(rest.slice(i, i + 2));
    } else {
      for (let i = 0; i < digits.length; i += 2) chunks.push(digits.slice(i, i + 2));
    }
    return chunks.join(" ").trim();
  }

  function phoneValid(value) {
    const digits = digitsOnly(value);
    return digits.length >= 8 && digits.length <= 15;
  }

  phoneInput?.addEventListener("input", () => {
    const next = formatPhone(phoneInput.value);
    if (phoneInput.value !== next) {
      const end = next.length;
      phoneInput.value = next;
      phoneInput.setSelectionRange(end, end);
    }
    setError("telephone", "");
  });

  phoneInput?.addEventListener("paste", (event) => {
    event.preventDefault();
    const text = (event.clipboardData || window.clipboardData).getData("text");
    phoneInput.value = formatPhone(text);
    setError("telephone", "");
  });

  function validate() {
    let ok = true;
    let first = null;
    const email = form.elements.email.value.trim();
    const phone = form.elements.telephone.value;

    const checks = {
      prenom: form.elements.prenom.value.trim() ? "" : "Indiquez votre prénom.",
      nom: form.elements.nom.value.trim() ? "" : "Indiquez votre nom.",
      email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? "" : "Indiquez un e-mail valide.",
      telephone: phoneValid(phone) ? "" : "Numéro invalide. Ex. +241 06 00 00 00",
      niveau: form.elements.niveau.value ? "" : "Choisissez une formation.",
      mode: form.elements.mode?.value ? "" : "Choisissez un mode.",
      consent: form.elements.consent.checked ? "" : "Cochez cette case pour envoyer la demande."
    };

    fields.forEach((name) => {
      setError(name, checks[name]);
      if (checks[name] && ok) {
        ok = false;
        first = form.elements[name];
      }
    });

    if (first) {
      const node = first.length ? first[0] : first;
      node.focus();
    }
    return ok;
  }

  fields.forEach((name) => {
    const input = form.elements[name];
    const node = input?.length ? input[0] : input;
    node?.addEventListener("input", () => setError(name, ""));
    node?.addEventListener("change", () => setError(name, ""));
  });

  function cleanField(value, max) {
    const clean = window.GocodESecurity?.cleanText || ((v, limit) => String(v || "").trim().slice(0, limit || 200));
    return clean(value, max);
  }

  function formationLabel(value) {
    const select = form.elements.niveau;
    const option = select && Array.from(select.options).find((item) => item.value === value);
    return option ? option.textContent.trim() : value;
  }

  function readLead() {
    const raw = Object.fromEntries(new FormData(form).entries());
    return {
      prenom: cleanField(raw.prenom, 80),
      nom: cleanField(raw.nom, 80),
      email: cleanField(raw.email, 120),
      telephone: cleanField(raw.telephone, 40),
      niveau: cleanField(formationLabel(raw.niveau), 120),
      mode: cleanField(raw.mode || "", 80),
      formule: cleanField(raw.formule, 80),
      ville: cleanField(raw.ville || "", 80),
      situation: cleanField(raw.situation || "", 80),
      message: cleanField(raw.message || "", 1000)
    };
  }

  function subjectFor(lead) {
    return "Nouvelle inscription GocodE — " + lead.prenom + " " + lead.nom;
  }

  function textBody(lead) {
    return [
      "Prénom : " + lead.prenom,
      "Nom : " + lead.nom,
      "Email : " + lead.email,
      "Téléphone : " + lead.telephone,
      "Formation : " + lead.niveau,
      "Mode : " + lead.mode,
      "Formule : " + lead.formule,
      "Ville : " + lead.ville,
      "Situation : " + lead.situation,
      "Message : " + lead.message
    ].join("\n");
  }

  function htmlBody(lead) {
    const rows = [
      ["Prénom", lead.prenom],
      ["Nom", lead.nom],
      ["Email", lead.email],
      ["Téléphone", lead.telephone],
      ["Formation", lead.niveau],
      ["Mode", lead.mode],
      ["Formule", lead.formule],
      ["Ville", lead.ville],
      ["Situation", lead.situation],
      ["Message", lead.message]
    ]
      .map(([label, value]) => "<tr><td style='padding:6px 10px;border:1px solid #ddd'><strong>" + label + "</strong></td><td style='padding:6px 10px;border:1px solid #ddd'>" + String(value || "").replace(/</g, "&lt;") + "</td></tr>")
      .join("");
    return "<h2>Nouvelle demande d'inscription GocodE</h2><table style='border-collapse:collapse;font-family:sans-serif'>" + rows + "</table>";
  }

  function mailtoLink(lead) {
    return "mailto:" + GOCODE.email + "?subject=" + encodeURIComponent(subjectFor(lead)) + "&body=" + encodeURIComponent(textBody(lead));
  }

  function openFreeCourseAccess(lead) {
    const KEY = "gocode.lms.v1";
    const SESSION = "gocode.lms.session";
    const niveau = (form.elements.niveau && form.elements.niveau.value) || "n1";
    const codeBase = String(lead.email || "eleve")
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "")
      .slice(0, 10);
    const code = ("FREE-" + codeBase).slice(0, 32);
    let db = { learners: {} };
    try { db = JSON.parse(localStorage.getItem(KEY)) || { learners: {} }; } catch (_) {}
    if (!db.learners[code]) {
      db.learners[code] = {
        code: code,
        name: (lead.prenom + " " + lead.nom).trim() || "Apprenant",
        niveau: niveau,
        badges: [],
        progress: {},
        paidMonth: false,
        access: "free",
        createdAt: new Date().toISOString()
      };
    } else {
      db.learners[code].name = (lead.prenom + " " + lead.nom).trim() || db.learners[code].name;
      db.learners[code].niveau = niveau;
      db.learners[code].access = db.learners[code].paidMonth ? "paid" : "free";
    }
    localStorage.setItem(KEY, JSON.stringify(db));
    sessionStorage.setItem(SESSION, JSON.stringify({ code: code }));
    const link = document.getElementById("open-free-cours");
    if (link) link.href = "cours/index.html";
  }

  function showSuccess(lead) {
    if (lead) openFreeCourseAccess(lead);
    form.hidden = true;
    document.querySelector(".enroll-aside")?.setAttribute("hidden", "");
    success.hidden = false;
    success.focus();
  }

  function showFallbacks(lead, message) {
    status.hidden = false;
    status.textContent = message;
    if (mailto) {
      mailto.hidden = false;
      mailto.href = mailtoLink(lead);
    }
  }

  async function fetchWithTimeout(url, options, ms) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), ms);
    try {
      return await fetch(url, { ...options, signal: controller.signal });
    } finally {
      clearTimeout(timer);
    }
  }

  async function sendViaBrevo(lead) {
    const apiKey = String(GOCODE.brevoApiKey || "").trim();
    if (!apiKey) {
      const err = new Error("brevo-missing");
      throw err;
    }

    const senderEmail = String(GOCODE.brevoSender || GOCODE.email).trim();
    const payload = {
      sender: { name: "GocodE Inscription", email: senderEmail },
      to: [{ email: GOCODE.email, name: "GocodE" }],
      replyTo: { email: lead.email, name: lead.prenom + " " + lead.nom },
      subject: subjectFor(lead),
      htmlContent: htmlBody(lead),
      textContent: textBody(lead)
    };

    const response = await fetchWithTimeout(
      "https://api.brevo.com/v3/smtp/email",
      {
        method: "POST",
        headers: {
          accept: "application/json",
          "content-type": "application/json",
          "api-key": apiKey
        },
        body: JSON.stringify(payload)
      },
      SEND_TIMEOUT_MS
    );

    const body = await response.json().catch(() => ({}));
    if (!response.ok) {
      const msg = body.message || body.error || ("HTTP " + response.status);
      const err = new Error(String(msg));
      err.code = response.status;
      throw err;
    }
    return body;
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    status.hidden = true;
    if (mailto) mailto.hidden = true;
    if (form.elements._honey.value) return;
    if (!validate()) return;

    const lead = readLead();
    button.disabled = true;
    const initial = button.textContent;
    button.textContent = "Envoi en cours…";

    try {
      await sendViaBrevo(lead);
      showSuccess(lead);
    } catch (error) {
      const missing = error.message === "brevo-missing";
      const aborted = error.name === "AbortError";
      // L'essai gratuit s'ouvre dès l'inscription validée, même si l'e-mail auto échoue.
      showSuccess(lead);
      if (!missing) {
        status.hidden = false;
        status.textContent = aborted
          ? "Cours ouverts. L'e-mail auto a expiré : préparez aussi un message via le lien ci-dessous."
          : "Cours ouverts. L'e-mail auto a échoué (" + error.message + ") : utilisez le lien ci-dessous si besoin.";
        if (mailto) {
          mailto.hidden = false;
          mailto.href = mailtoLink(lead);
        }
      }
      button.disabled = false;
      button.textContent = initial;
    }
  });
})();
