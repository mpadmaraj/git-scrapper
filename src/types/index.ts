export type { ReportJson, StatBucket } from '../schemas/report.schema';

/**
 * Validated and resolved options for the analyze pipeline.
 */
export interface AnalysisOptions {
  discover: 'gharchive' | 'github-search' | 'file';
  query: string | undefined;
  dateRange:
    | {
        start: Date;
        end: Date;
      }
    | undefined;
  input: string | undefined;
  limit: number;
  batchSize: number;
  outputDir: string;
  enableCloneDetection: boolean;
  enableCredentialScan: boolean;
  enablePermissionScan: boolean;
  jaccardThreshold: number;
  resume: boolean;
  /** Analyse only configuration files (workflows, copilot, cursor, claude). */
  configOnly: boolean;
  /** Skip repos whose file tree exceeds this count (after config-only filter). */
  maxFilesPerRepo: number | undefined;
  /** Prefetch repo sizeKb and process smallest repositories first. */
  preferSmallRepos: boolean;
}

/**
 * Enriched repository metadata fetched from the GitHub REST API.
 */
export interface RepoMetadata {
  githubId: string;
  fullName: string;
  stars: number;
  forks: number;
  isFork: boolean;
  parentFullName: string | null;
  primaryLanguage: string | null;
  lastCommitAt: Date | null;
  sizeKb: number;
  repoAgeMonths: number;
  createdAt: Date;
  defaultBranch: string;
}

/**
 * Result of fetching commit history for a single file.
 */
export interface FileCommitHistory {
  filePath: string;
  commitCount: number;
  fileCreatedAt: Date | null;
  lastModifiedAt: Date | null;
}

/**
 * Normalized event extracted from a GH Archive NDJSON line.
 */
export interface GhArchiveEvent {
  eventId: string;
  type: 'WatchEvent' | 'PushEvent';
  repoFullName: string;
  createdAt: Date;
}

/**
 * A single credential pattern detection result.
 *
 * ETHICAL HARD CONSTRAINT: `matchedText` MUST NEVER appear on this interface.
 */
export interface CredentialFinding {
  repositoryId: string;
  filePath: string;
  secretType: 'API_KEY' | 'PASSWORD' | 'TOKEN' | 'CERTIFICATE' | 'CONNECTION_STRING';
  lineNumber: number;
}

/**
 * Aggregate scan result for a single file.
 */
export interface FileScanResult {
  filePath: string;
  findings: readonly CredentialFinding[];
}

/**
 * A single permission scope declaration extracted from a workflow or AI agent file.
 */
export interface PermissionScopeEntry {
  repositoryId: string;
  filePath: string;
  stratum: 'GITHUB_ACTIONS' | 'COPILOT_INSTRUCTIONS' | 'AI_AGENT_ADHOC';
  scopeKey: string;
  scopeValue: string | null;
}

/**
 * A candidate clone pair produced by one of the three detection tiers.
 */
export interface CloneCandidate {
  sourceFileId: string;
  targetFileId: string;
  cloneTier: 'EXACT' | 'NEAR' | 'TEMPLATE';
  similarityScore: number | null;
}
