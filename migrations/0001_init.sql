-- Migration initiale GocodE (Cloudflare D1 / SQLite)
-- Tables : users, evaluations, questions, resultats + index

PRAGMA foreign_keys = ON;

-- Utilisateurs (admin / prof / élève)
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  nom TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  role TEXT NOT NULL CHECK (role IN ('admin', 'prof', 'eleve')),
  classe TEXT,
  password_hash TEXT NOT NULL,
  actif INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_users_classe ON users(classe);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- Évaluations (QCM / devoirs chronométrés)
CREATE TABLE IF NOT EXISTS evaluations (
  id TEXT PRIMARY KEY,
  titre TEXT NOT NULL,
  classe TEXT NOT NULL,
  date_eval TEXT,
  duree_minutes INTEGER NOT NULL DEFAULT 30,
  cree_par TEXT,
  publie INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (cree_par) REFERENCES users(id)
);

CREATE INDEX IF NOT EXISTS idx_evaluations_classe ON evaluations(classe);
CREATE INDEX IF NOT EXISTS idx_evaluations_publie ON evaluations(publie);

-- Questions (bonne_reponse JAMAIS renvoyée au frontend élève avant soumission)
CREATE TABLE IF NOT EXISTS questions (
  id TEXT PRIMARY KEY,
  evaluation_id TEXT NOT NULL,
  enonce TEXT NOT NULL,
  choix_json TEXT NOT NULL,
  bonne_reponse INTEGER NOT NULL,
  points REAL NOT NULL DEFAULT 1,
  ordre INTEGER NOT NULL DEFAULT 0,
  FOREIGN KEY (evaluation_id) REFERENCES evaluations(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_questions_evaluation ON questions(evaluation_id);

-- Résultats (une tentative par élève / évaluation — ajustable plus tard)
CREATE TABLE IF NOT EXISTS resultats (
  id TEXT PRIMARY KEY,
  eleve_id TEXT NOT NULL,
  evaluation_id TEXT NOT NULL,
  note REAL NOT NULL,
  note_max REAL NOT NULL,
  reponses_json TEXT NOT NULL,
  date_soumission TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (eleve_id) REFERENCES users(id),
  FOREIGN KEY (evaluation_id) REFERENCES evaluations(id) ON DELETE CASCADE,
  UNIQUE (eleve_id, evaluation_id)
);

CREATE INDEX IF NOT EXISTS idx_resultats_eleve ON resultats(eleve_id);
CREATE INDEX IF NOT EXISTS idx_resultats_evaluation ON resultats(evaluation_id);
CREATE INDEX IF NOT EXISTS idx_resultats_eleve_eval ON resultats(eleve_id, evaluation_id);

-- Fichiers R2 (métadonnées ; le binaire est dans R2)
CREATE TABLE IF NOT EXISTS fichiers (
  id TEXT PRIMARY KEY,
  r2_key TEXT NOT NULL UNIQUE,
  nom_fichier TEXT NOT NULL,
  content_type TEXT,
  taille INTEGER,
  uploader_id TEXT NOT NULL,
  classe TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (uploader_id) REFERENCES users(id)
);

CREATE INDEX IF NOT EXISTS idx_fichiers_uploader ON fichiers(uploader_id);
CREATE INDEX IF NOT EXISTS idx_fichiers_classe ON fichiers(classe);
