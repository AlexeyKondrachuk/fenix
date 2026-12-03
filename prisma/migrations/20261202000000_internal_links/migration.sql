CREATE TABLE "InternalLink" (
    "id" TEXT NOT NULL,
    "source" TEXT NOT NULL,
    "block" TEXT NOT NULL,
    "start" INTEGER NOT NULL,
    "phrase" TEXT NOT NULL,
    "target" TEXT NOT NULL,
    CONSTRAINT "InternalLink_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "InternalLink_source_block_start_key" ON "InternalLink"("source", "block", "start");
