BEGIN;
CREATE TABLE "ServiceCategory" (
  slug TEXT PRIMARY KEY,
  title TEXT NOT NULL UNIQUE,
  section TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  published BOOLEAN NOT NULL DEFAULT false,
  position INTEGER NOT NULL
);
INSERT INTO "ServiceCategory" (slug, title, section, position) VALUES
  ('anxiety', 'Тревожные расстройства', 'adult', 1),
  ('trauma', 'Психическая травма', 'adult', 2),
  ('dissociation', 'Диссоциативные расстройства', 'adult', 3),
  ('body', 'Телесные симптомы', 'adult', 4),
  ('depression', 'Депрессивные состояния', 'adult', 5),
  ('stress', 'Стресс и эмоциональное выгорание', 'adult', 6),
  ('psychosomatics', 'Психосоматические расстройства', 'adult', 7),
  ('sleep', 'Нарушения сна', 'adult', 8),
  ('life', 'Возрастные и ситуативные состояния', 'adult', 9),
  ('eating', 'Расстройства пищевого поведения', 'adult', 10),
  ('personality', 'Расстройства личности и эмоциональной регуляции', 'adult', 11),
  ('addiction', 'Зависимости и аддиктивное поведение', 'adult', 12),
  ('child', 'Детский психолог и нейропсихолог', 'child', 13),
  ('methods', 'Методы и подходы', 'methods', 14),
  ('formats', 'Форматы работы', 'formats', 15);

WITH ordered AS (
  SELECT id, row_number() OVER (PARTITION BY category, "catalogGroup" ORDER BY position, title, id) AS rank
  FROM "Service"
)
UPDATE "Service" s SET position = ordered.rank FROM ordered WHERE s.id = ordered.id;
COMMIT;
