# API Specification — git-repo-analyzer

**Ticket**: git-repo-analyzer  
**Author**: api-designer  
**Date**: 2026-06-04  
**Type**: CLI Pipeline (no HTTP server)  
**Stack**: Node.js 20+ / TypeScript 5+ / commander.js / Zod / Prisma (SQLite)

---

## Table of Contents

1. [CLI Command Reference](#1-cli-command-reference)
2. [Zod Schemas](#2-zod-schemas)
3. [TypeScript Interfaces](#3-typescript-interfaces)
4. [report.json Schema](#4-reportjson-schema)
5. [Confidence Interval Formula & Utility](#5-confidence-interval-formula--utility)
6. [Data Flow Diagram](#6-data-flow-diagram)
7. [Error Codes & Exit Codes](#7-error-codes--exit-codes)

---

## 1. CLI Command Reference

### 1.1 Program Entry Point

```
git-repo-analyzer <command> [options]

Usage:
  node dist/cli.js <command> [options]
  npm run analyze -- [options]          (shortcut to `analyze` subcommand)

Commands:
  analyze    Run the full discovery → enrichment → analysis pipeline
  report     Generate or re-generate report.json from an existing SQLite DB
  export     Export one or more DB tables to CSV files

Global Options:
  -h, --help     Show help
  -V, --version  Show version number
```

---

### 1.2 `analyze` — Full Pipeline

Runs discovery, GitHub API enrichment, clone detection, credential scanning, and permission extraction.

```
git-repo-analyzer analyze [options]

Options:
  --discover <method>           Discovery method: gharchive | github-search | file  [required]
  --query <string>              GitHub Search query string                           [required when --discover=github-search]
                                Example: "language:typescript stars:>100 pushed:>2025-01-01"
  --date-range <range>          GH Archive date range                                [required when --discover=gharchive]
                                Format: "YYYY-MM-DD:YYYY-MM-DD"
                                Example: "2025-01-01:2025-01-31"
  --input <file>                Path to plain-text file of repo full names           [required when --discover=file]
                                One "owner/repo" per line; blank lines ignored
  --limit <n>                   Max repositories to analyze             [default: 500]
  --batch-size <n>              Concurrent GitHub API request chains    [default: 5, max: 10]
  --output-dir <path>           Output directory for DB and report      [default: ./output]
  --enable-clone-detection      Enable 3-tier clone detection           [default: true]
  --enable-credential-scan      Enable credential scanning              [default: true]
  --enable-permission-scan      Enable permission scope extraction      [default: true]
  --jaccard-threshold <n>       Jaccard similarity threshold (0.0–1.0)  [default: 0.8]
  --resume                      Skip repos already in COMPLETED status in the existing DB
  -h, --help                    Show help
```

**Validation rules enforced by Zod before any API call or file write:**

| Rule | Detail |
|---|---|
| `--discover` is one of the three allowed values | `gharchive`, `github-search`, `file` |
| `--query` required when `--discover=github-search` | Exit 1 with usage if absent |
| `--date-range` required and valid format when `--discover=gharchive` | `YYYY-MM-DD:YYYY-MM-DD`; start ≤ end |
| `--input` required when `--discover=file` | File must exist and be readable |
| `--limit` positive integer ≥ 1 | |
| `--batch-size` integer 1–10 | Values > 10 are clamped to 10 with a WARN log |
| `--jaccard-threshold` float 0.0–1.0 | Values outside range → exit 1 |
| `--input` and `--output-dir` path traversal check | Resolved absolute path must remain within `cwd()` |

**Usage Examples:**

```bash
# GitHub Search discovery — TypeScript repos, >100 stars, active since Jan 2025
npm run analyze -- \
  --discover github-search \
  --query "language:typescript stars:>100 pushed:>2025-01-01" \
  --limit 1000

# GH Archive discovery — all of January 2026, full month
npm run analyze -- \
  --discover gharchive \
  --date-range "2026-01-01:2026-01-31" \
  --limit 5000

# File input — custom repo list, resume interrupted run
npm run analyze -- \
  --discover file \
  --input repos.txt \
  --resume

# Tune concurrency and disable credential scanning
npm run analyze -- \
  --discover github-search \
  --query "language:go stars:>50" \
  --limit 200 \
  --batch-size 3 \
  --enable-credential-scan false

# Custom output directory, lower Jaccard threshold
npm run analyze -- \
  --discover gharchive \
  --date-range "2025-06-01:2025-06-30" \
  --output-dir ./data/june-run \
  --jaccard-threshold 0.7
```

---

### 1.3 `report` — Generate Report from Existing DB

Re-generates `report.json` from a completed or partial SQLite database without re-running the pipeline.

```
git-repo-analyzer report [options]

Options:
  --db <path>          Path to SQLite DB file          [default: ./output/analysis.db]
  --output <file>      Output JSON file path           [default: ./output/report.json]
  --format <fmt>       Output format                   [default: json]
                       Choices: json | pretty-json | csv-summary
  -h, --help           Show help
```

**Usage Examples:**

```bash
# Regenerate report from default DB
node dist/cli.js report

# Pretty-print JSON to a custom path
node dist/cli.js report --db ./data/june-run/analysis.db --output ./reports/june.json --format pretty-json

# Generate a CSV-friendly one-liner summary
node dist/cli.js report --format csv-summary --output ./reports/summary.csv
```

---

### 1.4 `export` — Export Tables to CSV

Exports one or more SQLite tables to individual CSV files for use in spreadsheet analysis.

```
git-repo-analyzer export [options]

Options:
  --db <path>           Path to SQLite DB file          [default: ./output/analysis.db]
  --output-dir <path>   Directory for CSV output files  [default: ./output]
  --tables <list>       Comma-separated table names      [default: all]
                        Available: repositories, file_records, clone_pairs,
                                   credential_findings, permission_scopes
  -h, --help            Show help
```

**Usage Examples:**

```bash
# Export all tables
node dist/cli.js export

# Export only repositories and credential_findings
node dist/cli.js export --tables repositories,credential_findings

# Export to a specific directory
node dist/cli.js export --db ./data/run1.db --output-dir ./exports/run1
```

---

## 2. Zod Schemas

### 2.1 Environment Variable Schema

Validated at process startup — exits with code 1 if any required variable is missing or invalid.

```typescript
// src/config/index.ts
import { z } from 'zod';

export const envSchema = z.object({
  /** Required: GitHub Personal Access Token */
  GITHUB_TOKEN: z.string().min(1, 'GITHUB_TOKEN is required'),

  /** SQLite database file path (Prisma file: URL) */
  DATABASE_URL: z
    .string()
    .default('file:./output/analysis.db')
    .refine(
      (v) => v.startsWith('file:'),
      'DATABASE_URL must start with "file:" for SQLite provider',
    ),

  /** Jaccard similarity threshold for near-clone detection */
  JACCARD_THRESHOLD: z.coerce
    .number()
    .min(0.0)
    .max(1.0)
    .default(0.8),

  /** Max in-flight GitHub API request chains */
  MAX_CONCURRENCY: z.coerce.number().int().min(1).max(10).default(5),

  /** Rows per GitHub API batch request */
  BATCH_SIZE: z.coerce.number().int().min(1).max(100).default(10),

  /** Pino log level */
  LOG_LEVEL: z
    .enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace'])
    .default('info'),

  /** Node environment — controls pretty-print vs JSON logging */
  NODE_ENV: z
    .enum(['development', 'test', 'production'])
    .default('development'),
});

export type Env = z.infer<typeof envSchema>;

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  const missing = Object.keys(parsed.error.flatten().fieldErrors).join(', ');
  process.stderr.write(`[config] Invalid environment variables: ${missing}\n`);
  process.exit(1);
}

export const config = parsed.data;
```

---

### 2.2 `analyze` CLI Args Schema

Parsed by `commander`, then validated by Zod before any I/O begins.

```typescript
// src/schemas/cli-args.schema.ts
import { z } from 'zod';
import { resolve, relative } from 'path';

/** Reusable path guard — rejects traversal outside cwd */
const safeLocalPath = z.string().transform((raw, ctx) => {
  const abs = resolve(process.cwd(), raw);
  if (relative(process.cwd(), abs).startsWith('..')) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: `Path "${raw}" resolves outside the current working directory`,
    });
    return z.NEVER;
  }
  return abs;
});

export const analyzeArgsSchema = z
  .object({
    discover: z.enum(['gharchive', 'github-search', 'file'], {
      errorMap: () => ({
        message: 'Invalid --discover value. Use: gharchive | github-search | file',
      }),
    }),

    /** GitHub Search query — required when discover=github-search */
    query: z.string().min(1).optional(),

    /**
     * GH Archive date range — required when discover=gharchive.
     * Format: "YYYY-MM-DD:YYYY-MM-DD"
     */
    dateRange: z
      .string()
      .regex(
        /^\d{4}-\d{2}-\d{2}:\d{4}-\d{2}-\d{2}$/,
        '--date-range must be in "YYYY-MM-DD:YYYY-MM-DD" format',
      )
      .optional(),

    /** Plain-text file path — required when discover=file */
    input: safeLocalPath.optional(),

    limit: z.coerce.number().int().min(1).default(500),

    batchSize: z.coerce.number().int().min(1).max(10).default(5),

    outputDir: safeLocalPath.default('./output'),

    enableCloneDetection: z.coerce.boolean().default(true),

    enableCredentialScan: z.coerce.boolean().default(true),

    enablePermissionScan: z.coerce.boolean().default(true),

    jaccardThreshold: z.coerce
      .number()
      .min(0.0, '--jaccard-threshold must be ≥ 0.0')
      .max(1.0, '--jaccard-threshold must be ≤ 1.0')
      .default(0.8),

    resume: z.boolean().default(false),
  })
  .superRefine((args, ctx) => {
    if (args.discover === 'github-search' && !args.query) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['query'],
        message: '--query is required when --discover=github-search',
      });
    }
    if (args.discover === 'gharchive' && !args.dateRange) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['dateRange'],
        message: '--date-range is required when --discover=gharchive',
      });
    }
    if (args.discover === 'gharchive' && args.dateRange) {
      const [startStr, endStr] = args.dateRange.split(':');
      if (new Date(startStr!) > new Date(endStr!)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['dateRange'],
          message: '--date-range start must be ≤ end date',
        });
      }
    }
    if (args.discover === 'file' && !args.input) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['input'],
        message: '--input is required when --discover=file',
      });
    }
  });

export type AnalyzeArgs = z.infer<typeof analyzeArgsSchema>;
```

---

### 2.3 `report` CLI Args Schema

```typescript
// src/schemas/cli-args.schema.ts (continued)
export const reportArgsSchema = z.object({
  db: safeLocalPath.default('./output/analysis.db'),
  output: safeLocalPath.default('./output/report.json'),
  format: z.enum(['json', 'pretty-json', 'csv-summary']).default('json'),
});

export type ReportArgs = z.infer<typeof reportArgsSchema>;
```

---

### 2.4 `export` CLI Args Schema

```typescript
export const exportArgsSchema = z.object({
  db: safeLocalPath.default('./output/analysis.db'),
  outputDir: safeLocalPath.default('./output'),
  tables: z
    .string()
    .default('all')
    .transform((val) =>
      val === 'all'
        ? [
            'repositories',
            'file_records',
            'clone_pairs',
            'credential_findings',
            'permission_scopes',
          ]
        : val.split(',').map((t) => t.trim()),
    )
    .pipe(
      z.array(
        z.enum([
          'repositories',
          'file_records',
          'clone_pairs',
          'credential_findings',
          'permission_scopes',
        ]),
      ),
    ),
});

export type ExportArgs = z.infer<typeof exportArgsSchema>;
```

---

### 2.5 GitHub API Response Schemas

```typescript
// src/schemas/github-api.schema.ts
import { z } from 'zod';

/**
 * Octokit GET /repos/{owner}/{repo} response — only fields the pipeline uses.
 * Extra fields from the real API are stripped by .strip() (Zod default).
 */
export const githubRepoSchema = z.object({
  id: z.number().int().positive(),
  full_name: z.string(),
  stargazers_count: z.number().int().min(0),
  forks_count: z.number().int().min(0),
  language: z.string().nullable(),
  pushed_at: z.string().datetime({ offset: true }).nullable(),
  created_at: z.string().datetime({ offset: true }),
  size: z.number().int().min(0),
  default_branch: z.string().default('main'),
  private: z.boolean(),
});

export type GitHubRepo = z.infer<typeof githubRepoSchema>;

/**
 * Single item from GET /repos/{owner}/{repo}/commits?path={file}
 * Only the commit date and SHA are used.
 */
export const githubCommitSchema = z.object({
  sha: z.string(),
  commit: z.object({
    author: z
      .object({
        date: z.string().datetime({ offset: true }).nullable(),
      })
      .nullable(),
    committer: z
      .object({
        date: z.string().datetime({ offset: true }).nullable(),
      })
      .nullable(),
  }),
});

export type GitHubCommit = z.infer<typeof githubCommitSchema>;

/**
 * Single item from GET /repos/{owner}/{repo}/git/trees/{sha}?recursive=1
 * Used to enumerate all files in a repository.
 */
export const githubTreeItemSchema = z.object({
  path: z.string(),
  type: z.enum(['blob', 'tree']),
  sha: z.string().nullable(),
  size: z.number().int().min(0).optional(),
  url: z.string().url(),
});

export type GitHubTreeItem = z.infer<typeof githubTreeItemSchema>;

export const githubTreeResponseSchema = z.object({
  sha: z.string(),
  truncated: z.boolean(),
  tree: z.array(githubTreeItemSchema),
});

export type GitHubTreeResponse = z.infer<typeof githubTreeResponseSchema>;

/**
 * GitHub Search Repositories API result item.
 * GET /search/repositories?q=...
 */
export const githubSearchItemSchema = z.object({
  id: z.number().int().positive(),
  full_name: z.string(),
  stargazers_count: z.number().int().min(0),
  forks_count: z.number().int().min(0),
  language: z.string().nullable(),
  pushed_at: z.string().datetime({ offset: true }).nullable(),
  created_at: z.string().datetime({ offset: true }),
  size: z.number().int().min(0),
});

export type GitHubSearchItem = z.infer<typeof githubSearchItemSchema>;

export const githubSearchResponseSchema = z.object({
  total_count: z.number().int().min(0),
  incomplete_results: z.boolean(),
  items: z.array(githubSearchItemSchema),
});

export type GitHubSearchResponse = z.infer<typeof githubSearchResponseSchema>;
```

---

### 2.6 GH Archive Event Schema

```typescript
// src/schemas/gharchive.schema.ts
import { z } from 'zod';

/**
 * Common wrapper for all GH Archive event types.
 * The pipeline only needs WatchEvent and PushEvent to extract repo names.
 */
const ghArchiveRepoSchema = z.object({
  id: z.number().int(),
  name: z.string(),  // "owner/repo" full name
  url: z.string(),
});

const ghArchiveActorSchema = z.object({
  id: z.number().int(),
  login: z.string(),
});

/** WatchEvent — user starred a repository */
export const watchEventSchema = z.object({
  type: z.literal('WatchEvent'),
  id: z.string(),
  actor: ghArchiveActorSchema,
  repo: ghArchiveRepoSchema,
  created_at: z.string().datetime({ offset: true }),
});

export type WatchEvent = z.infer<typeof watchEventSchema>;

/** PushEvent — one or more commits pushed to a repository */
export const pushEventSchema = z.object({
  type: z.literal('PushEvent'),
  id: z.string(),
  actor: ghArchiveActorSchema,
  repo: ghArchiveRepoSchema,
  payload: z.object({
    push_id: z.number().int().optional(),
    size: z.number().int().min(0),
    ref: z.string(),
    commits: z
      .array(
        z.object({
          sha: z.string(),
          message: z.string(),
          author: z.object({ name: z.string() }),
        }),
      )
      .optional(),
  }),
  created_at: z.string().datetime({ offset: true }),
});

export type PushEvent = z.infer<typeof pushEventSchema>;

/**
 * Union type covering only the event types the pipeline processes.
 * Unknown event types are gracefully ignored — not validated.
 */
export const ghArchiveEventSchema = z.discriminatedUnion('type', [
  watchEventSchema,
  pushEventSchema,
]);

export type GhArchiveEvent = z.infer<typeof ghArchiveEventSchema>;

/**
 * Lenient top-level parser: unknown `type` values pass as `null` (ignored).
 * Use this when streaming NDJSON lines from a .json.gz file.
 */
export const ghArchiveRawLineSchema = z.object({
  type: z.string(),
  repo: ghArchiveRepoSchema.optional(),
});

export type GhArchiveRawLine = z.infer<typeof ghArchiveRawLineSchema>;
```

---

### 2.7 report.json Output Schema

```typescript
// src/schemas/report.schema.ts
import { z } from 'zod';

/** Reusable stat bucket with Wilson CI bounds */
const statBucketSchema = z.object({
  count: z.number().int().min(0),
  pct: z.number().min(0).max(100),
  ci95Lower: z.number().min(0).max(100),
  ci95Upper: z.number().min(0).max(100),
});

export type StatBucket = z.infer<typeof statBucketSchema>;

/** Reusable CI-only object (for scalar rates, not per-category stats) */
const ciSchema = z.object({
  lower: z.number().min(0).max(100),
  upper: z.number().min(0).max(100),
});

export const reportJsonSchema = z.object({
  generatedAt: z.string().datetime({ offset: true }),

  runSummary: z.object({
    totalRepositoriesAnalyzed: z.number().int().min(0),
    totalFilesAnalyzed: z.number().int().min(0),
    durationMs: z.number().int().min(0),
    githubApiCallsTotal: z.number().int().min(0),
    failedRepositories: z.number().int().min(0),
  }),

  maintenanceStats: z.object({
    DORMANT: statBucketSchema,
    LIGHTLY_MAINTAINED: statBucketSchema,
    ACTIVELY_MAINTAINED: statBucketSchema,
  }),

  cloneStats: z.object({
    EXACT: statBucketSchema,
    NEAR: statBucketSchema,
    TEMPLATE: statBucketSchema,
  }),

  credentialExposure: z.object({
    reposWithFindings: z.number().int().min(0),
    filesWithFindings: z.number().int().min(0),
    bySecretType: z.object({
      API_KEY: statBucketSchema,
      PASSWORD: statBucketSchema,
      TOKEN: statBucketSchema,
      CERTIFICATE: statBucketSchema,
      CONNECTION_STRING: statBucketSchema,
    }),
    exposureRateCi95: ciSchema,
  }),

  permissionScopes: z.object({
    byStratum: z.object({
      GITHUB_ACTIONS: z.object({
        count: z.number().int().min(0),
        pct: z.number().min(0).max(100),
        topKeys: z.array(z.string()),
      }),
      COPILOT_INSTRUCTIONS: z.object({
        count: z.number().int().min(0),
        pct: z.number().min(0).max(100),
        topKeys: z.array(z.string()),
      }),
      AI_AGENT_ADHOC: z.object({
        count: z.number().int().min(0),
        pct: z.number().min(0).max(100),
        topKeys: z.array(z.string()),
      }),
    }),
  }),

  failureLog: z.array(
    z.object({
      fullName: z.string(),
      error: z.string(),
    }),
  ),
});

export type ReportJson = z.infer<typeof reportJsonSchema>;
```

---

## 3. TypeScript Interfaces

### 3.1 `AnalysisOptions` — Validated CLI Args for `analyze`

```typescript
// src/types/pipeline.ts

/**
 * Validated and resolved options for the analyze pipeline.
 * Derived from AnalyzeArgs after Zod validation.
 * All paths are absolute — resolved from cwd at validation time.
 */
export interface AnalysisOptions {
  /** Discovery method to use for building the repo corpus */
  discover: 'gharchive' | 'github-search' | 'file';

  /** GitHub Search query string — set when discover='github-search' */
  query: string | undefined;

  /** Parsed date range for GH Archive discovery */
  dateRange:
    | {
        start: Date;
        end: Date;
      }
    | undefined;

  /** Absolute path to the plain-text input file — set when discover='file' */
  input: string | undefined;

  /** Maximum number of repositories to analyze */
  limit: number;

  /** Max simultaneous GitHub API request chains (1–10) */
  batchSize: number;

  /** Absolute path to the output directory */
  outputDir: string;

  /** Feature flags */
  enableCloneDetection: boolean;
  enableCredentialScan: boolean;
  enablePermissionScan: boolean;

  /** Jaccard similarity threshold for near-clone detection (0.0–1.0) */
  jaccardThreshold: number;

  /** If true, skip repos already in COMPLETED status in the DB */
  resume: boolean;
}
```

---

### 3.2 `RepoMetadata` — GitHub API Repository Response

```typescript
/**
 * Enriched repository metadata fetched from the GitHub REST API.
 * Mapped from Octokit's Endpoints['GET /repos/{owner}/{repo}']['response']['data'].
 */
export interface RepoMetadata {
  /** GitHub numeric ID (stored as string to avoid JS integer precision loss) */
  githubId: string;

  /** Full repository name: "owner/repo" */
  fullName: string;

  /** Current star count */
  stars: number;

  /** Current fork count */
  forks: number;

  /** Primary programming language, null if GitHub reports none */
  primaryLanguage: string | null;

  /** ISO 8601 timestamp of the most recent push, null for empty repos */
  lastCommitAt: Date | null;

  /** Repository size in kilobytes as reported by GitHub */
  sizeKb: number;

  /** Repository age in whole calendar months since creation */
  repoAgeMonths: number;

  /** GitHub API creation timestamp (used to compute repoAgeMonths) */
  createdAt: Date;

  /** Name of the default branch (e.g. "main", "master") */
  defaultBranch: string;
}
```

---

### 3.3 `FileCommitHistory` — Per-File Commit List

```typescript
/**
 * Result of fetching commit history for a single file via
 * GET /repos/{owner}/{repo}/commits?path={filePath}&per_page=100 (paginated).
 */
export interface FileCommitHistory {
  /** Repository-relative file path (UTF-8) */
  filePath: string;

  /** Total number of commits that touched this file (across all pages) */
  commitCount: number;

  /**
   * Date of the oldest (first) commit that created the file.
   * null if the commit list is empty (e.g., git history truncated).
   */
  fileCreatedAt: Date | null;

  /** Date of the most recent commit that modified the file */
  lastModifiedAt: Date | null;
}
```

---

### 3.4 `GhArchiveEvent` — Parsed GH Archive JSON Event

```typescript
/**
 * Normalized event extracted from a GH Archive NDJSON line.
 * Only fields required for repository discovery are retained.
 */
export interface GhArchiveEvent {
  /** GH Archive event ID (string) */
  eventId: string;

  /** Event type — only WatchEvent and PushEvent are consumed */
  type: 'WatchEvent' | 'PushEvent';

  /** Full repository name: "owner/repo" */
  repoFullName: string;

  /** ISO 8601 event creation timestamp */
  createdAt: Date;
}
```

---

### 3.5 `CredentialFinding` — Scanner Output (no secret value field)

```typescript
/**
 * A single credential pattern detection result.
 *
 * ETHICAL HARD CONSTRAINT: the `matchedText` field MUST NEVER appear on this
 * interface or any type it is assigned to. TypeScript enforces this contract —
 * scanner functions return CredentialFinding[], not a wider type that could
 * carry the matched value.
 */
export interface CredentialFinding {
  /** Internal database ID of the parent repository */
  repositoryId: string;

  /** Repository-relative file path */
  filePath: string;

  /** Classified secret type */
  secretType: 'API_KEY' | 'PASSWORD' | 'TOKEN' | 'CERTIFICATE' | 'CONNECTION_STRING';

  /** 1-based line number where the pattern was detected */
  lineNumber: number;
}

/**
 * Aggregate scan result for a single file.
 * The scanner function returns this — never the raw matched strings.
 */
export interface FileScanResult {
  filePath: string;
  findings: readonly CredentialFinding[];
}
```

---

### 3.6 `PermissionScopeEntry` — Extractor Output

```typescript
/**
 * A single permission scope declaration extracted from a workflow or AI agent file.
 */
export interface PermissionScopeEntry {
  /** Internal database ID of the parent repository */
  repositoryId: string;

  /** Repository-relative source file path */
  filePath: string;

  /**
   * Source classification:
   * - GITHUB_ACTIONS:       .github/workflows/*.yml
   * - COPILOT_INSTRUCTIONS: .github/copilot-instructions.md
   * - AI_AGENT_ADHOC:       .cursor/rules/*, .claude/*, or other agent config files
   */
  stratum: 'GITHUB_ACTIONS' | 'COPILOT_INSTRUCTIONS' | 'AI_AGENT_ADHOC';

  /**
   * The permission key (e.g. "contents", "issues", "pull-requests",
   * or a directive keyword in agent files)
   */
  scopeKey: string;

  /**
   * The declared permission value (e.g. "read", "write", "none").
   * null when the source declares a key without an explicit value.
   */
  scopeValue: string | null;
}
```

---

### 3.7 `CloneCandidate` — Clone Detection Result

```typescript
/**
 * A candidate clone pair produced by one of the three detection tiers.
 * Persisted as a ClonePair row in the database.
 */
export interface CloneCandidate {
  /** Database ID of the source file */
  sourceFileId: string;

  /** Database ID of the target file */
  targetFileId: string;

  /**
   * Fidelity tier:
   * - EXACT:    Identical SHA-256 hash
   * - NEAR:     Jaccard similarity ≥ threshold
   * - TEMPLATE: MinHash/LSH structural similarity (below Jaccard threshold)
   */
  cloneTier: 'EXACT' | 'NEAR' | 'TEMPLATE';

  /**
   * Jaccard similarity score for NEAR clones.
   * null for EXACT (hash equality needs no score) and TEMPLATE clones.
   */
  similarityScore: number | null;
}
```

---

### 3.8 `ReportJson` — Full report.json Structure

```typescript
// Re-exported from Zod schema inference
export type { ReportJson, StatBucket } from '../schemas/report.schema';
```

---

## 4. report.json Schema

### 4.1 Complete Structure with Field Descriptions

```typescript
/**
 * Full report.json output written to <output-dir>/report.json after pipeline completion.
 */
interface ReportJson {
  /** ISO 8601 UTC timestamp when this report file was generated */
  generatedAt: string;

  /** High-level pipeline run summary */
  runSummary: {
    /** Count of repositories that reached COMPLETED status */
    totalRepositoriesAnalyzed: number;
    /** Total file records written to the DB across all completed repos */
    totalFilesAnalyzed: number;
    /** Wall-clock duration of the entire pipeline run in milliseconds */
    durationMs: number;
    /** Total GitHub API requests issued (successful + retried) */
    githubApiCallsTotal: number;
    /** Count of repositories that ended in FAILED status */
    failedRepositories: number;
  };

  /**
   * File-level maintenance distribution.
   * Counts and percentages are computed over all FileRecord rows.
   * CI bounds use the Wilson score interval at 95% confidence.
   */
  maintenanceStats: {
    DORMANT:             StatBucket;  // No commits in the past 18 months
    LIGHTLY_MAINTAINED:  StatBucket;  // 1–5 lifetime commits, not dormant
    ACTIVELY_MAINTAINED: StatBucket;  // 6+ lifetime commits, not dormant
  };

  /**
   * Clone detection results at the repository level.
   * Each stat bucket counts repositories that have at least one clone pair
   * at that tier, as a percentage of all analyzed repositories.
   */
  cloneStats: {
    EXACT:    StatBucket;  // SHA-256 identical file pairs
    NEAR:     StatBucket;  // Jaccard similarity ≥ jaccardThreshold
    TEMPLATE: StatBucket;  // MinHash/LSH structural similarity
  };

  /**
   * Credential exposure statistics across the corpus.
   * Per-secret-type stats count repositories with ≥1 finding of that type.
   */
  credentialExposure: {
    reposWithFindings: number;
    filesWithFindings: number;
    bySecretType: {
      API_KEY:           StatBucket;
      PASSWORD:          StatBucket;
      TOKEN:             StatBucket;
      CERTIFICATE:       StatBucket;
      CONNECTION_STRING: StatBucket;
    };
    /** Wilson CI for the overall credential exposure rate (repos with ≥1 finding / total repos) */
    exposureRateCi95: { lower: number; upper: number };
  };

  /**
   * Permission scope distribution by stratum.
   * Counts are over permission_scopes rows (not repo counts).
   * topKeys lists the 10 most frequent scopeKey values per stratum.
   */
  permissionScopes: {
    byStratum: {
      GITHUB_ACTIONS:       { count: number; pct: number; topKeys: string[] };
      COPILOT_INSTRUCTIONS: { count: number; pct: number; topKeys: string[] };
      AI_AGENT_ADHOC:       { count: number; pct: number; topKeys: string[] };
    };
  };

  /** Repos that failed after all retry attempts */
  failureLog: Array<{
    fullName: string;
    error: string;
  }>;

  /**
   * Paper-ready prevalence study (§8.1 / whitepaper §7).
   * CANONICAL for agent-governance claims — use Tables 0–4 in report.md.
   * Do NOT cite supplementary sections or combined config aggregates.
   */
  paperStudy: {
    targetSampleSize: number;
    sampleAdequacy: 'INSUFFICIENT' | 'MARGINAL' | 'ADEQUATE';
    sampleWarning: string;
    uniqueOrganizations: number;
    organizationsRepresented: string[];
    maintenanceCriteria: Record<string, string>;
    corpusSnapshot: {
      totalFilesScanned: number;
      totalConfigFiles: number;
      fileCountsByCategory: Array<{ category: string; label: string; fileCount: number }>;
      reposWithAgentConfig: StatBucket;
      reposWithCiCdWorkflow: StatBucket;
      adoptionNote: string;
    };
    methodologyCaveats: {
      selectionBias: string;
      sampleSizeNote: string;
      permissionParserLimit: string;
      credentialScannerLimit: string;
      clonePairFilterNote: string;
      dataCollectionNote: string;
    };
    maintenanceStatsByCategory: Array<{
      category: string;
      label: string;
      filesAnalyzed: number;
      DORMANT: StatBucket;
      LIGHTLY_MAINTAINED: StatBucket;
      ACTIVELY_MAINTAINED: StatBucket;
    }>;
    reposWithAgentConfigClone: {
      EXACT: StatBucket;
      NEAR: StatBucket;
      TEMPLATE: StatBucket;
    };
    versionControlDepthByCategory: Array<VersionControlDepthStats>;
    cloneAnalysis: CloneAnalysisTotals;
    cloneAnalysisByFileType: Array<CloneAnalysisByFileType>;
    permissionScopeFileCoverage: Array<PermissionScopeFileCoverage>;
    prevalenceTable: Array<{ measurement: string; finding: string; ci95: string }>;
  };
}

/** Reusable stat bucket with Wilson 95% CI bounds */
interface StatBucket {
  count: number;       // Raw count (integer)
  pct: number;         // Percentage 0.0–100.0, rounded to 2 decimal places
  ci95Lower: number;   // Wilson interval lower bound (percentage)
  ci95Upper: number;   // Wilson interval upper bound (percentage)
}
```

### 4.2 Annotated Example

```json
{
  "generatedAt": "2026-06-04T10:00:00.000Z",
  "runSummary": {
    "totalRepositoriesAnalyzed": 1000,
    "totalFilesAnalyzed": 125000,
    "durationMs": 3600000,
    "githubApiCallsTotal": 52000,
    "failedRepositories": 3
  },
  "maintenanceStats": {
    "DORMANT": {
      "count": 50000, "pct": 40.0,
      "ci95Lower": 39.73, "ci95Upper": 40.27
    },
    "LIGHTLY_MAINTAINED": {
      "count": 37500, "pct": 30.0,
      "ci95Lower": 29.75, "ci95Upper": 30.25
    },
    "ACTIVELY_MAINTAINED": {
      "count": 37500, "pct": 30.0,
      "ci95Lower": 29.75, "ci95Upper": 30.25
    }
  },
  "cloneStats": {
    "EXACT": {
      "count": 120, "pct": 12.0,
      "ci95Lower": 9.99, "ci95Upper": 14.34
    },
    "NEAR": {
      "count": 340, "pct": 34.0,
      "ci95Lower": 31.07, "ci95Upper": 36.99
    },
    "TEMPLATE": {
      "count": 890, "pct": 89.0,
      "ci95Lower": 86.93, "ci95Upper": 90.85
    }
  },
  "credentialExposure": {
    "reposWithFindings": 88,
    "filesWithFindings": 120,
    "bySecretType": {
      "API_KEY":           { "count": 55,  "pct": 5.5,  "ci95Lower": 4.14, "ci95Upper": 6.87 },
      "TOKEN":             { "count": 33,  "pct": 3.3,  "ci95Lower": 2.27, "ci95Upper": 4.33 },
      "PASSWORD":          { "count": 22,  "pct": 2.2,  "ci95Lower": 1.38, "ci95Upper": 3.03 },
      "CERTIFICATE":       { "count": 10,  "pct": 1.0,  "ci95Lower": 0.48, "ci95Upper": 1.52 },
      "CONNECTION_STRING": { "count": 8,   "pct": 0.8,  "ci95Lower": 0.34, "ci95Upper": 1.26 }
    },
    "exposureRateCi95": { "lower": 7.08, "upper": 10.64 }
  },
  "permissionScopes": {
    "byStratum": {
      "GITHUB_ACTIONS": {
        "count": 4500, "pct": 72.0,
        "topKeys": ["contents", "issues", "pull-requests", "actions", "packages"]
      },
      "COPILOT_INSTRUCTIONS": {
        "count": 800, "pct": 12.8,
        "topKeys": ["read_files", "write_files", "execute_code"]
      },
      "AI_AGENT_ADHOC": {
        "count": 950, "pct": 15.2,
        "topKeys": ["allow_write", "bash_access", "network_access"]
      }
    }
  },
  "failureLog": [
    { "fullName": "owner/deleted-repo", "error": "HTTP 404 — repository not found" },
    { "fullName": "org/private-repo",   "error": "HTTP 403 — insufficient permissions" },
    { "fullName": "user/empty-repo",    "error": "HTTP 409 — Git repository is empty" }
  ]
}
```

### 4.3 Paper metrics granularity rules

| Layer | Use for paper? | Denominator |
|---|---|---|
| `paperStudy.corpusSnapshot` | Yes (Table 0) | Config files / repos in corpus |
| `paperStudy.prevalenceTable` | Yes (Table 1) | File-level primary; repo-level supplementary |
| `paperStudy.versionControlDepthByCategory` | Yes (Table 2) | Per-category config files |
| `paperStudy.cloneAnalysisByFileType` | Yes (Table 3) | Config clone pairs (source file filter) |
| `paperStudy.permissionScopeFileCoverage` | Yes (Table 4) | Config files with meaningful scopes |
| `maintenanceStats` | No | All scanned files |
| `cloneStats` | No | All repos, all file types |
| `permissionScopes.byStratum` | No | Scope row counts |

See also: [whitepaper-s7-mapping.md](./whitepaper-s7-mapping.md)

---

## 5. Confidence Interval Formula & Utility

### 5.1 Wilson Score Interval

All percentage statistics in `report.json` use the **Wilson score interval** for proportions. This interval is preferred over the naïve normal approximation because it remains valid for proportions near 0 or 1 and for small sample sizes.

**Formula** (two-sided 95% confidence, z = 1.96):

```
Given:
  x  = number of successes (e.g., repos with ≥1 clone pair)
  n  = total trials (e.g., total repos analyzed)
  p̂  = x / n  (observed proportion)
  z  = 1.96   (95% confidence quantile of the standard normal distribution)

Wilson score interval:
  center   = (p̂ + z²/(2n)) / (1 + z²/n)
  halfWidth = (z / (1 + z²/n)) * √(p̂(1−p̂)/n + z²/(4n²))

  lower = center − halfWidth
  upper = center + halfWidth

Edge cases:
  n = 0  → lower = 0, upper = 1 (undefined proportion, widest possible interval)
  x = 0  → formula is applied as-is; result is asymmetric near 0
  x = n  → formula is applied as-is; result is asymmetric near 1
```

### 5.2 Pure Utility Function

```typescript
// src/lib/statistics.ts

/**
 * Calculates the Wilson score interval for a proportion at 95% confidence.
 *
 * @param successes  Number of observations matching the criterion (integer ≥ 0)
 * @param total      Total number of observations (integer ≥ 0)
 * @returns          { lower, upper } as fractions in [0, 1]
 *
 * @see https://en.wikipedia.org/wiki/Binomial_proportion_confidence_interval#Wilson_score_interval
 */
export function calculateWilsonCI(
  successes: number,
  total: number,
): { lower: number; upper: number } {
  if (total === 0) {
    return { lower: 0, upper: 1 };
  }

  const z = 1.96; // 95% confidence
  const zSq = z * z;
  const pHat = successes / total;

  const denominator = 1 + zSq / total;
  const center = (pHat + zSq / (2 * total)) / denominator;
  const halfWidth =
    (z / denominator) *
    Math.sqrt((pHat * (1 - pHat)) / total + zSq / (4 * total * total));

  return {
    lower: Math.max(0, center - halfWidth),
    upper: Math.min(1, center + halfWidth),
  };
}

/**
 * Convenience wrapper: returns percentage-rounded CI bounds for report.json output.
 *
 * @param successes  Count of matching observations
 * @param total      Total observations
 * @param decimals   Decimal places to round to (default: 2)
 * @returns          { pct, ci95Lower, ci95Upper } all as percentages (0–100)
 */
export function computeStatBucket(
  successes: number,
  total: number,
  decimals = 2,
): { pct: number; ci95Lower: number; ci95Upper: number } {
  const pct = total === 0 ? 0 : (successes / total) * 100;
  const { lower, upper } = calculateWilsonCI(successes, total);
  const factor = Math.pow(10, decimals);

  return {
    pct: Math.round(pct * factor) / factor,
    ci95Lower: Math.round(lower * 100 * factor) / factor,
    ci95Upper: Math.round(upper * 100 * factor) / factor,
  };
}

/**
 * Build a full StatBucket for a given category count.
 *
 * @param count  Observations in this category
 * @param total  Total observations (denominator for the proportion)
 */
export function buildStatBucket(
  count: number,
  total: number,
): import('../schemas/report.schema').StatBucket {
  return {
    count,
    ...computeStatBucket(count, total),
  };
}
```

### 5.3 Usage in Report Writer

```typescript
// src/pipeline/report-writer.ts (excerpt)

import { buildStatBucket, calculateWilsonCI } from '../lib/statistics';

// Maintenance distribution
const totalFiles = maintenanceDist.reduce((s, r) => s + r._count.id, 0);
const getCount = (cat: string) =>
  maintenanceDist.find((r) => r.maintenanceCategory === cat)?._count.id ?? 0;

report.maintenanceStats = {
  DORMANT:             buildStatBucket(getCount('DORMANT'),             totalFiles),
  LIGHTLY_MAINTAINED:  buildStatBucket(getCount('LIGHTLY_MAINTAINED'),  totalFiles),
  ACTIVELY_MAINTAINED: buildStatBucket(getCount('ACTIVELY_MAINTAINED'), totalFiles),
};

// Overall credential exposure rate CI
const { lower, upper } = calculateWilsonCI(reposWithFindings, totalRepos);
report.credentialExposure.exposureRateCi95 = {
  lower: Math.round(lower * 10000) / 100,
  upper: Math.round(upper * 10000) / 100,
};
```

---

## 6. Data Flow Diagram

```mermaid
flowchart TD
    CLI["cli.ts\n─────────────────────────\nnpm run analyze --flags\nValidate env vars (Zod)\nValidate CLI args (Zod)\nCreate output/ dir"]

    CLI --> DISCO

    subgraph DISCOVERY["Discovery Phase"]
        direction TB
        DISCO["discovery.ts\nRoute --discover flag"]
        GHA["gharchive-client.ts\nHTTP download .json.gz\ngunzip + NDJSON parse\nExtract WatchEvent / PushEvent\nDeduplicate repo names"]
        SEARCH["GitHub Search API\nGET /search/repositories?q=...\nPaginate up to --limit"]
        FILE["File Reader\nRead --input plain-text\nDeduplicate full names"]

        DISCO -->|"--discover=gharchive"| GHA
        DISCO -->|"--discover=github-search"| SEARCH
        DISCO -->|"--discover=file"| FILE
    end

    GHA & SEARCH & FILE --> QUEUE["Repository Name Queue\nList of owner/repo strings\ncapped at --limit"]

    QUEUE --> PIPELINE

    subgraph PIPELINE["Ingestion Pipeline — p-limit(MAX_CONCURRENCY)"]
        direction TB
        GHAPI["github-client.ts\nRate-limit window tracker\nRetry w/ exponential backoff\nPause on 429 / 403 / quota"]

        META["Fetch Repo Metadata\nGET /repos/{owner}/{repo}\nCreate Repository row (PROCESSING)"]
        TREE["Fetch File Tree\nGET /git/trees/{sha}?recursive=1\nList all blob paths"]
        COMMITS["Fetch Commit History\nGET /commits?path={file}\nper-file pagination"]
        MAINT["MaintenanceService\nClassify: DORMANT / LIGHTLY / ACTIVELY\ncompute maintenanceRatio"]
        CLONE["CloneDetectionService\nTier 1: SHA-256 hash\nTier 2: Jaccard tokenizer\nTier 3: MinHash/LSH (in-memory)"]
        CRED["CredentialScannerService\nRegex patterns per SecretType\nDiscard matched text\nRecord finding location only"]
        PERM["PermissionExtractorService\nYAML parse .github/workflows/*\nRegex .cursor/rules/* .claude/*\nClassify stratum"]

        GHAPI --> META --> TREE --> COMMITS
        COMMITS --> MAINT & CLONE & CRED & PERM
    end

    MAINT & CLONE & CRED & PERM --> DB

    subgraph STORAGE["Persistence"]
        direction TB
        DB["Prisma Client (SQLite)\noutput/analysis.db\nWAL mode enabled\nForeign keys ON"]
        REPOS["repositories table"]
        FILES["file_records table"]
        PAIRS["clone_pairs table"]
        CREDS["credential_findings table"]
        SCOPES["permission_scopes table"]
        DB --> REPOS & FILES & PAIRS & CREDS & SCOPES
    end

    DB --> STATUS["Repository status → COMPLETED | FAILED"]

    STATUS --> REPORT

    subgraph REPORTING["Report Generation"]
        direction TB
        REPORT["report-writer.ts\nAggregate Prisma queries\nWilson CI computation\nWrite output/report.json"]
        STDOUT["stdout one-liner summary\nrepos analyzed, files, rates"]
        REPORT --> STDOUT
    end

    style CLI fill:#2d6a4f,color:#fff
    style DISCOVERY fill:#1b4332,color:#fff
    style PIPELINE fill:#1d3557,color:#fff
    style STORAGE fill:#457b9d,color:#fff
    style REPORTING fill:#6d2b3d,color:#fff
```

---

## 7. Error Codes & Exit Codes

### 7.1 Process Exit Codes

| Exit Code | Constant | Meaning | Example Trigger |
|---|---|---|---|
| `0` | `EXIT_SUCCESS` | Pipeline completed — all, some, or zero repos processed | Normal completion, even if some repos failed |
| `1` | `EXIT_VALIDATION_ERROR` | CLI argument or environment variable validation failed | Missing `--query` with `--discover=github-search`; invalid `JACCARD_THRESHOLD` |
| `2` | `EXIT_API_ERROR` | Non-recoverable GitHub API error before ingestion begins | HTTP 401 / 403 from GitHub Search API; `GITHUB_TOKEN` rejected |
| `3` | `EXIT_IO_ERROR` | Filesystem I/O error | `--input` file not found; output directory creation failed; DB write failure |

### 7.2 Error Message Conventions

All errors follow a consistent stderr format:

```
[ERROR] <component>: <message>
[ERROR] <component>: <message> — <contextual detail>
```

**Examples:**

```
# Exit 1 — validation
[ERROR] cli: --query is required when --discover=github-search
[ERROR] cli: --date-range start must be ≤ end date (got 2025-02-01:2025-01-01)
[ERROR] cli: --jaccard-threshold must be between 0.0 and 1.0 (got 1.5)
[ERROR] config: Invalid environment variables: GITHUB_TOKEN, JACCARD_THRESHOLD
[ERROR] cli: Input file not found: /path/to/repos.txt

# Exit 2 — API error
[ERROR] github-client: HTTP 401 — bad credentials (check GITHUB_TOKEN)
[ERROR] github-client: HTTP 403 — API rate limit exceeded (no Retry-After header)

# Exit 3 — I/O error
[ERROR] report-writer: Failed to write output/report.json: EACCES permission denied
[ERROR] pipeline: Failed to create output directory: ENOENT no such file or directory
```

### 7.3 Non-Fatal Logged Errors (no exit)

These conditions log at WARN level and continue processing:

| Condition | Log Level | Behavior |
|---|---|---|
| GH Archive hour file returns non-200 | `WARN` | Skip that hour; continue remaining hours |
| `.github/workflows/*.yml` is malformed YAML | `WARN` | Skip that file; continue repo analysis |
| GitHub API returns 500/502/503/504 | `WARN` | Retry up to 3× with exponential backoff |
| Credential scan on non-UTF-8 file | `DEBUG` | Skip file; no error counted |
| Repo has 0 files after tree fetch | `INFO` | Mark as COMPLETED; no FileRecord rows created |
| `--batch-size` clamped to max of 10 | `WARN` | Clamp silently and continue |

### 7.4 Log Event Reference

| Event Key | Level | Fields |
|---|---|---|
| `pipeline.started` | `INFO` | `{ discover, limit, outputDir, resume }` |
| `repository.ingestion.started` | `DEBUG` | `{ repoFullName, repositoryId }` |
| `repository.ingestion.completed` | `INFO` | `{ repoFullName, filesProcessed, clonePairs, credFindings, permScopes }` |
| `repository.ingestion.failed` | `WARN` | `{ repoFullName, error, retryCount }` |
| `credential.scan.finding` | `WARN` | `{ repositoryId, filePath, secretType, lineNumber }` — **never includes matched text** |
| `github.rate_limit.paused` | `WARN` | `{ resetAt, queueDepth, requestsUsed }` |
| `gharchive.download.failed` | `WARN` | `{ url, statusCode }` |
| `pipeline.completed` | `INFO` | `{ totalAnalyzed, totalFailed, durationMs, dbPath, reportPath }` |
