UPDATE "Service"
SET "pageDetails" = "pageDetails" || jsonb_build_object(
    'contentHeadings', jsonb_build_array(
        'Техника холотропного дыхания',
        'Этапы классической холотерапии',
        'Холотропное дыхание в МЦ Феникс. Отзывы участников',
        'Когда эффективно холотропное дыхание?',
        'Противопоказания к участию в психотерапевтической группе',
        'Наши преимущества',
        'Холотропное дыхание в Самаре и Тольятти'
    )
)
WHERE "id" = 'doc-service-methods-kholotropnoe-dykhanie' AND "kind" = 'draft';
