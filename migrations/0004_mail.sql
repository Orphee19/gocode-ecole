-- Journal des e-mails envoyés et reçus par l'école

CREATE TABLE IF NOT EXISTS mail_messages (
  id TEXT PRIMARY KEY,
  direction TEXT NOT NULL,
  from_email TEXT,
  from_name TEXT,
  to_email TEXT,
  subject TEXT,
  body TEXT,
  message_id TEXT,
  inscription_id TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_mail_messages_created ON mail_messages(created_at);
CREATE INDEX IF NOT EXISTS idx_mail_messages_inscription ON mail_messages(inscription_id);
CREATE UNIQUE INDEX IF NOT EXISTS idx_mail_messages_message_id ON mail_messages(message_id);
