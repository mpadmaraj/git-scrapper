-- CreateTable
CREATE TABLE "repositories" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "githubId" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "stars" INTEGER NOT NULL,
    "forks" INTEGER NOT NULL,
    "primaryLanguage" TEXT,
    "lastCommitAt" DATETIME,
    "sizeKb" INTEGER NOT NULL,
    "repoAgeMonths" INTEGER NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "file_records" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "repositoryId" TEXT NOT NULL,
    "filePath" TEXT NOT NULL,
    "commitCount" INTEGER NOT NULL,
    "fileCreatedAt" DATETIME NOT NULL,
    "lastModifiedAt" DATETIME NOT NULL,
    "maintenanceRatio" REAL NOT NULL,
    "maintenanceCategory" TEXT NOT NULL,
    "sha256Hash" TEXT,
    "minhashSignature" TEXT,
    CONSTRAINT "file_records_repositoryId_fkey" FOREIGN KEY ("repositoryId") REFERENCES "repositories" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "clone_pairs" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "sourceFileId" TEXT NOT NULL,
    "targetFileId" TEXT NOT NULL,
    "cloneTier" TEXT NOT NULL,
    "similarityScore" REAL,
    "detectedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "clone_pairs_sourceFileId_fkey" FOREIGN KEY ("sourceFileId") REFERENCES "file_records" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "clone_pairs_targetFileId_fkey" FOREIGN KEY ("targetFileId") REFERENCES "file_records" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "credential_findings" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "repositoryId" TEXT NOT NULL,
    "filePath" TEXT NOT NULL,
    "secretType" TEXT NOT NULL,
    "lineNumber" INTEGER NOT NULL,
    "detectedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "credential_findings_repositoryId_fkey" FOREIGN KEY ("repositoryId") REFERENCES "repositories" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "permission_scopes" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "repositoryId" TEXT NOT NULL,
    "filePath" TEXT NOT NULL,
    "stratum" TEXT NOT NULL,
    "scopeKey" TEXT NOT NULL,
    "scopeValue" TEXT,
    "detectedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "permission_scopes_repositoryId_fkey" FOREIGN KEY ("repositoryId") REFERENCES "repositories" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "analysis_runs" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "repositoryId" TEXT,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "progressPct" INTEGER NOT NULL DEFAULT 0,
    "errorMessage" TEXT,
    "retryCount" INTEGER NOT NULL DEFAULT 0,
    "startedAt" DATETIME,
    "completedAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "analysis_runs_repositoryId_fkey" FOREIGN KEY ("repositoryId") REFERENCES "repositories" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "repositories_githubId_key" ON "repositories"("githubId");

-- CreateIndex
CREATE UNIQUE INDEX "repositories_fullName_key" ON "repositories"("fullName");

-- CreateIndex
CREATE INDEX "repositories_status_idx" ON "repositories"("status");

-- CreateIndex
CREATE INDEX "repositories_primaryLanguage_idx" ON "repositories"("primaryLanguage");

-- CreateIndex
CREATE INDEX "file_records_repositoryId_idx" ON "file_records"("repositoryId");

-- CreateIndex
CREATE INDEX "file_records_sha256Hash_idx" ON "file_records"("sha256Hash");

-- CreateIndex
CREATE INDEX "file_records_maintenanceCategory_idx" ON "file_records"("maintenanceCategory");

-- CreateIndex
CREATE UNIQUE INDEX "file_records_repositoryId_filePath_key" ON "file_records"("repositoryId", "filePath");

-- CreateIndex
CREATE INDEX "clone_pairs_sourceFileId_idx" ON "clone_pairs"("sourceFileId");

-- CreateIndex
CREATE INDEX "clone_pairs_cloneTier_idx" ON "clone_pairs"("cloneTier");

-- CreateIndex
CREATE INDEX "credential_findings_repositoryId_idx" ON "credential_findings"("repositoryId");

-- CreateIndex
CREATE INDEX "credential_findings_secretType_idx" ON "credential_findings"("secretType");

-- CreateIndex
CREATE INDEX "permission_scopes_repositoryId_idx" ON "permission_scopes"("repositoryId");

-- CreateIndex
CREATE INDEX "permission_scopes_stratum_idx" ON "permission_scopes"("stratum");

-- CreateIndex
CREATE INDEX "analysis_runs_repositoryId_idx" ON "analysis_runs"("repositoryId");

-- CreateIndex
CREATE INDEX "analysis_runs_status_idx" ON "analysis_runs"("status");
