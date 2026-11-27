ALTER TABLE "SiteContacts"
  ALTER COLUMN "adultEmail" SET DEFAULT 'v.volkov@bk.ru',
  ALTER COLUMN "childEmail" SET DEFAULT 'psy63@mail.ru';

UPDATE "SiteContacts" SET "adultEmail" = 'v.volkov@bk.ru'
WHERE "id" = 1 AND TRIM("adultEmail") = '';

UPDATE "SiteContacts" SET "childEmail" = 'psy63@mail.ru'
WHERE "id" = 1 AND TRIM("childEmail") = '';
