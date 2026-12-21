-- Ville et début de formation figés sur le certificat au moment de la délivrance.

ALTER TABLE certificates ADD COLUMN city TEXT;
ALTER TABLE certificates ADD COLUMN started_at TEXT;
