(function () {
  const form = document.getElementById("inscription-form");
  if (!form || !window.GOCODE) return;

  const status = document.getElementById("form-status");
  const success = document.getElementById("form-success");
  const mailto = document.getElementById("mailto-fallback");
  const button = form.querySelector("[type='submit']");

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

  function payload() {
    const raw = Object.fromEntries(new FormData(form).entries());
    const clean = window.GocodESecurity?.cleanText || ((v, max) => String(v || "").trim().slice(0, max || 200));
    const prenom = clean(raw.prenom, 80);
    const nom = clean(raw.nom, 80);
    return {
      _subject: "Nouvelle inscription GocodE — " + prenom + " " + nom,
      _template: "table",
      _captcha: "false",
      _autoresponse: "Bonjour, GocodE a bien reçu votre demande d'inscription. Nous vous répondons très vite avec le numéro WhatsApp pour le règlement. L'accès aux cours s'ouvre après paiement.",
      Prénom: prenom,
      Nom: nom,
      Email: clean(raw.email, 120),
      Téléphone: clean(raw.telephone, 40),
      Formation: clean(raw.niveau, 80),
      Mode: clean(raw.mode || "", 80),
      Formule: clean(raw.formule, 80),
      Ville: clean(raw.ville || "", 80),
      Situation: clean(raw.situation || "", 80),
      Message: clean(raw.message || "", 1000)
    };
  }

  function mailtoLink(data) {
    const lines = Object.entries(data)
      .filter(([key]) => !key.startsWith("_"))
      .map(([key, value]) => key + " : " + value);
    return "mailto:" + GOCODE.email + "?subject=" + encodeURIComponent(data._subject) + "&body=" + encodeURIComponent(lines.join("\n"));
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    status.hidden = true;
    if (form.elements._honey.value) return;
    if (!validate()) return;

    const data = payload();
    button.disabled = true;
    const initial = button.textContent;
    button.textContent = "Envoi en cours…";

    try {
      const response = await fetch("https://formsubmit.co/ajax/" + encodeURIComponent(GOCODE.email), {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(data)
      });
      const body = await response.json().catch(() => ({}));
      const failed = !response.ok || body.success === false || body.success === "false";
      if (failed) {
        const activation = String(body.message || "").toLowerCase().includes("activation");
        throw new Error(activation ? "activation" : (body.message || "envoi refusé"));
      }

      form.hidden = true;
      document.querySelector(".enroll-aside")?.setAttribute("hidden", "");
      success.hidden = false;
      success.focus();
    } catch (error) {
      status.hidden = false;
      status.textContent = error.message === "activation"
        ? "Première utilisation : ouvrez la boîte " + GOCODE.email + " (et les indésirables), cliquez sur le lien Activate Form reçu de FormSubmit, puis renvoyez votre demande."
        : "L'envoi automatique n'a pas abouti. Écrivez à " + GOCODE.email + " avec votre nom, votre téléphone et le niveau choisi, ou utilisez le lien ci-dessous.";
      if (mailto) {
        mailto.hidden = false;
        mailto.href = mailtoLink(data);
      }
      button.disabled = false;
      button.textContent = initial;
    }
  });
})();
