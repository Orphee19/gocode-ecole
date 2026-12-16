-- Inscriptions école + progression LMS (remplace localStorage métier)

CREATE TABLE IF NOT EXISTS inscriptions (
  id TEXT PRIMARY KEY,
  prenom TEXT NOT NULL,
  nom TEXT NOT NULL,
  email TEXT,
  telephone TEXT,
  ville TEXT,
  niveau TEXT,
  mode TEXT,
  formule TEXT,
  situation TEXT,
  message TEXT,
  statut TEXT NOT NULL DEFAULT 'nouveau',
  access_code TEXT UNIQUE,
  notes TEXT,
  paid_month INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_inscriptions_statut ON inscriptions(statut);
CREATE INDEX IF NOT EXISTS idx_inscriptions_email ON inscriptions(email);

CREATE TABLE IF NOT EXISTS learners (
  code TEXT PRIMARY KEY,
  inscription_id TEXT,
  name TEXT NOT NULL,
  niveau TEXT NOT NULL DEFAULT 'n1',
  paid_month INTEGER NOT NULL DEFAULT 0,
  access TEXT NOT NULL DEFAULT 'free',
  badges_json TEXT NOT NULL DEFAULT '[]',
  progress_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT,
  FOREIGN KEY (inscription_id) REFERENCES inscriptions(id)
);

CREATE INDEX IF NOT EXISTS idx_learners_inscription ON learners(inscription_id);

INSERT OR IGNORE INTO learners (code, name, niveau, paid_month, access, badges_json, progress_json)
VALUES ('DEMO-GOCODE', 'Apprenant démo', 'n1', 0, 'free', '[]', '{}');
