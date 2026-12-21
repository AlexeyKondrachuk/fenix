ALTER TABLE "ServiceCategory"
  ADD COLUMN "contentBlocks" JSONB,
  ADD COLUMN "seoTitle" TEXT NOT NULL DEFAULT '',
  ADD COLUMN "seoDescription" TEXT NOT NULL DEFAULT '';
