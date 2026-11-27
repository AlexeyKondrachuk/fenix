UPDATE "Service"
SET "category" = 'formats', "position" = 50
WHERE "id" = 'service-adult-group' AND "category" = 'adult' AND "position" = 20;

INSERT INTO "Service" ("id", "title", "category", "kind", "href", "position", "published", "summary")
VALUES
  ('catalog-adult-anxiety', 'Тревога и тревожность', 'adult', 'anchor', '/psyhoterapevt#concerns', 30, true, ''),
  ('catalog-adult-panic', 'Панические атаки', 'adult', 'anchor', '/psyhoterapevt#concerns', 40, true, ''),
  ('catalog-adult-mood', 'Депрессия, апатия, выгорание', 'adult', 'anchor', '/psyhoterapevt#concerns', 50, true, ''),
  ('catalog-adult-stress', 'Стресс и психосоматика', 'adult', 'anchor', '/psyhoterapevt#concerns', 60, true, 'Хронический стресс, психосоматические симптомы и нарушения сна.'),
  ('catalog-adult-relationships', 'Отношения и самооценка', 'adult', 'anchor', '/psyhoterapevt#concerns', 70, true, ''),
  ('catalog-adult-addiction', 'Зависимости и зависимое поведение', 'adult', 'anchor', '/psyhoterapevt#concerns', 80, true, ''),
  ('catalog-child-diagnostics', 'Диагностика (нейропсихологическая)', 'child', 'anchor', '/detskiy-psiholog#child-neuro-title', 30, true, ''),
  ('catalog-child-early', 'Раннее развитие (0–3 года)', 'child', 'page', '/contacts', 40, true, 'Уточните у специалиста, доступна ли консультация для вашего возраста.'),
  ('catalog-child-preschool', 'Дошкольники (3–7 лет)', 'child', 'page', '/uslugi/neuropsychology', 50, true, ''),
  ('catalog-method-therapy', 'Психотерапия', 'methods', 'anchor', '/psyhoterapevt#methods', 10, true, ''),
  ('catalog-method-correction', 'Детская коррекция', 'methods', 'anchor', '/detskiy-psiholog#child-program-title', 20, true, ''),
  ('catalog-method-family', 'Семейный формат', 'methods', 'anchor', '/#parents', 30, true, ''),
  ('catalog-format-online', 'Онлайн-консультация', 'formats', 'page', '/uslugi/individual-therapy', 10, true, 'Индивидуальная консультация психотерапевта онлайн.'),
  ('catalog-format-in-person', 'Очная консультация', 'formats', 'page', '/contacts', 20, true, 'Адрес центра и контакты для записи в Тольятти.'),
  ('catalog-format-diagnostics', 'Диагностика (нейро/психо)', 'formats', 'anchor', '/detskiy-psiholog#child-neuro-title', 30, true, ''),
  ('catalog-format-program', 'Программа коррекции (курс)', 'formats', 'page', '/uslugi/neuropsychology', 40, true, ''),
  ('catalog-format-supervision', 'Супервизия для специалистов', 'formats', 'page', '/contacts', 60, true, 'Уточните в центре, доступна ли супервизия.')
ON CONFLICT ("id") DO NOTHING;
