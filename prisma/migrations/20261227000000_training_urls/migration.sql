BEGIN;

UPDATE "Service"
SET "href" = '/psihologicheskie-treningi' || substring("href" FROM length('/treningi') + 1)
WHERE "href" ~ '^/treningi($|[/?#])';

UPDATE "InternalLink"
SET "target" = '/psihologicheskie-treningi'
WHERE "target" = '/treningi';

INSERT INTO "ServiceAnchor" ("href")
SELECT '/psihologicheskie-treningi' || substring("href" FROM length('/treningi') + 1)
FROM "ServiceAnchor"
WHERE "href" ~ '^/treningi($|[/?#])'
ON CONFLICT ("href") DO NOTHING;

DELETE FROM "ServiceAnchor"
WHERE "href" ~ '^/treningi($|[/?#])';

COMMIT;
