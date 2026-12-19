BEGIN;
UPDATE "Service" s
SET kind = 'page', published = true, href = v.href, slug = NULL,
    title = v.title, summary = CASE WHEN s.summary = '' THEN v.summary ELSE s.summary END
FROM (VALUES
  ('service-adult-individual', 'Индивидуальная психотерапия', '/psyhoterapevt', 'Индивидуальные встречи со специалистом. Очно в Тольятти и онлайн.'),
  ('service-child-neuropsychology', 'Нейропсихологическая коррекция', '/detskiy-psiholog', 'Индивидуальные занятия для детей 2–7 лет с нарушениями развития.'),
  ('fenix-formats-130', 'Семейное консультирование', '/contacts', 'Консультации по вопросам семейных отношений, воспитания и взаимодействия с ребёнком.')
) AS v(id, title, href, summary)
WHERE s.id = v.id AND s.category = 'formats' AND s.kind = 'empty';

UPDATE "Service" SET published = true,
  summary = CASE WHEN summary = '' THEN 'Работа с личным запросом в группе. Программы и расписание ближайших встреч.' ELSE summary END
WHERE id = 'service-adult-group' AND category = 'formats' AND kind = 'page' AND href = '/treningi';
COMMIT;
