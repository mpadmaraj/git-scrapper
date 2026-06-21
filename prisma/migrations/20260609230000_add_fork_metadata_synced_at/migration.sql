-- AlterTable
ALTER TABLE "repositories" ADD COLUMN "forkMetadataSyncedAt" DATETIME;

-- CreateIndex
CREATE INDEX "repositories_forkMetadataSyncedAt_idx" ON "repositories"("forkMetadataSyncedAt");
