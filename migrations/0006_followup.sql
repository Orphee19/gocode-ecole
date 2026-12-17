-- Suivi de progression, alerte paiement, et messages liés à l'apprenant

ALTER TABLE inscriptions ADD COLUMN payment_alert_at TEXT;

ALTER TABLE mail_messages ADD COLUMN learner_code TEXT;

CREATE INDEX IF NOT EXISTS idx_mail_messages_learner ON mail_messages(learner_code);
