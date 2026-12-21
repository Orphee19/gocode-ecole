-- Registre public des attestations. Le QR ne contient que le code, pas les données de l'élève.

CREATE TABLE IF NOT EXISTS certificates (
  code TEXT PRIMARY KEY,
  learner_code TEXT NOT NULL,
  niveau TEXT NOT NULL,
  holder_name TEXT NOT NULL,
  issued_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_certificates_learner ON certificates(learner_code);
