(function () {
  const status = document.getElementById("attest-status");
  const openBtn = document.getElementById("attest-open");
  const dialog = document.getElementById("attest-dialog");
  const params = new URLSearchParams(location.search);
  const raw = String(params.get("c") || params.get("code") || "").trim().toUpperCase();
  const code = /^GOC-[A-Z0-9-]{4,40}$/.test(raw) ? raw : "";

  function setFact(id, value) {
    const node = document.getElementById(id);
    if (node) node.textContent = value || "—";
  }

  function formatDate(value) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value || "—";
    return date.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Libreville" });
  }

  function showDialog() {
    if (dialog && typeof dialog.showModal === "function") dialog.showModal();
  }

  function fail(message) {
    status.textContent = message;
    document.getElementById("attest-dialog-kicker").textContent = "Certificat non reconnu";
    document.getElementById("attest-dialog-title").textContent = "Vérification impossible";
    ["fact-holder", "fact-badge", "fact-course", "fact-level", "fact-duration", "fact-school", "fact-project", "fact-city", "fact-start", "fact-date", "fact-code", "fact-issuer"].forEach((id) => setFact(id, ""));
    setFact("fact-course", message);
    openBtn.hidden = false;
    showDialog();
  }

  openBtn?.addEventListener("click", showDialog);

  if (!code) {
    fail("Ce lien ne contient pas un code de certificat GocodE.");
    return;
  }

  const base = String(window.GOCODE?.apiBaseUrl || "").replace(/\/$/, "");
  fetch(base + "/api/attestations?code=" + encodeURIComponent(code), { headers: { Accept: "application/json" } })
    .then(async (response) => {
      const body = await response.json().catch(() => ({}));
      if (!response.ok || body.valid !== true) {
        fail("Ce certificat n'est pas reconnu par GocodE.");
        return;
      }
      status.textContent = "Certificat reconnu. Les détails officiels sont affichés.";
      document.getElementById("attest-dialog-kicker").textContent = "Certificat reconnu";
      document.getElementById("attest-dialog-title").textContent = body.course || "Détails de la formation";
      setFact("fact-holder", body.holder);
      setFact("fact-badge", body.badge);
      setFact("fact-course", body.course);
      setFact("fact-level", body.level);
      setFact("fact-duration", body.duration);
      setFact("fact-school", body.school);
      setFact("fact-project", body.project);
      setFact("fact-city", body.city);
      setFact("fact-start", formatDate(body.startedAt));
      setFact("fact-date", formatDate(body.issuedAt));
      setFact("fact-code", body.code);
      setFact("fact-issuer", body.issuer || "GocodE");
      openBtn.hidden = false;
      showDialog();
    })
    .catch(() => fail("La vérification est momentanément indisponible."));
})();
