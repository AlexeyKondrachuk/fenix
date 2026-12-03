ALTER TABLE "Service" ADD COLUMN "showInMenu" BOOLEAN NOT NULL DEFAULT true;

UPDATE "Service"
SET "showInMenu" = false
WHERE "id" IN ('service-adult-individual', 'service-child-consultation', 'service-child-neuropsychology');

CREATE TABLE "ServiceMenuSection" (
    "category" TEXT NOT NULL,
    "subgroup" TEXT NOT NULL,
    "showInMenu" BOOLEAN NOT NULL DEFAULT true,
    CONSTRAINT "ServiceMenuSection_pkey" PRIMARY KEY ("category", "subgroup")
);
