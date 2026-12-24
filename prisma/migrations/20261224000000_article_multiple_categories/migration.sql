BEGIN;
CREATE TABLE "_ArticleToArticleCategory" (
  "A" TEXT NOT NULL REFERENCES "Article"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "B" TEXT NOT NULL REFERENCES "ArticleCategory"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "_ArticleToArticleCategory_AB_pkey" PRIMARY KEY ("A", "B")
);
CREATE INDEX "_ArticleToArticleCategory_B_index" ON "_ArticleToArticleCategory"("B");
LOCK TABLE "Article" IN ACCESS EXCLUSIVE MODE;
INSERT INTO "_ArticleToArticleCategory" ("A", "B")
SELECT "id", "categoryId" FROM "Article" WHERE "categoryId" IS NOT NULL;
ALTER TABLE "Article" DROP COLUMN "categoryId";
COMMIT;
