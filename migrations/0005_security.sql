-- Limite de tentatives de connexion (admin et codes d'accès)
CREATE TABLE IF NOT EXISTS auth_limits (
  key TEXT PRIMARY KEY,
  failures INTEGER NOT NULL DEFAULT 0,
  window_start TEXT NOT NULL,
  locked_until TEXT
);

-- Rotation du mot de passe admin. L'ancien mot de passe public ne doit plus fonctionner.
UPDATE users
SET password_hash = 'pbkdf2$sha256$100000$99b03326f7ecb0cd207d5b39ec393777$067a2e1e829a22a9b5ef160930961ae3df2bd3a73762b6011eefce4126ebb5e1',
    updated_at = datetime('now')
WHERE id = 'admin-001';
