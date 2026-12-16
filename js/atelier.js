(function () {
  const api = window.GocodEApi;
  const codeBox = document.getElementById("atelier-code");
  const processBox = document.getElementById("atelier-process");
  const editor = document.getElementById("code-editor");
  const preview = document.getElementById("preview");
  const status = document.getElementById("atelier-status");
  let learner = null;
  let mode = "code";

  function renderPreview() {
    const source = editor.value;
    preview.srcdoc = source.includes("<html") ? source : "<!DOCTYPE html><html><body>" + source + "</body></html>";
  }

  function renderProcess(running, alarm) {
    document.getElementById("proc-state").textContent = alarm
      ? "État : défaut — réarmez après l'arrêt"
      : running ? "État : marche — le moteur tourne, le voyant est allumé" : "État : arrêt";
    const box = document.getElementById("proc-io");
    box.innerHTML = `
      <article class="stat"><b>${running ? "1" : "0"}</b><span>Capteur marche</span></article>
      <article class="stat"><b>${running && !alarm ? "ON" : "OFF"}</b><span>Moteur</span></article>
      <article class="stat"><b>${running && !alarm ? "VERT" : "ROUGE"}</b><span>Voyant</span></article>
    `;
  }

  let running = false;
  let alarm = false;
  document.getElementById("proc-start")?.addEventListener("click", () => { if (!alarm) running = true; renderProcess(running, alarm); });
  document.getElementById("proc-stop")?.addEventListener("click", () => { running = false; renderProcess(running, alarm); });
  document.getElementById("proc-reset")?.addEventListener("click", () => { alarm = false; running = false; renderProcess(running, alarm); });

  editor?.addEventListener("input", renderPreview);

  document.getElementById("atelier-save")?.addEventListener("click", async () => {
    if (!learner) return;
    const course = learner.niveau || "";
    const moduleId = (course.replace(/[^a-z0-9]/g, "") || "atelier") + "m1";
    try {
      await api.request("/api/lms/progress", {
        method: "POST",
        body: { action: "practice", moduleId, labId: "atelier", score: 100, passed: true }
      });
      status.textContent = "Pratique enregistrée dans votre suivi.";
    } catch (error) {
      status.textContent = error.message || "Enregistrement impossible.";
    }
  });

  async function boot() {
    if (!api?.getToken()) {
      location.href = "index.html";
      return;
    }
    try {
      const data = await api.request("/api/lms/me");
      learner = data.learner;
    } catch (_) {
      location.href = "index.html";
      return;
    }
    const niveau = learner.niveau || "";
    if (niveau.startsWith("auto")) {
      mode = "process";
      processBox.hidden = false;
      document.getElementById("atelier-help").textContent = "Pilotez la machine simulée : marche, arrêt, voyant et moteur réagissent tout de suite.";
      renderProcess(false, false);
    } else {
      codeBox.hidden = false;
      editor.value = niveau.startsWith("js")
        ? "<h1>GocodE</h1>\n<p id='out'>Cliquez</p>\n<button onclick=\"document.getElementById('out').textContent='JavaScript actif'\">Tester</button>"
        : "<h1>Ma page GocodE</h1>\n<p>Modifiez ce texte : l'aperçu change tout de suite.</p>";
      renderPreview();
    }
  }

  boot();
})();
