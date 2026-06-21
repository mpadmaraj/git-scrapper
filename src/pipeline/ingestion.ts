import type { AnalysisOptions } from '../types';
import { config } from '../config';
import { getPrisma } from '../lib/prisma';
import { logger } from '../lib/logger';
import { RepositoryRepository } from '../repositories/repository.repo';
import { FileRecordRepository } from '../repositories/file-record.repo';
import { AnalysisRunRepository } from '../repositories/analysis-run.repo';
import {
  classifyMaintenance,
  computeFileAgeMonths,
  computeMaintenanceRatio,
} from './maintenance';
import { isConfigurationFile } from '../reporting/config-files';
import { SkippedRepoError } from '../types/errors';
import { getGitHubClient } from './deps';

export interface IngestionResult {
  repositoryId: string;
  fileRecordIds: string[];
  repoAgeMonths: number;
  defaultBranch: string;
  owner: string;
  repo: string;
}

export async function ingestRepository(
  fullName: string,
  options: AnalysisOptions,
): Promise<IngestionResult> {
  const prisma = getPrisma();
  const repoRepo = new RepositoryRepository(prisma);
  const fileRepo = new FileRecordRepository(prisma);
  const runRepo = new AnalysisRunRepository(prisma);
  const client = getGitHubClient();

  const [owner, repo] = fullName.split('/');
  if (!owner || !repo) {
    throw new Error(`Invalid repository full name: ${fullName}`);
  }

  logger.debug(
    { repoFullName: fullName, resume: options.resume },
    'repository.ingestion.started',
  );

  const metadata = await client.getRepo(owner, repo);
  const repository = await repoRepo.upsertFromMetadata(metadata);
  const run = await runRepo.create(repository.id);

  try {
    let filePaths = await client.getFileTree(owner, repo, metadata.defaultBranch);

    if (options.configOnly) {
      filePaths = filePaths.filter((path) => isConfigurationFile(path));
    }

    if (
      options.maxFilesPerRepo !== undefined &&
      filePaths.length > options.maxFilesPerRepo
    ) {
      throw new SkippedRepoError(
        `Skipped: ${filePaths.length} files exceeds --max-files-per-repo ${options.maxFilesPerRepo}`,
      );
    }

    const now = new Date();
    const fileRecords: Parameters<FileRecordRepository['batchUpsert']>[0] = [];

    for (const filePath of filePaths) {
      const history = await client.getFileCommits(owner, repo, filePath);
      const lastModified = history.lastModifiedAt ?? now;
      const fileCreated = history.fileCreatedAt ?? lastModified;

      const maintenanceCategory = classifyMaintenance({
        commitCount: history.commitCount,
        lastModifiedAt: history.lastModifiedAt,
        now,
      });

      const fileAgeMonths = computeFileAgeMonths(fileCreated, now);
      const maintenanceRatio = computeMaintenanceRatio(
        history.commitCount,
        fileAgeMonths,
      );

      fileRecords.push({
        repositoryId: repository.id,
        filePath,
        commitCount: history.commitCount,
        fileCreatedAt: fileCreated,
        lastModifiedAt: lastModified,
        maintenanceRatio,
        maintenanceCategory,
      });
    }

    await fileRepo.batchUpsert(fileRecords, config.BATCH_SIZE);

    const savedFiles = await fileRepo.findByRepoId(repository.id);
    await runRepo.markCompleted(run.id);

    logger.info(
      {
        repoFullName: fullName,
        filesProcessed: savedFiles.length,
      },
      'repository.ingestion.completed',
    );

    return {
      repositoryId: repository.id,
      fileRecordIds: savedFiles.map((f) => f.id),
      repoAgeMonths: metadata.repoAgeMonths,
      defaultBranch: metadata.defaultBranch,
      owner,
      repo,
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    await runRepo.markFailed(run.id, message);
    await repoRepo.setStatus(repository.id, 'FAILED');
    throw error;
  }
}
