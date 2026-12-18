-- Accès payant par formation + code de déblocage personnel (plus de secret partagé).

ALTER TABLE learners ADD COLUMN paid_tracks_json TEXT NOT NULL DEFAULT '[]';
ALTER TABLE learners ADD COLUMN monthly_unlock_code TEXT;

-- Les anciens « paid_month = 1 » ne débloquent que la formation en cours, pas tout le catalogue.
UPDATE learners
SET paid_tracks_json = '["' || REPLACE(COALESCE(niveau, 'n1'), '"', '') || '"]'
WHERE paid_month = 1
  AND (paid_tracks_json IS NULL OR paid_tracks_json = '' OR paid_tracks_json = '[]');
