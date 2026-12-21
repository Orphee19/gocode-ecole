-- Mois payés par formation. Un ancien accès « formation entière » est ramené au mois 1.

ALTER TABLE learners ADD COLUMN paid_months_json TEXT NOT NULL DEFAULT '{}';

UPDATE learners
SET paid_months_json = '{"' || REPLACE(COALESCE(niveau, 'n1'), '"', '') || '":1}'
WHERE (paid_month = 1 OR access = 'paid')
  AND (paid_months_json IS NULL OR paid_months_json = '' OR paid_months_json = '{}');
