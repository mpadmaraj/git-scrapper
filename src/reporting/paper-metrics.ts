import type { PrismaClient } from '@prisma/client';
import { config } from '../config';
import { buildStatBucket, computeStatBucket } from '../lib/statistics';
import {
  computeCommitsPerMonth,
  computeFileAgeMonths,
} from '../pipeline/maintenance';
import {
  buildCorpusSnapshot,
  buildMethodologyCaveats,
  computeMaintenanceStatsByCategory,
  computeReposWithAgentConfigClone,
  type AgentConfigCloneRepoStats,
  type CorpusSnapshot,
  type MaintenanceStatsByCategory,
  type MethodologyCaveats,
} from './paper-metrics-helpers';
import { partitionPermissionScopes } from './permission-scope-filter';
import {
  AI_AGENT_CONFIG_LABEL,
  CONFIG_FILE_CATEGORY_LABELS,
  type ConfigFileCategory,
  classifyConfigFile,
  isAiAgentConfig,
  isConfigurationFile,
  repositoryOwner,
} from './config-files';

const PAPER_TARGET_REPOS = 10_000;
/** Aligns with discovery filter `pushed:>2024-01-01` in the whitepaper §7.1. */
const COHORT_CUTOFF = new Date('2024-01-01T00:00:00.000Z');

export const MAINTENANCE_CRITERIA = {
  DORMANT:
    'No commit in the preceding 18 months, or zero lifetime commits',
  LIGHTLY_MAINTAINED:
    '1–5 lifetime commits and not dormant by the 18-month rule',
  ACTIVELY_MAINTAINED:
    '≥6 lifetime commits and not dormant by the 18-month rule',
  UNMANAGED_CONFIG:
    'Configuration file with ≤1 lifetime commit (§8.1 change-control discipline)',
} as const;

const CONFIG_CATEGORIES: ConfigFileCategory[] = [
  'CI_CD_WORKFLOW',
  'COPILOT_INSTRUCTIONS',
  'CURSOR_RULES',
  'CLAUDE_CONFIG',
];

interface FileRow {
  id: string;
  filePath: string;
  commitCount: number;
  fileCreatedAt: Date;
  sha256Hash: string | null;
  repositoryId: string;
  owner: string;
  maintenanceCategory: 'DORMANT' | 'LIGHTLY_MAINTAINED' | 'ACTIVELY_MAINTAINED';
}

interface EnrichedFileRow extends FileRow {
  fileAgeMonths: number;
  commitsPerMonth: number;
}

export type {
  AgentConfigCloneRepoStats,
  CorpusSnapshot,
  MaintenanceStatsByCategory,
  MethodologyCaveats,
};

export interface PaperMetricsOptions {
  githubApiCallsTotal?: number;
  durationMs?: number;
}

export interface ProportionWithCi {
  count: number;
  pct: number;
  ci95Lower: number;
  ci95Upper: number;
}

export interface VersionControlDepthStats {
  label: string;
  configFilesAnalyzed: number;
  commitCountMean: number;
  commitCountMedian: number;
  commitCountQ1: number;
  commitCountQ3: number;
  commitCountMin: number;
  commitCountMax: number;
  pctConfigFilesExactly1Commit: number;
  pctConfigFilesAtMost1Commit: number;
  pctConfigFilesAtMost2Commits: number;
  pctConfigFilesAtMost5Commits: number;
  exactly1Commit: ProportionWithCi;
  atMost2Commits: ProportionWithCi;
  histogram: Array<{ bucket: string; count: number; pct: number }>;
}

export interface VersionControlRateStats {
  label: string;
  configFilesAnalyzed: number;
  fileAgeMonthsMedian: number;
  fileAgeMonthsQ1: number;
  fileAgeMonthsQ3: number;
  commitsPerMonthMean: number;
  commitsPerMonthMedian: number;
  commitsPerMonthQ1: number;
  commitsPerMonthQ3: number;
  pctFilesWithAgeUnder6Months: number;
  pctFilesWithAgeUnder12Months: number;
}

export interface AgeConfoundCategorySummary {
  label: string;
  filesAnalyzed: number;
  medianFileAgeMonths: number;
  pctFilesAgeUnder6Months: number;
  pctFilesAgeUnder12Months: number;
}

export interface AgeConfoundSummary {
  reportAsOf: string;
  byCategory: AgeConfoundCategorySummary[];
}

export interface CohortMatchedVersionControl {
  cohortCutoffIso: string;
  versionControlRateByCategory: VersionControlRateStats[];
}

export interface CloneAnalysisByFileType {
  category: ConfigFileCategory | 'AI_AGENT_AGGREGATE';
  label: string;
  exactDuplicatePairs: number;
  nearDuplicateFilePairs: number;
  templateDuplicateFilePairs: number;
  clonePairsCrossOrg: number;
  exactClustersSpanningMultipleOrgs: number;
  nearClustersSpanningMultipleOrgs: number;
}

export interface PermissionScopeFileCoverage {
  category: ConfigFileCategory | 'AI_AGENT_AGGREGATE';
  label: string;
  filesScanned: number;
  filesWithDeclaredScopes: number;
  filesWithDeclaredScopesPct: number;
  parserFalsePositivesExcluded: number;
}

function percentile(sorted: number[], p: number): number {
  if (sorted.length === 0) {
    return 0;
  }
  const idx = (p / 100) * (sorted.length - 1);
  const lower = Math.floor(idx);
  const upper = Math.ceil(idx);
  if (lower === upper) {
    return sorted[lower] ?? 0;
  }
  const lo = sorted[lower] ?? 0;
  const hi = sorted[upper] ?? 0;
  return lo + (hi - lo) * (idx - lower);
}

function formatCi(lower: number, upper: number): string {
  return `${lower}% – ${upper}%`;
}

function countClustersSpanningOrgs(
  edges: Array<{ a: string; b: string; ownerA: string; ownerB: string }>,
): number {
  const parent = new Map<string, string>();
  const fileOwner = new Map<string, string>();

  const find = (id: string): string => {
    const p = parent.get(id) ?? id;
    if (p !== id) {
      const root = find(p);
      parent.set(id, root);
      return root;
    }
    return p;
  };

  const union = (a: string, b: string): void => {
    const rootA = find(a);
    const rootB = find(b);
    if (rootA !== rootB) {
      parent.set(rootA, rootB);
    }
  };

  for (const { a, b, ownerA, ownerB } of edges) {
    parent.set(a, find(a));
    parent.set(b, find(b));
    fileOwner.set(a, ownerA);
    fileOwner.set(b, ownerB);
    union(a, b);
  }

  const clusterOwners = new Map<string, Set<string>>();
  for (const fileId of parent.keys()) {
    const root = find(fileId);
    const owners = clusterOwners.get(root) ?? new Set<string>();
    const owner = fileOwner.get(fileId);
    if (owner) {
      owners.add(owner);
    }
    clusterOwners.set(root, owners);
  }

  return [...clusterOwners.values()].filter((owners) => owners.size >= 2).length;
}

function matchesFileCategory(
  filePath: string,
  category: ConfigFileCategory | 'AI_AGENT_AGGREGATE',
): boolean {
  if (category === 'AI_AGENT_AGGREGATE') {
    return isAiAgentConfig(filePath);
  }
  return classifyConfigFile(filePath) === category;
}

function computeVersionControlDepth(
  label: string,
  categoryFiles: FileRow[],
): VersionControlDepthStats {
  const configCommits = categoryFiles.map((f) => f.commitCount).sort((a, b) => a - b);
  const nConfig = categoryFiles.length;

  const pctAtMost = (max: number): number =>
    nConfig === 0
      ? 0
      : Math.round(
          (categoryFiles.filter((f) => f.commitCount <= max).length / nConfig) * 10000,
        ) / 100;

  const pctExactly = (value: number): number =>
    nConfig === 0
      ? 0
      : Math.round(
          (categoryFiles.filter((f) => f.commitCount === value).length / nConfig) * 10000,
        ) / 100;

  const histogramBuckets = [
    { bucket: '0 commits', min: 0, max: 0 },
    { bucket: '1 commit', min: 1, max: 1 },
    { bucket: '2–5 commits', min: 2, max: 5 },
    { bucket: '6–10 commits', min: 6, max: 10 },
    { bucket: '11–20 commits', min: 11, max: 20 },
    { bucket: '21+ commits', min: 21, max: Number.MAX_SAFE_INTEGER },
  ];

  const histogram = histogramBuckets.map(({ bucket, min, max }) => {
    const count = categoryFiles.filter(
      (f) => f.commitCount >= min && f.commitCount <= max,
    ).length;
    return {
      bucket,
      count,
      pct: nConfig === 0 ? 0 : Math.round((count / nConfig) * 10000) / 100,
    };
  });

  const exactly1Count = categoryFiles.filter((f) => f.commitCount === 1).length;
  const atMost2Count = categoryFiles.filter((f) => f.commitCount <= 2).length;
  const exactly1Bucket = computeStatBucket(exactly1Count, nConfig);
  const atMost2Bucket = computeStatBucket(atMost2Count, nConfig);

  return {
    label,
    configFilesAnalyzed: nConfig,
    commitCountMean:
      nConfig === 0
        ? 0
        : Math.round(
            (configCommits.reduce((s, v) => s + v, 0) / nConfig) * 100,
          ) / 100,
    commitCountMedian: percentile(configCommits, 50),
    commitCountQ1: percentile(configCommits, 25),
    commitCountQ3: percentile(configCommits, 75),
    commitCountMin: configCommits[0] ?? 0,
    commitCountMax: configCommits[configCommits.length - 1] ?? 0,
    pctConfigFilesExactly1Commit: pctExactly(1),
    pctConfigFilesAtMost1Commit: pctAtMost(1),
    pctConfigFilesAtMost2Commits: pctAtMost(2),
    pctConfigFilesAtMost5Commits: pctAtMost(5),
    exactly1Commit: {
      count: exactly1Count,
      pct: exactly1Bucket.pct,
      ci95Lower: exactly1Bucket.ci95Lower,
      ci95Upper: exactly1Bucket.ci95Upper,
    },
    atMost2Commits: {
      count: atMost2Count,
      pct: atMost2Bucket.pct,
      ci95Lower: atMost2Bucket.ci95Lower,
      ci95Upper: atMost2Bucket.ci95Upper,
    },
    histogram,
  };
}

function enrichFileWithRates(file: FileRow, now: Date): EnrichedFileRow {
  const fileAgeMonths = computeFileAgeMonths(file.fileCreatedAt, now);
  return {
    ...file,
    fileAgeMonths,
    commitsPerMonth: computeCommitsPerMonth(file.commitCount, fileAgeMonths),
  };
}

function pctFilesWithMaxAge(
  files: EnrichedFileRow[],
  maxAgeMonths: number,
): number {
  if (files.length === 0) {
    return 0;
  }
  const count = files.filter((f) => f.fileAgeMonths < maxAgeMonths).length;
  return Math.round((count / files.length) * 10000) / 100;
}

function computeVersionControlRate(
  label: string,
  categoryFiles: FileRow[],
  now: Date,
): VersionControlRateStats {
  const enriched = categoryFiles.map((f) => enrichFileWithRates(f, now));
  const nConfig = enriched.length;
  const rates = enriched.map((f) => f.commitsPerMonth).sort((a, b) => a - b);
  const ages = enriched.map((f) => f.fileAgeMonths).sort((a, b) => a - b);

  return {
    label,
    configFilesAnalyzed: nConfig,
    fileAgeMonthsMedian: percentile(ages, 50),
    fileAgeMonthsQ1: percentile(ages, 25),
    fileAgeMonthsQ3: percentile(ages, 75),
    commitsPerMonthMean:
      nConfig === 0
        ? 0
        : Math.round((rates.reduce((s, v) => s + v, 0) / nConfig) * 1000) / 1000,
    commitsPerMonthMedian: percentile(rates, 50),
    commitsPerMonthQ1: percentile(rates, 25),
    commitsPerMonthQ3: percentile(rates, 75),
    pctFilesWithAgeUnder6Months: pctFilesWithMaxAge(enriched, 6),
    pctFilesWithAgeUnder12Months: pctFilesWithMaxAge(enriched, 12),
  };
}

function buildAgeConfoundSummary(
  versionControlRateByCategory: VersionControlRateStats[],
  reportAsOf: Date,
): AgeConfoundSummary {
  return {
    reportAsOf: reportAsOf.toISOString(),
    byCategory: versionControlRateByCategory.map((stats) => ({
      label: stats.label,
      filesAnalyzed: stats.configFilesAnalyzed,
      medianFileAgeMonths: stats.fileAgeMonthsMedian,
      pctFilesAgeUnder6Months: stats.pctFilesWithAgeUnder6Months,
      pctFilesAgeUnder12Months: stats.pctFilesWithAgeUnder12Months,
    })),
  };
}

function computeCloneAnalysisByFileType(
  clonePairs: Array<{
    cloneTier: 'EXACT' | 'NEAR' | 'TEMPLATE';
    sourceFile: {
      id: string;
      filePath: string;
      repository: { fullName: string };
    };
    targetFile: {
      id: string;
      filePath: string;
      repository: { fullName: string };
    };
  }>,
  category: ConfigFileCategory | 'AI_AGENT_AGGREGATE',
  label: string,
): CloneAnalysisByFileType {
  const filtered = clonePairs.filter((pair) =>
    matchesFileCategory(pair.sourceFile.filePath, category),
  );

  let exactPairs = 0;
  let nearPairs = 0;
  let templatePairs = 0;
  let crossOrg = 0;
  const exactEdges: Array<{ a: string; b: string; ownerA: string; ownerB: string }> = [];
  const nearEdges: Array<{ a: string; b: string; ownerA: string; ownerB: string }> = [];

  for (const pair of filtered) {
    const ownerA = repositoryOwner(pair.sourceFile.repository.fullName);
    const ownerB = repositoryOwner(pair.targetFile.repository.fullName);
    if (ownerA !== ownerB) {
      crossOrg++;
    }

    const edge = {
      a: pair.sourceFile.id,
      b: pair.targetFile.id,
      ownerA,
      ownerB,
    };

    if (pair.cloneTier === 'EXACT') {
      exactPairs++;
      exactEdges.push(edge);
    } else if (pair.cloneTier === 'NEAR') {
      nearPairs++;
      nearEdges.push(edge);
    } else {
      templatePairs++;
      nearEdges.push(edge);
    }
  }

  return {
    category,
    label,
    exactDuplicatePairs: exactPairs,
    nearDuplicateFilePairs: nearPairs,
    templateDuplicateFilePairs: templatePairs,
    clonePairsCrossOrg: crossOrg,
    exactClustersSpanningMultipleOrgs: countClustersSpanningOrgs(exactEdges),
    nearClustersSpanningMultipleOrgs: countClustersSpanningOrgs(nearEdges),
  };
}

function computePermissionScopeFileCoverage(
  files: FileRow[],
  scopedFiles: Set<string>,
  falsePositiveCount: number,
  category: ConfigFileCategory | 'AI_AGENT_AGGREGATE',
  label: string,
): PermissionScopeFileCoverage {
  const categoryFiles = files.filter((f) => matchesFileCategory(f.filePath, category));
  const withScopes = categoryFiles.filter((f) =>
    scopedFiles.has(`${f.repositoryId}:${f.filePath}`),
  ).length;
  const scanned = categoryFiles.length;

  return {
    category,
    label,
    filesScanned: scanned,
    filesWithDeclaredScopes: withScopes,
    filesWithDeclaredScopesPct:
      scanned === 0 ? 0 : Math.round((withScopes / scanned) * 10000) / 100,
    parserFalsePositivesExcluded: falsePositiveCount,
  };
}

export async function computePaperMetrics(
  prisma: PrismaClient,
  options: PaperMetricsOptions = {},
): Promise<{
  targetSampleSize: number;
  sampleAdequacy: 'INSUFFICIENT' | 'MARGINAL' | 'ADEQUATE';
  sampleWarning: string;
  uniqueOrganizations: number;
  organizationsRepresented: string[];
  maintenanceCriteria: typeof MAINTENANCE_CRITERIA;
  corpusSnapshot: CorpusSnapshot;
  methodologyCaveats: MethodologyCaveats;
  maintenanceStatsByCategory: MaintenanceStatsByCategory[];
  reposWithAgentConfigClone: AgentConfigCloneRepoStats;
  versionControlDepth: VersionControlDepthStats & {
    reposWithUnmanagedConfig: ReturnType<typeof buildStatBucket>;
    reposWithAtMost2ConfigCommits: ReturnType<typeof buildStatBucket>;
  };
  versionControlDepthByCategory: VersionControlDepthStats[];
  versionControlRateByCategory: VersionControlRateStats[];
  cohortMatchedVersionControl: CohortMatchedVersionControl;
  ageConfoundSummary: AgeConfoundSummary;
  cloneAnalysis: {
    jaccardThreshold: number;
    exactDuplicateContentGroups: number;
    exactDuplicateFileInstances: number;
    exactDuplicatePairs: number;
    nearDuplicateFilePairs: number;
    templateDuplicateFilePairs: number;
    clonePairsWithinOrg: number;
    clonePairsCrossOrg: number;
    crossOrgClonePairRate: ReturnType<typeof buildStatBucket>;
    nearClustersSpanningMultipleOrgs: number;
    exactClustersSpanningMultipleOrgs: number;
    forkAdjustedExactDuplicateContentGroups: number;
    forkAdjustedExactDuplicateFileInstances: number;
    forkAdjustedExactDuplicateFilePct: number;
    reposWithForkMetadata: number;
    forkReposInCorpus: number;
  };
  cloneAnalysisByFileType: CloneAnalysisByFileType[];
  permissionScopeCoverage: {
    reposWithDeclaredScopes: ReturnType<typeof buildStatBucket>;
    configFilesWithDeclaredScopes: number;
    configFilesWithDeclaredScopesPct: number;
    parserFalsePositivesExcluded: number;
  };
  permissionScopeFileCoverage: PermissionScopeFileCoverage[];
  prevalenceTable: Array<{
    measurement: string;
    finding: string;
    ci95: string;
  }>;
}> {
  const reportAsOf = new Date();

  const [repos, allFiles, clonePairs, permissionScopes] = await Promise.all([
    prisma.repository.findMany({
      where: { status: 'COMPLETED' },
      select: { id: true, fullName: true, isFork: true, parentFullName: true, forkMetadataSyncedAt: true },
    }),
    prisma.fileRecord.findMany({
      select: {
        id: true,
        filePath: true,
        commitCount: true,
        fileCreatedAt: true,
        sha256Hash: true,
        repositoryId: true,
        maintenanceCategory: true,
        repository: { select: { fullName: true } },
      },
    }),
    prisma.clonePair.findMany({
      select: {
        cloneTier: true,
        sourceFile: {
          select: {
            id: true,
            filePath: true,
            repositoryId: true,
            repository: { select: { fullName: true } },
          },
        },
        targetFile: {
          select: {
            id: true,
            filePath: true,
            repository: { select: { fullName: true } },
          },
        },
      },
    }),
    prisma.permissionScope.findMany({
      select: {
        repositoryId: true,
        filePath: true,
        stratum: true,
        scopeKey: true,
        scopeValue: true,
      },
    }),
  ]);

  const nRepos = repos.length;
  const orgs = [...new Set(repos.map((r) => repositoryOwner(r.fullName)))].sort();

  const files: FileRow[] = allFiles.map((f) => ({
    id: f.id,
    filePath: f.filePath,
    commitCount: f.commitCount,
    fileCreatedAt: f.fileCreatedAt,
    sha256Hash: f.sha256Hash,
    repositoryId: f.repositoryId,
    owner: repositoryOwner(f.repository.fullName),
    maintenanceCategory: f.maintenanceCategory,
  }));

  const configFiles = files.filter((f) => isConfigurationFile(f.filePath));
  const aiAgentFiles = configFiles.filter((f) => isAiAgentConfig(f.filePath));

  const corpusSnapshot = buildCorpusSnapshot(allFiles.length, configFiles, nRepos);

  const maintenanceStatsByCategory: MaintenanceStatsByCategory[] = [
    computeMaintenanceStatsByCategory(configFiles, 'AI_AGENT_AGGREGATE', AI_AGENT_CONFIG_LABEL),
    ...CONFIG_CATEGORIES.map((category) =>
      computeMaintenanceStatsByCategory(
        configFiles,
        category,
        CONFIG_FILE_CATEGORY_LABELS[category],
      ),
    ),
  ];

  const reposWithAgentConfigClone = computeReposWithAgentConfigClone(
    clonePairs.map((pair) => ({
      cloneTier: pair.cloneTier,
      sourceRepositoryId: pair.sourceFile.repositoryId,
      sourceFilePath: pair.sourceFile.filePath,
    })),
    nRepos,
  );

  const versionControlDepthBase = computeVersionControlDepth(
    'All configuration files (combined)',
    configFiles,
  );

  const versionControlDepthByCategory: VersionControlDepthStats[] = [
    computeVersionControlDepth(AI_AGENT_CONFIG_LABEL, aiAgentFiles),
    ...CONFIG_CATEGORIES.map((category) =>
      computeVersionControlDepth(
        CONFIG_FILE_CATEGORY_LABELS[category],
        configFiles.filter((f) => classifyConfigFile(f.filePath) === category),
      ),
    ),
  ];

  const versionControlRateByCategory: VersionControlRateStats[] = [
    computeVersionControlRate(AI_AGENT_CONFIG_LABEL, aiAgentFiles, reportAsOf),
    ...CONFIG_CATEGORIES.map((category) =>
      computeVersionControlRate(
        CONFIG_FILE_CATEGORY_LABELS[category],
        configFiles.filter((f) => classifyConfigFile(f.filePath) === category),
        reportAsOf,
      ),
    ),
  ];

  const cohortMatchedFiles = configFiles.filter(
    (f) => f.fileCreatedAt >= COHORT_CUTOFF,
  );
  const cohortMatchedAiAgentFiles = cohortMatchedFiles.filter((f) =>
    isAiAgentConfig(f.filePath),
  );

  const cohortMatchedVersionControl: CohortMatchedVersionControl = {
    cohortCutoffIso: COHORT_CUTOFF.toISOString().slice(0, 10),
    versionControlRateByCategory: [
      computeVersionControlRate(
        AI_AGENT_CONFIG_LABEL,
        cohortMatchedAiAgentFiles,
        reportAsOf,
      ),
      ...CONFIG_CATEGORIES.map((category) =>
        computeVersionControlRate(
          CONFIG_FILE_CATEGORY_LABELS[category],
          cohortMatchedFiles.filter(
            (f) => classifyConfigFile(f.filePath) === category,
          ),
          reportAsOf,
        ),
      ),
    ],
  };

  const ageConfoundSummary = buildAgeConfoundSummary(
    versionControlRateByCategory,
    reportAsOf,
  );

  const reposWithUnmanaged = new Set<string>();
  const reposWithAtMost2 = new Set<string>();
  for (const f of aiAgentFiles) {
    if (f.commitCount <= 1) {
      reposWithUnmanaged.add(f.repositoryId);
    }
    if (f.commitCount <= 2) {
      reposWithAtMost2.add(f.repositoryId);
    }
  }

  const hashToRepos = new Map<string, Set<string>>();
  for (const f of configFiles) {
    if (!f.sha256Hash) {
      continue;
    }
    const set = hashToRepos.get(f.sha256Hash) ?? new Set<string>();
    set.add(f.repositoryId);
    hashToRepos.set(f.sha256Hash, set);
  }

  let exactDuplicateContentGroups = 0;
  let exactDuplicateFileInstances = 0;
  let forkAdjustedExactDuplicateContentGroups = 0;
  let forkAdjustedExactDuplicateFileInstances = 0;
  const forkRepoIds = new Set(repos.filter((r) => r.isFork).map((r) => r.id));
  for (const [hash, repoSet] of hashToRepos.entries()) {
    if (repoSet.size >= 2) {
      exactDuplicateContentGroups++;
      exactDuplicateFileInstances += configFiles.filter((f) => f.sha256Hash === hash).length;
    }
    const nonForkRepos = [...repoSet].filter((id) => !forkRepoIds.has(id));
    if (nonForkRepos.length >= 2) {
      forkAdjustedExactDuplicateContentGroups++;
      forkAdjustedExactDuplicateFileInstances += configFiles.filter(
        (f) => f.sha256Hash === hash,
      ).length;
    }
  }

  let withinOrg = 0;
  let crossOrg = 0;
  const exactEdges: Array<{ a: string; b: string; ownerA: string; ownerB: string }> = [];
  const nearEdges: Array<{ a: string; b: string; ownerA: string; ownerB: string }> = [];

  let exactPairs = 0;
  let nearPairs = 0;
  let templatePairs = 0;

  const configClonePairs = clonePairs.filter((pair) =>
    isConfigurationFile(pair.sourceFile.filePath),
  );

  for (const pair of configClonePairs) {
    const ownerA = repositoryOwner(pair.sourceFile.repository.fullName);
    const ownerB = repositoryOwner(pair.targetFile.repository.fullName);
    if (ownerA === ownerB) {
      withinOrg++;
    } else {
      crossOrg++;
    }

    const edge = {
      a: pair.sourceFile.id,
      b: pair.targetFile.id,
      ownerA,
      ownerB,
    };

    if (pair.cloneTier === 'EXACT') {
      exactPairs++;
      exactEdges.push(edge);
    } else if (pair.cloneTier === 'NEAR') {
      nearPairs++;
      nearEdges.push(edge);
    } else {
      templatePairs++;
      nearEdges.push(edge);
    }
  }

  const totalPairs = configClonePairs.length;
  const reposWithCred = await prisma.credentialFinding.groupBy({
    by: ['repositoryId'],
  });

  const { meaningful: meaningfulScopes, falsePositives: falsePositiveScopes } =
    partitionPermissionScopes(permissionScopes);

  const scopedConfigFiles = new Set(
    meaningfulScopes
      .filter((s) => isConfigurationFile(s.filePath))
      .map((s) => `${s.repositoryId}:${s.filePath}`),
  );

  const aiAgentMeaningfulScopes = meaningfulScopes.filter((s) => isAiAgentConfig(s.filePath));
  const aiAgentFalsePositives = falsePositiveScopes.filter((s) => isAiAgentConfig(s.filePath));

  const aiAgentScopedFiles = new Set(
    aiAgentMeaningfulScopes.map((s) => `${s.repositoryId}:${s.filePath}`),
  );

  const reposWithAgentScopes = new Set(
    aiAgentMeaningfulScopes.map((s) => s.repositoryId),
  );

  const reposWithUnmanagedBucket = buildStatBucket(reposWithUnmanaged.size, nRepos);
  const reposWithAtMost2Bucket = buildStatBucket(reposWithAtMost2.size, nRepos);
  const crossOrgBucket = buildStatBucket(crossOrg, totalPairs || 1);
  const credBucket = buildStatBucket(reposWithCred.length, nRepos);
  const agentScopeRepoBucket = buildStatBucket(reposWithAgentScopes.size, nRepos);
  const exactFileBucket = buildStatBucket(
    exactDuplicateFileInstances,
    configFiles.length || 1,
  );

  const aiAgentDepth = versionControlDepthByCategory[0]!;
  const aiAgentRate = versionControlRateByCategory[0]!;
  const ciCdDepth =
    versionControlDepthByCategory.find(
      (v) => v.label === CONFIG_FILE_CATEGORY_LABELS.CI_CD_WORKFLOW,
    ) ?? computeVersionControlDepth(CONFIG_FILE_CATEGORY_LABELS.CI_CD_WORKFLOW, []);
  const ciCdRate =
    versionControlRateByCategory.find(
      (v) => v.label === CONFIG_FILE_CATEGORY_LABELS.CI_CD_WORKFLOW,
    ) ??
    computeVersionControlRate(CONFIG_FILE_CATEGORY_LABELS.CI_CD_WORKFLOW, [], reportAsOf);
  const cohortAiAgentRate = cohortMatchedVersionControl.versionControlRateByCategory[0]!;
  const cohortCiCdRate =
    cohortMatchedVersionControl.versionControlRateByCategory.find(
      (v) => v.label === CONFIG_FILE_CATEGORY_LABELS.CI_CD_WORKFLOW,
    ) ??
    computeVersionControlRate(CONFIG_FILE_CATEGORY_LABELS.CI_CD_WORKFLOW, [], reportAsOf);

  const agentFalsePositiveCount = aiAgentFalsePositives.length;

  const permissionScopeFileCoverage: PermissionScopeFileCoverage[] = [
    computePermissionScopeFileCoverage(
      configFiles,
      scopedConfigFiles,
      agentFalsePositiveCount,
      'AI_AGENT_AGGREGATE',
      AI_AGENT_CONFIG_LABEL,
    ),
    ...CONFIG_CATEGORIES.map((category) =>
      computePermissionScopeFileCoverage(
        configFiles,
        scopedConfigFiles,
        falsePositiveScopes.filter((s) => classifyConfigFile(s.filePath) === category).length,
        category,
        CONFIG_FILE_CATEGORY_LABELS[category],
      ),
    ),
  ];

  const cloneAnalysisByFileType: CloneAnalysisByFileType[] = [
    computeCloneAnalysisByFileType(configClonePairs, 'AI_AGENT_AGGREGATE', AI_AGENT_CONFIG_LABEL),
    ...CONFIG_CATEGORIES.map((category) =>
      computeCloneAnalysisByFileType(
        configClonePairs,
        category,
        CONFIG_FILE_CATEGORY_LABELS[category],
      ),
    ),
  ];

  const workflowScopeCoverage = permissionScopeFileCoverage.find(
    (p) => p.category === 'CI_CD_WORKFLOW',
  );
  const agentScopeCoverage = permissionScopeFileCoverage.find(
    (p) => p.category === 'AI_AGENT_AGGREGATE',
  );

  let sampleAdequacy: 'INSUFFICIENT' | 'MARGINAL' | 'ADEQUATE' = 'ADEQUATE';
  let sampleWarning =
    `Preliminary results from an ongoing study: N=${nRepos} repositories across ` +
    `${orgs.length} distinct organizations (target: ${PAPER_TARGET_REPOS.toLocaleString()}). ` +
    'Confidence intervals below are already narrow enough to support directional claims.';

  if (nRepos < 100) {
    sampleAdequacy = 'INSUFFICIENT';
    sampleWarning =
      `Sample size N=${nRepos} is far below the §8.1 target of ${PAPER_TARGET_REPOS.toLocaleString()} ` +
      'repositories. Confidence intervals will be too wide for paper claims; treat all percentages as exploratory.';
  } else if (nRepos < PAPER_TARGET_REPOS) {
    sampleAdequacy = 'MARGINAL';
    sampleWarning =
      `Preliminary results from an ongoing study: N=${nRepos} repositories across ` +
      `${orgs.length} distinct organizations (target: ${PAPER_TARGET_REPOS.toLocaleString()}). ` +
      'Report findings with reported CIs; full corpus analysis is in progress.';
  }

  const prevalenceTable = [
    {
      measurement: '[file-level] AI agent config files with exactly 1 commit',
      finding: `${aiAgentDepth.exactly1Commit.pct}% (${aiAgentDepth.exactly1Commit.count}/${aiAgentDepth.configFilesAnalyzed} files)`,
      ci95: formatCi(aiAgentDepth.exactly1Commit.ci95Lower, aiAgentDepth.exactly1Commit.ci95Upper),
    },
    {
      measurement: '[file-level] AI agent config files with ≤2 commits',
      finding: `${aiAgentDepth.atMost2Commits.pct}% (${aiAgentDepth.atMost2Commits.count}/${aiAgentDepth.configFilesAnalyzed} files)`,
      ci95: formatCi(aiAgentDepth.atMost2Commits.ci95Lower, aiAgentDepth.atMost2Commits.ci95Upper),
    },
    {
      measurement: '[file-level] Median commit count per AI agent config file',
      finding: String(aiAgentDepth.commitCountMedian),
      ci95: `IQR: ${aiAgentDepth.commitCountQ1}–${aiAgentDepth.commitCountQ3} (n=${aiAgentDepth.configFilesAnalyzed} files)`,
    },
    {
      measurement: '[file-level] Median commits/month per AI agent config file (file-age normalized)',
      finding: String(aiAgentRate.commitsPerMonthMedian),
      ci95: `IQR: ${aiAgentRate.commitsPerMonthQ1}–${aiAgentRate.commitsPerMonthQ3}; median file age ${aiAgentRate.fileAgeMonthsMedian} mo (n=${aiAgentRate.configFilesAnalyzed})`,
    },
    {
      measurement: '[file-level] Median commits/month per CI/CD workflow file (file-age normalized)',
      finding: String(ciCdRate.commitsPerMonthMedian),
      ci95: `IQR: ${ciCdRate.commitsPerMonthQ1}–${ciCdRate.commitsPerMonthQ3}; median file age ${ciCdRate.fileAgeMonthsMedian} mo (n=${ciCdRate.configFilesAnalyzed})`,
    },
    {
      measurement: `[cohort ≥${COHORT_CUTOFF.toISOString().slice(0, 10)}] AI agent configs — median commits/month`,
      finding: String(cohortAiAgentRate.commitsPerMonthMedian),
      ci95: `n=${cohortAiAgentRate.configFilesAnalyzed} files; median file age ${cohortAiAgentRate.fileAgeMonthsMedian} mo`,
    },
    {
      measurement: `[cohort ≥${COHORT_CUTOFF.toISOString().slice(0, 10)}] CI/CD workflows — median commits/month`,
      finding: String(cohortCiCdRate.commitsPerMonthMedian),
      ci95: `n=${cohortCiCdRate.configFilesAnalyzed} files; median file age ${cohortCiCdRate.fileAgeMonthsMedian} mo`,
    },
    {
      measurement: '[file-level] CI/CD workflow files with ≤2 commits',
      finding: `${ciCdDepth.atMost2Commits.pct}% (${ciCdDepth.atMost2Commits.count}/${ciCdDepth.configFilesAnalyzed} files)`,
      ci95: formatCi(ciCdDepth.atMost2Commits.ci95Lower, ciCdDepth.atMost2Commits.ci95Upper),
    },
    {
      measurement: 'Config files appearing as exact duplicates across ≥2 repos',
      finding: `${exactDuplicateContentGroups} content groups, ${exactDuplicateFileInstances} file instances (${exactFileBucket.pct}% of config files)`,
      ci95: formatCi(exactFileBucket.ci95Lower, exactFileBucket.ci95Upper),
    },
    {
      measurement: 'Config-file clone pairs (cross-org share)',
      finding:
        `${crossOrgBucket.pct}% cross-org (${crossOrg}/${totalPairs || 0} pairs); ` +
        `${nearPairs} near + ${templatePairs} template + ${exactPairs} exact pairs`,
      ci95: `${withinOrg} within-org / ${crossOrg} cross-org pairs`,
    },
    {
      measurement: '[repo-level, supplementary] Repos with ≥1 exact clone in AI agent configs',
      finding: `${reposWithAgentConfigClone.EXACT.pct}% (${reposWithAgentConfigClone.EXACT.count}/${nRepos} repos)`,
      ci95: formatCi(
        reposWithAgentConfigClone.EXACT.ci95Lower,
        reposWithAgentConfigClone.EXACT.ci95Upper,
      ),
    },
    {
      measurement: '[repo-level, supplementary] Repos with ≥1 near clone in AI agent configs',
      finding: `${reposWithAgentConfigClone.NEAR.pct}% (${reposWithAgentConfigClone.NEAR.count}/${nRepos} repos)`,
      ci95: formatCi(
        reposWithAgentConfigClone.NEAR.ci95Lower,
        reposWithAgentConfigClone.NEAR.ci95Upper,
      ),
    },
    {
      measurement: '[repo-level, supplementary] Repos with ≥1 template clone in AI agent configs',
      finding: `${reposWithAgentConfigClone.TEMPLATE.pct}% (${reposWithAgentConfigClone.TEMPLATE.count}/${nRepos} repos)`,
      ci95: formatCi(
        reposWithAgentConfigClone.TEMPLATE.ci95Lower,
        reposWithAgentConfigClone.TEMPLATE.ci95Upper,
      ),
    },
    {
      measurement: 'Duplicate clusters spanning ≥2 organizations',
      finding: `${countClustersSpanningOrgs(nearEdges)} near/template clusters, ${countClustersSpanningOrgs(exactEdges)} exact clusters`,
      ci95: `across ${orgs.length} distinct organizations (full list in artifact repository)`,
    },
    {
      measurement: 'Repos with ≥1 credential pattern in configuration files',
      finding: `${credBucket.pct}% (${credBucket.count}/${nRepos} repos; ~1 in ${credBucket.count > 0 ? Math.round(nRepos / credBucket.count) : '∞'} repos)`,
      ci95: formatCi(credBucket.ci95Lower, credBucket.ci95Upper),
    },
    {
      measurement: 'CI/CD workflow files declaring explicit permission scopes',
      finding: `${workflowScopeCoverage?.filesWithDeclaredScopesPct ?? 0}% (${workflowScopeCoverage?.filesWithDeclaredScopes ?? 0}/${workflowScopeCoverage?.filesScanned ?? 0} files)`,
      ci95: 'file-level coverage',
    },
    {
      measurement: '[file-level] AI agent config files declaring explicit permission scopes',
      finding:
        `${agentScopeCoverage?.filesWithDeclaredScopes ?? 0} ` +
        `(${agentScopeCoverage?.filesWithDeclaredScopes ?? 0}/${agentScopeCoverage?.filesScanned ?? 0} files)` +
        (agentFalsePositiveCount > 0
          ? ` — ${agentFalsePositiveCount} parser false positives excluded`
          : ''),
      ci95:
        'Parser matched YAML-like structures without meaningful permission declarations; true coverage is 0%.',
    },
    {
      measurement: '[repo-level, secondary] Repos with ≤1 commit to an AI agent config file',
      finding: `${reposWithUnmanagedBucket.pct}% (${reposWithUnmanagedBucket.count}/${nRepos} repos)`,
      ci95: formatCi(reposWithUnmanagedBucket.ci95Lower, reposWithUnmanagedBucket.ci95Upper),
    },
    {
      measurement: '[repo-level, secondary] Repos with ≤2 commits to an AI agent config file',
      finding: `${reposWithAtMost2Bucket.pct}% (${reposWithAtMost2Bucket.count}/${nRepos} repos)`,
      ci95: formatCi(reposWithAtMost2Bucket.ci95Lower, reposWithAtMost2Bucket.ci95Upper),
    },
    {
      measurement: '[repo-level, secondary] Repos with ≥1 explicit permission scope in AI agent configs',
      finding: `${agentScopeRepoBucket.pct}% (${agentScopeRepoBucket.count}/${nRepos} repos)`,
      ci95: formatCi(agentScopeRepoBucket.ci95Lower, agentScopeRepoBucket.ci95Upper),
    },
  ];

  const methodologyCaveats = buildMethodologyCaveats(
    nRepos,
    PAPER_TARGET_REPOS,
    sampleAdequacy,
    options.githubApiCallsTotal ?? 0,
    options.durationMs ?? 0,
  );

  return {
    targetSampleSize: PAPER_TARGET_REPOS,
    sampleAdequacy,
    sampleWarning,
    uniqueOrganizations: orgs.length,
    organizationsRepresented: orgs,
    maintenanceCriteria: MAINTENANCE_CRITERIA,
    corpusSnapshot,
    methodologyCaveats,
    maintenanceStatsByCategory,
    reposWithAgentConfigClone,
    versionControlDepth: {
      ...versionControlDepthBase,
      reposWithUnmanagedConfig: reposWithUnmanagedBucket,
      reposWithAtMost2ConfigCommits: reposWithAtMost2Bucket,
    },
    versionControlDepthByCategory,
    versionControlRateByCategory,
    cohortMatchedVersionControl,
    ageConfoundSummary,
    cloneAnalysis: {
      jaccardThreshold: config.JACCARD_THRESHOLD,
      exactDuplicateContentGroups,
      exactDuplicateFileInstances,
      exactDuplicatePairs: exactPairs,
      nearDuplicateFilePairs: nearPairs,
      templateDuplicateFilePairs: templatePairs,
      clonePairsWithinOrg: withinOrg,
      clonePairsCrossOrg: crossOrg,
      crossOrgClonePairRate: crossOrgBucket,
      nearClustersSpanningMultipleOrgs: countClustersSpanningOrgs(nearEdges),
      exactClustersSpanningMultipleOrgs: countClustersSpanningOrgs(exactEdges),
      forkAdjustedExactDuplicateContentGroups,
      forkAdjustedExactDuplicateFileInstances,
      forkAdjustedExactDuplicateFilePct:
        configFiles.length === 0
          ? 0
          : Math.round(
              (forkAdjustedExactDuplicateFileInstances / configFiles.length) * 10000,
            ) / 100,
      reposWithForkMetadata: repos.filter((r) => r.forkMetadataSyncedAt != null).length,
      forkReposInCorpus: forkRepoIds.size,
    },
    cloneAnalysisByFileType,
    permissionScopeCoverage: {
      reposWithDeclaredScopes: agentScopeRepoBucket,
      configFilesWithDeclaredScopes: aiAgentScopedFiles.size,
      configFilesWithDeclaredScopesPct:
        aiAgentFiles.length === 0
          ? 0
          : Math.round((aiAgentScopedFiles.size / aiAgentFiles.length) * 10000) / 100,
      parserFalsePositivesExcluded: agentFalsePositiveCount,
    },
    permissionScopeFileCoverage,
    prevalenceTable,
  };
}
