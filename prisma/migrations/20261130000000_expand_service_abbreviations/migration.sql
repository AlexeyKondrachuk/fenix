WITH expansions (id, introduction) AS (
  VALUES
    ('doc-service-child-sdvg', 'СДВГ — синдром дефицита внимания и гиперактивности.'),
    ('doc-service-child-ras-podderzhka', 'РАС — расстройства аутистического спектра.'),
    ('doc-service-child-zrr-i-zpr', 'ЗРР — задержка речевого развития. ЗПР — задержка психического развития.'),
    ('doc-service-adult-psikhologicheskaya-travma-ptsr', 'ПТСР — посттравматическое стрессовое расстройство.'),
    ('doc-service-adult-detskaya-travma-i-ee-posledstviya-kptsr', 'кПТСР — комплексное посттравматическое стрессовое расстройство.')
)
UPDATE "Service" AS service
SET "content" = CASE
  WHEN btrim(coalesce(service."content", ''), E' \r\n\t') = '' THEN expansions.introduction
  ELSE expansions.introduction || E'\n\n' || service."content"
END
FROM expansions
WHERE service.id = expansions.id
  AND service.kind = 'draft'
  AND strpos(lower(coalesce(service."content", '')), lower(expansions.introduction)) = 0;
