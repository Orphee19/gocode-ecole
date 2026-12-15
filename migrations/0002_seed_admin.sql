-- Seed minimal : compte admin de démo
-- Mot de passe à CHANGER en production.
-- Hash SHA-256 de : GocodE-Admin-2026!
-- (même valeur que l’ancien admin statique pour faciliter la transition)

INSERT OR IGNORE INTO users (id, nom, email, role, classe, password_hash, actif)
VALUES (
  'admin-001',
  'Administrateur GocodE',
  'gocode21@gmail.com',
  'admin',
  NULL,
  '35d20725b884f586d5b0bd1b8247fe18475f8c7c36f93b13ce3510dcae5bcbc8',
  1
);
