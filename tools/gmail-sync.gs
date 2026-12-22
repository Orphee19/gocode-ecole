/**
 * Copie Gmail vers l'espace école et l'espace cours.
 * Les messages des élèves arrivent dans la boîte du site.
 * Les réponses envoyées depuis Gmail arrivent dans Messages de l'élève.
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

  const queries = [
    "in:inbox newer_than:14d -label:" + GOCODE_LABEL,
    "in:sent newer_than:14d -label:" + GOCODE_LABEL
  ];
  queries.forEach(function (query) {
    const threads = GmailApp.search(query, 0, 30);
    threads.forEach(function (thread) {
    const messages = thread.getMessages();
    const items = [];
    messages.forEach(function (message) {
      const from = parseMailbox(message.getFrom());
      if (!from.Address) return;
      const recipients = parseMailboxList(message.getTo()).concat(parseMailboxList(message.getCc()));
      if (from.Address === GOCODE_SCHOOL) {
        const student = recipients.some(function (box) { return box.Address && box.Address !== GOCODE_SCHOOL; });
        if (!student) return;
      }
      items.push({
        From: from,
        To: recipients.length ? recipients : [{ Address: GOCODE_SCHOOL, Name: "GocodE" }],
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

function parseMailboxList(value) {
  return String(value || "")
    .split(",")
    .map(function (part) { return parseMailbox(part); })
    .filter(function (box) { return box.Address; });
}
