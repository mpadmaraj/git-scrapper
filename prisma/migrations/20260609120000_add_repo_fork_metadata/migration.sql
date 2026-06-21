-- AlterTable
ALTER TABLE "repositories" ADD COLUMN "isFork" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "repositories" ADD COLUMN "parentFullName" TEXT;
