/**
 * Copie les réponses des étudiants depuis Gmail vers la boîte de l'espace école.
 * À coller dans https://script.google.com, connecté avec gocode21@gmail.com.
 * Le secret se met dans Propriétés du script, jamais dans le site public.
 */

const GOCODE_INBOUND_URL = "https://gocode-api.orpheengouessi0810.workers.dev/api/mail/inbound";
const GOCODE_LABEL = "GocodE-synced";
const GOCODE_SCHOOL = "gocode21@gmail.com";

function syncGocodeInbox() {
  const secret = PropertiesService.getScriptProperties().getProperty("INBOUND_SECRET");
  if (!secret) throw new Error("INBOUND_SECRET manquant dans les propriétés du script.");

  let label = GmailApp.getUserLabelByName(GOCODE_LABEL);
  if (!label) label = GmailApp.createLabel(GOCODE_LABEL);

  const threads = GmailApp.search("in:inbox newer_than:14d -label:" + GOCODE_LABEL, 0, 30);
  threads.forEach(function (thread) {
    const messages = thread.getMessages();
    const items = [];
    messages.forEach(function (message) {
      const from = parseMailbox(message.getFrom());
      if (!from.Address || from.Address === GOCODE_SCHOOL) return;
      items.push({
        From: from,
        To: [{ Address: GOCODE_SCHOOL, Name: "GocodE" }],
        Subject: message.getSubject(),
        RawTextBody: message.getPlainBody(),
        MessageId: message.getId()
      });
    });

    if (items.length) {
      const response = UrlFetchApp.fetch(GOCODE_INBOUND_URL, {
        method: "post",
        contentType: "application/json",
        headers: { "x-gocode-inbound": secret },
        payload: JSON.stringify({ items: items }),
        muteHttpExceptions: true
      });
      if (response.getResponseCode() !== 200) {
        throw new Error("Réception refusée : " + response.getResponseCode());
      }
    }
    thread.addLabel(label);
  });
}

function installGocodeInboxTrigger() {
  ScriptApp.getProjectTriggers().forEach(function (trigger) {
    if (trigger.getHandlerFunction() === "syncGocodeInbox") ScriptApp.deleteTrigger(trigger);
  });
  ScriptApp.newTrigger("syncGocodeInbox").timeBased().everyMinutes(5).create();
}

function parseMailbox(value) {
  const raw = String(value || "").trim();
  const match = raw.match(/^(.*)<([^>]+)>$/);
  if (!match) return { Name: "", Address: raw.toLowerCase() };
  return {
    Name: match[1].replace(/"/g, "").trim(),
    Address: match[2].trim().toLowerCase()
  };
}
