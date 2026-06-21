import type { AnalysisOptions } from '../types';
import type { IngestionResult } from './ingestion';
import { getPrisma } from '../lib/prisma';
import { logger } from '../lib/logger';
import { RepositoryRepository } from '../repositories/repository.repo';
import { FileRecordRepository } from '../repositories/file-record.repo';
import { ClonePairRepository } from '../repositories/clone-pair.repo';
import { CredentialFindingRepository } from '../repositories/credential-finding.repo';
import { PermissionScopeRepository } from '../repositories/permission-scope.repo';
import { detectClones, getMinHashSignature } from '../analyzers/clone-detection';
import { computeSha256 } from '../analyzers/clone-detection/sha256';
import { scanForCredentials } from '../analyzers/credential-scanner/scanner';
import { extractPermissions } from '../analyzers/permission-extractor/extractor';
import { isConfigurationFile } from '../reporting/config-files';
import { getGitHubClient, getCloneState } from './deps';

export async function enrichRepository(
  ingestionResult: IngestionResult,
  options: AnalysisOptions,
): Promise<void> {
  const prisma = getPrisma();
  const repoRepo = new RepositoryRepository(prisma);
  const fileRepo = new FileRecordRepository(prisma);
  const cloneRepo = new ClonePairRepository(prisma);
  const credRepo = new CredentialFindingRepository(prisma);
  const permRepo = new PermissionScopeRepository(prisma);
  const client = getGitHubClient();
  const cloneState = getCloneState();

  const { repositoryId, owner, repo } = ingestionResult;
  const files = await fileRepo.findByRepoId(repositoryId);

  const allCloneCandidates = [];
  const allCredFindings = [];
  const permissionFiles = [];

  for (const file of files) {
    let content: string;
    try {
      content = await client.getFileContent(owner, repo, file.filePath);
    } catch {
      continue;
    }

    if (options.enableCloneDetection) {
      const candidates = detectClones(
        { fileId: file.id, content },
        cloneState,
        options.jaccardThreshold,
      );
      allCloneCandidates.push(...candidates);

      const sha256 = computeSha256(content);
      const minhashSig = getMinHashSignature(cloneState, file.id);
      await fileRepo.updateHashAndSignature(file.id, sha256, minhashSig);
    }

    if (options.enableCredentialScan) {
      const scanResult = scanForCredentials(content, file.filePath, repositoryId);
      allCredFindings.push(...scanResult.findings);
    }

    if (options.enablePermissionScan && isConfigurationFile(file.filePath)) {
      permissionFiles.push({ filePath: file.filePath, content });
    }
  }

  if (options.enableCloneDetection) {
    await cloneRepo.batchCreate(allCloneCandidates);
  }

  if (options.enableCredentialScan) {
    await credRepo.batchCreate(allCredFindings);
  }

  if (options.enablePermissionScan) {
    const scopes = await extractPermissions(permissionFiles, repositoryId);
    await permRepo.batchCreate(scopes);
  }

  await repoRepo.setStatus(repositoryId, 'COMPLETED');

  logger.info(
    {
      repoFullName: `${owner}/${repo}`,
      clonePairs: allCloneCandidates.length,
      credFindings: allCredFindings.length,
      permScopes: permissionFiles.length,
    },
    'repository.enrichment.completed',
  );
}
