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

  function fieldControl(name) {
    const input = form.elements[name];
    if (!input) return null;
    // Un select a aussi une propriété length : ce n'est pas une liste de champs.
    if (typeof RadioNodeList !== "undefined" && input instanceof RadioNodeList) return input[0] || null;
    return input;
  }

  function setError(name, message) {
    const target = fieldControl(name);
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
    if (digits.startsWith("241")) return digits.length >= 11 && digits.length <= 15;
    return digits.length >= 8 && digits.length <= 15;
  }

  function withGabonPrefix(value) {
    const formatted = formatPhone(value);
    const digits = digitsOnly(formatted);
    if (!digits || digits === "2" || digits === "24" || digits === "241") return "+241 ";
    if (!digits.startsWith("241")) return formatPhone("+241" + digits.replace(/^0+/, ""));
    return formatted;
  }

  if (phoneInput && !digitsOnly(phoneInput.value)) phoneInput.value = "+241 ";
  else if (phoneInput) phoneInput.value = withGabonPrefix(phoneInput.value);

  phoneInput?.addEventListener("input", () => {
    const next = withGabonPrefix(phoneInput.value);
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
    phoneInput.value = withGabonPrefix(text);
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
      niveau: !form.elements.niveau.value
        ? "Choisissez une formation."
        : (window.COURSES_DATA && window.COURSES_DATA.isCohortOpen && !window.COURSES_DATA.isCohortOpen(form.elements.niveau.value)
          ? "Cette formation ouvre à une prochaine cohorte."
          : ""),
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
      const node = typeof first.focus === "function" ? first : fieldControl(first.name);
      node?.focus();
    }
    return ok;
  }

  fields.forEach((name) => {
    const node = fieldControl(name);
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

  async function openFreeCourseAccess(lead) {
    const niveau = (form.elements.niveau && form.elements.niveau.value) || "n1";
    const result = await window.GocodEApi.request("/api/inscriptions", {
      method: "POST",
      body: {
        prenom: lead.prenom,
        nom: lead.nom,
        email: lead.email,
        telephone: lead.telephone,
        ville: lead.ville,
        niveau,
        mode: lead.mode,
        formule: lead.formule,
        situation: lead.situation,
        message: lead.message
      }
    });
    const link = document.getElementById("open-free-cours");
    const codeNode = document.getElementById("success-code");
    if (result.existing) {
      const title = success?.querySelector("h2");
      const intro = success?.querySelector("p");
      if (title) title.textContent = "Un accès existe déjà pour cette adresse.";
      if (intro) intro.textContent = "Le code n'est pas affiché ici. Il est renvoyé uniquement à l'e-mail déjà inscrit.";
      if (link) {
        link.href = "cours/index.html";
        link.textContent = "J'ai déjà mon code";
      }
      if (codeNode) {
        codeNode.textContent = result.emailSent
          ? "Cette adresse a déjà un accès. Le code a été renvoyé par e-mail."
          : "Cette adresse a déjà un accès. Écrivez à l'école pour recevoir à nouveau votre code.";
      }
      return result;
    }
    window.GocodEApi.setToken(result.token);
    if (link) {
      link.href = "cours/index.html";
      link.textContent = "Ouvrir ma formation";
    }
    if (codeNode) codeNode.textContent = result.accessCode
      ? "Votre code d'accès : " + result.accessCode
      : "Votre code d'accès vous a été envoyé par e-mail.";
    return result;
  }

  async function showSuccess(lead) {
    if (lead) await openFreeCourseAccess(lead);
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

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    status.hidden = true;
    if (mailto) mailto.hidden = true;
    if (form.elements._honey.value) return;
    if (!validate()) {
      form.dispatchEvent(new CustomEvent("gocode:form-invalid"));
      return;
    }

    const lead = readLead();
    button.disabled = true;
    const initial = button.textContent;
    button.textContent = "Envoi en cours…";

    try {
      const result = await openFreeCourseAccess(lead);
      form.hidden = true;
      document.querySelector(".enroll-aside")?.setAttribute("hidden", "");
      success.hidden = false;
      success.focus();
      form.dispatchEvent(new CustomEvent("gocode:form-success"));
      status.hidden = false;
      status.textContent = result.existing
        ? (result.emailSent
          ? "Un accès existe déjà pour " + lead.email + ". Le code a été renvoyé par e-mail."
          : "Un accès existe déjà pour cette adresse. Contactez l'école pour récupérer le code.")
        : result.emailSent
          ? "Inscription confirmée. Le ticket PDF a été envoyé à " + lead.email + ". Code : " + result.accessCode
          : "Inscription enregistrée. Code : " + result.accessCode + ". L'e-mail partira dès que l'envoi Brevo sera activé.";
    } catch (error) {
      status.hidden = false;
      status.textContent = "Inscription non enregistrée : " + (error.message || "API indisponible") + ". Réessayez ou écrivez-nous.";
      form.dispatchEvent(new CustomEvent("gocode:form-failed"));
      if (mailto) {
        mailto.hidden = false;
        mailto.href = mailtoLink(lead);
      }
      button.disabled = false;
      button.textContent = initial;
    }
  });
})();
