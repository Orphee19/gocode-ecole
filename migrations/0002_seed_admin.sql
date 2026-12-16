-- Seed minimal : compte admin
-- Le mot de passe n'est pas stocké ici, seulement son empreinte PBKDF2.

INSERT OR IGNORE INTO users (id, nom, email, role, classe, password_hash, actif)
VALUES (
  'admin-001',
  'Administrateur GocodE',
  'gocode21@gmail.com',
  'admin',
  NULL,
  'pbkdf2$sha256$100000$99b03326f7ecb0cd207d5b39ec393777$067a2e1e829a22a9b5ef160930961ae3df2bd3a73762b6011eefce4126ebb5e1',
  1
);
