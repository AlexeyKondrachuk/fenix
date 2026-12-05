ALTER TABLE "Service" ADD COLUMN "showInCatalog" BOOLEAN NOT NULL DEFAULT true;

UPDATE "Service"
SET "showInCatalog" = "showInMenu"
WHERE "id" IN ('service-adult-individual', 'service-child-consultation', 'service-child-neuropsychology');
