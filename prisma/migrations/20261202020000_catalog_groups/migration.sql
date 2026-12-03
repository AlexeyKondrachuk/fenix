UPDATE "Service" AS service
SET "catalogGroup" = groups.title
FROM (VALUES
    ('doc-service-child-sdvg', 'Особенности развития'),
    ('doc-service-child-ras-podderzhka', 'Особенности развития'),
    ('doc-service-child-zrr-i-zpr', 'Особенности развития'),
    ('doc-service-child-posledstviya-perinatalnogo-porazheniya-tsentralnoy-nervnoy-sistemy', 'Особенности развития'),
    ('doc-service-child-disgrafiya', 'Трудности обучения'),
    ('doc-service-child-disleksiya', 'Трудности обучения'),
    ('doc-service-child-shkolnaya-dezadaptatsiya', 'Трудности обучения'),
    ('doc-service-child-trevozhnost-strakhi', 'Эмоциональные и социальные трудности'),
    ('doc-service-child-detskaya-depressiya', 'Эмоциональные и социальные трудности'),
    ('doc-service-child-posledstviya-bullinga', 'Эмоциональные и социальные трудности'),
    ('doc-service-methods-emdr-desensibilizatsiya-i-pererabotka-dvizheniem-glaz', 'Работа с травмой и внутренними переживаниями'),
    ('doc-service-methods-ifs-vnutrennie-semeynye-sistemy-shvartsa', 'Работа с травмой и внутренними переживаниями'),
    ('doc-service-methods-sstt-short-term-somatic-trauma-therapy', 'Работа с травмой и внутренними переживаниями'),
    ('doc-service-methods-transpersonalnaya-psikhoterapiya', 'Работа с травмой и внутренними переживаниями'),
    ('doc-service-methods-gipnoterapiya-eriksonovskiy-gipnoz', 'Работа с травмой и внутренними переживаниями'),
    ('doc-service-methods-kpt-kognitivno-povedencheskaya-terapiya', 'Когнитивные и эмоциональные подходы'),
    ('doc-service-methods-skhema-terapiya', 'Когнитивные и эмоциональные подходы'),
    ('doc-service-methods-art-terapiya', 'Когнитивные и эмоциональные подходы'),
    ('doc-service-methods-mak-metaforicheskie-assotsiativnye-karty', 'Когнитивные и эмоциональные подходы'),
    ('doc-service-methods-telesno-orientirovannaya-psikhoterapiya-top', 'Телесные и дыхательные практики'),
    ('doc-service-methods-terapiya-somaticheskogo-perezhivaniya-sep-se-pitera-levina', 'Телесные и дыхательные практики'),
    ('doc-service-methods-kholotropnoe-dykhanie', 'Телесные и дыхательные практики'),
    ('doc-service-methods-rebefing', 'Телесные и дыхательные практики'),
    ('doc-service-methods-vayveyshn-vivation', 'Телесные и дыхательные практики'),
    ('doc-service-methods-dykhanie-muzyka-dvizhenie', 'Телесные и дыхательные практики'),
    ('doc-service-methods-sistemnaya-semeynaya-terapiya', 'Семейные и системные подходы'),
    ('doc-service-methods-emotsionalno-fokusirovannaya-terapiya-eft', 'Семейные и системные подходы'),
    ('doc-service-methods-metod-zameshchayushchego-ontogeneza-mzo', 'Нейропсихологическая коррекция'),
    ('doc-service-methods-sensornaya-integratsiya', 'Нейропсихологическая коррекция')
) AS groups(id, title)
WHERE service.id = groups.id
  AND (service."catalogGroup" = '' OR (service.category = 'child' AND service."catalogGroup" = 'Запросы детского психолога'));
