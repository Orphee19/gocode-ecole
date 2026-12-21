-- Calendrier personnel : le mois 1 commence le jour où l'élève paie ce mois.

ALTER TABLE learners ADD COLUMN calendar_starts_json TEXT NOT NULL DEFAULT '{}';
