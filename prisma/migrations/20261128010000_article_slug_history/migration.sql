CREATE TABLE "ArticleSlugHistory" (
  "slug" TEXT NOT NULL,
  "articleId" TEXT NOT NULL,
  CONSTRAINT "ArticleSlugHistory_pkey" PRIMARY KEY ("slug"),
  CONSTRAINT "ArticleSlugHistory_articleId_fkey" FOREIGN KEY ("articleId") REFERENCES "Article"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX "ArticleSlugHistory_articleId_idx" ON "ArticleSlugHistory"("articleId");
