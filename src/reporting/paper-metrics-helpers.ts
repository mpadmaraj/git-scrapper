import { buildStatBucket } from '../lib/statistics';
import type { StatBucket } from '../schemas/report.schema';
import {
  AI_AGENT_CONFIG_LABEL,
  CONFIG_FILE_CATEGORY_LABELS,
  type ConfigFileCategory,
  classifyConfigFile,
  isAiAgentConfig,
  isConfigurationFile,
} from './config-files';

export type MaintenanceCategoryName =
  | 'DORMANT'
  | 'LIGHTLY_MAINTAINED'
  | 'ACTIVELY_MAINTAINED';

export interface CategoryFileRow {
  filePath: string;
  repositoryId: string;
  maintenanceCategory: MaintenanceCategoryName;
}

export interface CorpusSnapshotRow {
  category: ConfigFileCategory | 'AI_AGENT_AGGREGATE' | 'ALL_CONFIG';
  label: string;
  fileCount: number;
}

export interface CorpusSnapshot {
  totalFilesScanned: number;
  totalConfigFiles: number;
  fileCountsByCategory: CorpusSnapshotRow[];
  reposWithAgentConfig: StatBucket;
  reposWithCiCdWorkflow: StatBucket;
  adoptionNote: string;
}

export interface MaintenanceStatsByCategory {
  category: ConfigFileCategory | 'AI_AGENT_AGGREGATE';
  label: string;
  filesAnalyzed: number;
  DORMANT: StatBucket;
  LIGHTLY_MAINTAINED: StatBucket;
  ACTIVELY_MAINTAINED: StatBucket;
}

export interface AgentConfigCloneRepoStats {
  EXACT: StatBucket;
  NEAR: StatBucket;
  TEMPLATE: StatBucket;
}

export interface MethodologyCaveats {
  selectionBias: string;
  sampleSizeNote: string;
  permissionParserLimit: string;
  credentialScannerLimit: string;
  clonePairFilterNote: string;
  dataCollectionNote: string;
}

interface ClonePairRow {
  cloneTier: 'EXACT' | 'NEAR' | 'TEMPLATE';
  sourceRepositoryId: string;
  sourceFilePath: string;
}

function matchesCategory(
  filePath: string,
  category: ConfigFileCategory | 'AI_AGENT_AGGREGATE',
): boolean {
  if (category === 'AI_AGENT_AGGREGATE') {
    return isAiAgentConfig(filePath);
  }
  return classifyConfigFile(filePath) === category;
}

export function buildCorpusSnapshot(
  allFilesCount: number,
  configFiles: CategoryFileRow[],
  nRepos: number,
): CorpusSnapshot {
  const aiAgentFiles = configFiles.filter((f) => isAiAgentConfig(f.filePath));
  const ciCdFiles = configFiles.filter(
    (f) => classifyConfigFile(f.filePath) === 'CI_CD_WORKFLOW',
  );

  const reposWithAgent = new Set(aiAgentFiles.map((f) => f.repositoryId));
  const reposWithCiCd = new Set(ciCdFiles.map((f) => f.repositoryId));

  const categoryRows: CorpusSnapshotRow[] = [
    {
      category: 'AI_AGENT_AGGREGATE',
      label: AI_AGENT_CONFIG_LABEL,
      fileCount: aiAgentFiles.length,
    },
    ...(['CI_CD_WORKFLOW', 'COPILOT_INSTRUCTIONS', 'CURSOR_RULES', 'CLAUDE_CONFIG'] as const).map(
      (category) => ({
        category,
        label: CONFIG_FILE_CATEGORY_LABELS[category],
        fileCount: configFiles.filter((f) => classifyConfigFile(f.filePath) === category).length,
      }),
    ),
    {
      category: 'ALL_CONFIG',
      label: 'All configuration files (combined — do not use for agent-governance claims)',
      fileCount: configFiles.length,
    },
  ];

  const agentRepoBucket = buildStatBucket(reposWithAgent.size, nRepos);
  const ciCdRepoBucket = buildStatBucket(reposWithCiCd.size, nRepos);

  return {
    totalFilesScanned: allFilesCount,
    totalConfigFiles: configFiles.length,
    fileCountsByCategory: categoryRows,
    reposWithAgentConfig: agentRepoBucket,
    reposWithCiCdWorkflow: ciCdRepoBucket,
    adoptionNote:
      `Not every repo has an agent config — ${aiAgentFiles.length.toLocaleString()} agent-config ` +
      `files across ${nRepos.toLocaleString()} repos (${agentRepoBucket.pct}% of repos have ≥1). ` +
      'Use file-level stats as the primary lens for agent governance.',
  };
}

export function computeMaintenanceStatsByCategory(
  files: CategoryFileRow[],
  category: ConfigFileCategory | 'AI_AGENT_AGGREGATE',
  label: string,
): MaintenanceStatsByCategory {
  const categoryFiles = files.filter((f) => matchesCategory(f.filePath, category));
  const n = categoryFiles.length;

  const countCategory = (cat: MaintenanceCategoryName): number =>
    categoryFiles.filter((f) => f.maintenanceCategory === cat).length;

  return {
    category,
    label,
    filesAnalyzed: n,
    DORMANT: buildStatBucket(countCategory('DORMANT'), n || 1),
    LIGHTLY_MAINTAINED: buildStatBucket(countCategory('LIGHTLY_MAINTAINED'), n || 1),
    ACTIVELY_MAINTAINED: buildStatBucket(countCategory('ACTIVELY_MAINTAINED'), n || 1),
  };
}

export function computeReposWithAgentConfigClone(
  clonePairs: ClonePairRow[],
  nRepos: number,
): AgentConfigCloneRepoStats {
  const reposByTier: Record<'EXACT' | 'NEAR' | 'TEMPLATE', Set<string>> = {
    EXACT: new Set(),
    NEAR: new Set(),
    TEMPLATE: new Set(),
  };

  for (const pair of clonePairs) {
    if (!isAiAgentConfig(pair.sourceFilePath)) {
      continue;
    }
    reposByTier[pair.cloneTier].add(pair.sourceRepositoryId);
  }

  return {
    EXACT: buildStatBucket(reposByTier.EXACT.size, nRepos),
    NEAR: buildStatBucket(reposByTier.NEAR.size, nRepos),
    TEMPLATE: buildStatBucket(reposByTier.TEMPLATE.size, nRepos),
  };
}

export function buildMethodologyCaveats(
  nRepos: number,
  targetSampleSize: number,
  sampleAdequacy: 'INSUFFICIENT' | 'MARGINAL' | 'ADEQUATE',
  githubApiCallsTotal: number,
  durationMs: number,
): MethodologyCaveats {
  const reRender =
    githubApiCallsTotal === 0 && durationMs === 0
      ? 'This report was re-rendered from stored scan data (0 API calls / 0s duration), not a fresh crawl.'
      : 'Data collected via live GitHub API during the scan run.';

  return {
    selectionBias:
      'Repos were discovered because they contain agent configuration files — this is a prevalence study within the "already adopted AI agents" population, not all of GitHub.',
    sampleSizeNote:
      sampleAdequacy === 'ADEQUATE'
        ? `N=${nRepos.toLocaleString()} meets the target of ${targetSampleSize.toLocaleString()} repositories.`
        : `N=${nRepos.toLocaleString()} vs target ${targetSampleSize.toLocaleString()} — sample adequacy is ${sampleAdequacy}.`,
    permissionParserLimit:
      'Agent-config permission extraction uses regex heuristics; YAML-like false positives are excluded. True agent permission coverage is approximately 0%.',
    credentialScannerLimit:
      'Credential detection is regex-only (metadata stored; secret values never persisted). Treat prevalence as a lower-bound estimate with possible false positives.',
    clonePairFilterNote:
      'Clone analysis by file type filters on the source file path only; asymmetric pairs where only the target is an agent config are excluded.',
    dataCollectionNote: reRender,
  };
}

export function filterConfigurationFiles<T extends { filePath: string }>(
  files: T[],
): T[] {
  return files.filter((f) => isConfigurationFile(f.filePath));
}
