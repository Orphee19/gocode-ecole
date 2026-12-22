(function () {
  const api = window.GocodEApi;
  const thread = document.getElementById("message-thread");
  const status = document.getElementById("messages-status");
  const form = document.getElementById("message-form");
  const sendStatus = document.getElementById("message-send-status");

  function showStatus(text) {
    if (status) status.textContent = text;
  }

  function render(messages) {
    thread.replaceChildren();
    if (!messages.length) {
      const empty = document.createElement("p");
      empty.className = "note";
      empty.textContent = "Aucun message pour l’instant. Écrivez à l’école ci-dessous.";
      thread.append(empty);
      return;
    }
    messages.forEach((message) => {
      const item = document.createElement("article");
      item.className = "message-item" + (message.direction === "out" ? " is-school" : " is-learner");
      const who = document.createElement("strong");
      who.textContent = message.direction === "out" ? "GocodE" : "Vous";
      const subject = document.createElement("p");
      subject.className = "message-subject";
      subject.textContent = message.subject || "";
      const body = document.createElement("p");
      body.textContent = message.body || "";
      const meta = document.createElement("span");
      meta.textContent = message.created_at || "";
      item.append(who);
      if (message.subject) item.append(subject);
      item.append(body, meta);
      thread.append(item);
    });
  }

  async function load() {
    const data = await api.request("/api/lms/messages");
    render(data.messages || []);
    if (!data.canWrite) {
      form.hidden = true;
      showStatus("Ce compte de démonstration ne peut pas écrire à l’école.");
      return;
    }
    showStatus((data.messages || []).length ? "Conversation avec l’école. Les réponses apparaissent dans ce fil." : "Vous pouvez écrire à l’école.");
  }

  document.getElementById("lms-logout")?.addEventListener("click", () => {
    api.setToken("");
    location.href = "index.html";
  });

  form?.addEventListener("submit", async (event) => {
    event.preventDefault();
    sendStatus.hidden = false;
    try {
      await api.request("/api/lms/messages", {
        method: "POST",
        body: { body: form.elements.body.value }
      });
      form.elements.body.value = "";
      sendStatus.textContent = "Message envoyé à l’école.";
      await load();
    } catch (err) {
      sendStatus.textContent = err.message || "Envoi impossible.";
    }
  });

  document.getElementById("messages-refresh")?.addEventListener("click", () => {
    load().catch((err) => showStatus(err.message || "Messages indisponibles pour le moment."));
  });

  if (!api?.getToken()) {
    location.href = "index.html";
    return;
  }

  load().catch((err) => {
    if (err.status === 401) {
      api.setToken("");
      location.href = "index.html";
      return;
    }
    showStatus(err.message || "Messages indisponibles pour le moment.");
  });
})();
