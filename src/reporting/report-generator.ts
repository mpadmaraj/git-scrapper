import { writeFile } from 'fs/promises';
import { mkdir } from 'fs/promises';
import { dirname } from 'path';
import type { ReportJson } from '../types';
import { reportJsonSchema } from '../schemas/report.schema';
import { buildStatBucket, calculateWilsonCI } from '../lib/statistics';
import {
  getPrisma,
  initializePrisma,
  setDatabaseUrl,
} from '../lib/prisma';
import { logger } from '../lib/logger';
import { IoError } from '../types/errors';
import {
  formatReportContent,
  resolveReportOutputPath,
  type SummaryReportFormat,
} from './summary-formatter';
import { computePaperMetrics } from './paper-metrics';

const SECRET_TYPES = [
  'API_KEY',
  'PASSWORD',
  'TOKEN',
  'CERTIFICATE',
  'CONNECTION_STRING',
] as const;

async function topScopeKeys(
  stratum: 'GITHUB_ACTIONS' | 'COPILOT_INSTRUCTIONS' | 'AI_AGENT_ADHOC',
  limit = 10,
): Promise<string[]> {
  const prisma = getPrisma();
  const groups = await prisma.permissionScope.groupBy({
    by: ['scopeKey'],
    where: { stratum },
    _count: { _all: true },
    orderBy: { _count: { scopeKey: 'desc' } },
    take: limit,
  });
  return groups.map((g) => g.scopeKey);
}

export async function generateReport(
  dbPath: string,
  outputPath: string,
  format: SummaryReportFormat = 'pretty-json',
  pipelineMeta?: {
    durationMs: number;
    githubApiCallsTotal: number;
    failureLog: Array<{ fullName: string; error: string }>;
  },
): Promise<ReportJson> {
  setDatabaseUrl(dbPath);
  await initializePrisma();
  const prisma = getPrisma();

  const [
    totalRepos,
    completedRepos,
    failedRepos,
    totalFiles,
    maintenanceGroups,
    reposWithCredFindings,
    filesWithCredFindings,
    credByType,
    permissionByStratum,
    totalPermissionScopes,
  ] = await Promise.all([
    prisma.repository.count(),
    prisma.repository.count({ where: { status: 'COMPLETED' } }),
    prisma.repository.count({ where: { status: 'FAILED' } }),
    prisma.fileRecord.count(),
    prisma.fileRecord.groupBy({
      by: ['maintenanceCategory'],
      _count: { _all: true },
    }),
    prisma.credentialFinding.groupBy({
      by: ['repositoryId'],
      _count: { _all: true },
    }),
    prisma.credentialFinding.groupBy({
      by: ['filePath', 'repositoryId'],
      _count: { _all: true },
    }),
    prisma.credentialFinding.groupBy({
      by: ['secretType', 'repositoryId'],
      _count: { _all: true },
    }),
    prisma.permissionScope.groupBy({
      by: ['stratum'],
      _count: { _all: true },
    }),
    prisma.permissionScope.count(),
  ]);

  const maintenanceCount = (cat: string): number => {
    const group = maintenanceGroups.find((g) => g.maintenanceCategory === cat);
    return group?._count._all ?? 0;
  };

  const cloneRepoCount = async (tier: string): Promise<number> => {
    const pairs = await prisma.clonePair.findMany({
      where: { cloneTier: tier as 'EXACT' | 'NEAR' | 'TEMPLATE' },
      select: { sourceFile: { select: { repositoryId: true } } },
      distinct: ['sourceFileId'],
    });
    const repoIds = new Set(pairs.map((p) => p.sourceFile.repositoryId));
    return repoIds.size;
  };

  const [exactRepoCount, nearRepoCount, templateRepoCount] = await Promise.all([
    cloneRepoCount('EXACT'),
    cloneRepoCount('NEAR'),
    cloneRepoCount('TEMPLATE'),
  ]);

  const reposAnalyzed = completedRepos;
  const reposWithFindings = reposWithCredFindings.length;
  const exposureCi = calculateWilsonCI(reposWithFindings, reposAnalyzed || totalRepos);

  const credTypeCounts: Record<string, number> = {};
  for (const type of SECRET_TYPES) {
    const reposForType = new Set(
      credByType
        .filter((g) => g.secretType === type)
        .map((g) => g.repositoryId),
    );
    credTypeCounts[type] = reposForType.size;
  }

  const stratumCounts: Record<string, number> = {};
  for (const g of permissionByStratum) {
    stratumCounts[g.stratum] = g._count._all ?? 0;
  }

  const report: ReportJson = {
    generatedAt: new Date().toISOString(),
    runSummary: {
      totalRepositoriesAnalyzed: reposAnalyzed,
      totalFilesAnalyzed: totalFiles,
      durationMs: pipelineMeta?.durationMs ?? 0,
      githubApiCallsTotal: pipelineMeta?.githubApiCallsTotal ?? 0,
      failedRepositories: pipelineMeta
        ? pipelineMeta.failureLog.length
        : failedRepos,
    },
    maintenanceStats: {
      DORMANT: buildStatBucket(maintenanceCount('DORMANT'), totalFiles),
      LIGHTLY_MAINTAINED: buildStatBucket(
        maintenanceCount('LIGHTLY_MAINTAINED'),
        totalFiles,
      ),
      ACTIVELY_MAINTAINED: buildStatBucket(
        maintenanceCount('ACTIVELY_MAINTAINED'),
        totalFiles,
      ),
    },
    cloneStats: {
      EXACT: buildStatBucket(exactRepoCount, reposAnalyzed || 1),
      NEAR: buildStatBucket(nearRepoCount, reposAnalyzed || 1),
      TEMPLATE: buildStatBucket(templateRepoCount, reposAnalyzed || 1),
    },
    credentialExposure: {
      reposWithFindings,
      filesWithFindings: filesWithCredFindings.length,
      bySecretType: {
        API_KEY: buildStatBucket(
          credTypeCounts['API_KEY'] ?? 0,
          reposAnalyzed || 1,
        ),
        PASSWORD: buildStatBucket(
          credTypeCounts['PASSWORD'] ?? 0,
          reposAnalyzed || 1,
        ),
        TOKEN: buildStatBucket(credTypeCounts['TOKEN'] ?? 0, reposAnalyzed || 1),
        CERTIFICATE: buildStatBucket(
          credTypeCounts['CERTIFICATE'] ?? 0,
          reposAnalyzed || 1,
        ),
        CONNECTION_STRING: buildStatBucket(
          credTypeCounts['CONNECTION_STRING'] ?? 0,
          reposAnalyzed || 1,
        ),
      },
      exposureRateCi95: {
        lower: Math.round(exposureCi.lower * 10000) / 100,
        upper: Math.round(exposureCi.upper * 10000) / 100,
      },
    },
    permissionScopes: {
      byStratum: {
        GITHUB_ACTIONS: {
          count: stratumCounts['GITHUB_ACTIONS'] ?? 0,
          pct:
            totalPermissionScopes === 0
              ? 0
              : Math.round(
                  ((stratumCounts['GITHUB_ACTIONS'] ?? 0) / totalPermissionScopes) *
                    10000,
                ) / 100,
          topKeys: await topScopeKeys('GITHUB_ACTIONS'),
        },
        COPILOT_INSTRUCTIONS: {
          count: stratumCounts['COPILOT_INSTRUCTIONS'] ?? 0,
          pct:
            totalPermissionScopes === 0
              ? 0
              : Math.round(
                  ((stratumCounts['COPILOT_INSTRUCTIONS'] ?? 0) /
                    totalPermissionScopes) *
                    10000,
                ) / 100,
          topKeys: await topScopeKeys('COPILOT_INSTRUCTIONS'),
        },
        AI_AGENT_ADHOC: {
          count: stratumCounts['AI_AGENT_ADHOC'] ?? 0,
          pct:
            totalPermissionScopes === 0
              ? 0
              : Math.round(
                  ((stratumCounts['AI_AGENT_ADHOC'] ?? 0) / totalPermissionScopes) *
                    10000,
                ) / 100,
          topKeys: await topScopeKeys('AI_AGENT_ADHOC'),
        },
      },
    },
    failureLog: pipelineMeta?.failureLog ?? [],
    paperStudy: await computePaperMetrics(prisma, {
      githubApiCallsTotal: pipelineMeta?.githubApiCallsTotal ?? 0,
      durationMs: pipelineMeta?.durationMs ?? 0,
    }),
  };

  reportJsonSchema.parse(report);

  const resolvedPath = resolveReportOutputPath(outputPath, format);
  const outDir = dirname(resolvedPath);
  await mkdir(outDir, { recursive: true });

  const content = formatReportContent(report, format);

  const orgListPath = `${outDir}/organizations.txt`;
  const orgListContent = [
    `# Organizations represented in prevalence study (N=${report.runSummary.totalRepositoriesAnalyzed} repos)`,
    `# Generated: ${report.generatedAt}`,
    '',
    ...report.paperStudy.organizationsRepresented,
  ].join('\n');

  try {
    await writeFile(orgListPath, orgListContent, 'utf-8');
    await writeFile(resolvedPath, content, 'utf-8');
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    throw new IoError(`Failed to write report: ${message}`);
  }

  const dormantPct = report.maintenanceStats.DORMANT.pct;
  const credPct = report.credentialExposure.exposureRateCi95.upper;
  // eslint-disable-next-line no-console
  console.log(
    `Analyzed ${report.runSummary.totalRepositoriesAnalyzed} repos, ` +
      `${report.runSummary.totalFilesAnalyzed} files | ` +
      `DORMANT: ${dormantPct}% | Credential exposure ≤${credPct}% (95% CI)`,
  );

  logger.info({ outputPath: resolvedPath, format }, 'report.generated');
  return report;
}
