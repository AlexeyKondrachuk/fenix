ALTER TABLE "Service" ADD COLUMN "seoTitle" TEXT NOT NULL DEFAULT '',
ADD COLUMN "seoDescription" TEXT NOT NULL DEFAULT '';

CREATE TABLE "ServiceSlugHistory" (
    "slug" TEXT NOT NULL,
    "serviceId" TEXT NOT NULL,
    CONSTRAINT "ServiceSlugHistory_pkey" PRIMARY KEY ("slug"),
    CONSTRAINT "ServiceSlugHistory_serviceId_fkey" FOREIGN KEY ("serviceId")
        REFERENCES "Service"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX "ServiceSlugHistory_serviceId_idx" ON "ServiceSlugHistory"("serviceId");
