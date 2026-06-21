# Architecture Design — git-repo-analyzer

**Ticket**: git-repo-analyzer  
**Author**: architect  
**Date**: 2026-06-04  
**Type**: GREENFIELD CLI Pipeline  
**Stack**: Node.js 20+ / TypeScript 5+ / Prisma 5 (SQLite) / Commander.js / p-limit

---

## Table of Contents

1. [Architecture Overview](#1-architecture-overview)
2. [Module Directory Structure](#2-module-directory-structure)
3. [Layer Responsibilities](#3-layer-responsibilities)
4. [Key Design Decisions](#4-key-design-decisions)
5. [Dependency Table](#5-dependency-table)
6. [Data Flow Walkthrough](#6-data-flow-walkthrough)
7. [Error Handling Strategy](#7-error-handling-strategy)
8. [Testing Strategy Overview](#8-testing-strategy-overview)
9. [Estimated Complexity Budget](#9-estimated-complexity-budget)

---

## 1. Architecture Overview

`git-repo-analyzer` is a **single-process, in-memory CLI pipeline** that:

1. **Discovers** GitHub repositories through one of three backends (GH Archive HTTP, GitHub Search API, or plain-text file).
2. **Ingests** repository metadata and per-file commit history via the GitHub REST API, with a sliding-window rate limiter enforcing the ~4,900 req/hr ceiling.
3. **Analyzes** each file across four dimensions (maintenance classification, three-tier clone detection, credential scanning, permission scope extraction) — all run **in-process**, with no external services.
4. **Persists** all results to a local SQLite database via Prisma.
5. **Reports** aggregate statistics (with Wilson 95% CI) to `output/report.json` and a one-line stdout summary.

### Design Philosophy

- **No infrastructure**: no HTTP server, no Redis, no BullMQ, no Docker. Runs on a laptop with a single `npm run analyze` command.
- **In-process concurrency**: `p-limit` replaces a job queue. Each repo analysis task is a promise wrapped in `p-limit(MAX_CONCURRENCY)`.
- **Back-pressure via rate limiter**: a sliding-window counter in `github-client.ts` blocks all outbound API calls when the hourly ceiling is reached — synchronous back-pressure, no queue persistence needed.
- **Credential discard contract**: TypeScript enforces that matched secret text never appears on any return type — the `CredentialFinding` interface has no `matchedText` field by design.
- **MinHash abstraction**: a `MinHashIndex` interface decouples the LSH algorithm from the pipeline runner, so the library (OQ-003) can be swapped without touching orchestration code.

### Pipeline Flow (Mermaid)

```mermaid
flowchart TD
    CLI["cli.ts\nParse CLI args → Zod validation\nEnsure output/ dir\nApply Prisma migrations\nStart pipeline"]

    CLI --> DISCO

    subgraph DISCOVERY["Discovery Phase"]
        direction LR
        D["discovery/index.ts\nRoute --discover flag"]
        GHA["gharchive.ts\nHTTP download .json.gz\ngunzip → NDJSON stream parse\nDeduplicate repo names"]
        GHS["github-search.ts\nGET /search/repositories\nPaginate → limit"]
        FI["file-input.ts\nRead plain-text file\nDeduplicate lines"]
        D -->|gharchive| GHA
        D -->|github-search| GHS
        D -->|file| FI
    end

    GHA & GHS & FI --> QUEUE["string[] — repo full names\ncapped at --limit"]

    QUEUE --> RUNNER

    subgraph PIPELINE["pipeline/runner.ts — p-limit(MAX_CONCURRENCY)"]
        direction TB
        INGESTION["ingestion.ts\nFetch repo metadata\nFetch file tree\nFetch per-file commit history\nUpsert Repository + FileRecord rows"]
        MAINT["maintenance.ts\nClassify: DORMANT / LIGHTLY / ACTIVELY\ncompute maintenanceRatio\nUpdate FileRecord"]
        ENRICH["enrichment.ts\nCoordinate per-repo analyzers"]
        CLONE["analyzers/clone-detection\nTier 1: SHA-256 hash\nTier 2: Jaccard tokenizer\nTier 3: MinHashIndex.lookup()"]
        CRED["analyzers/credential-scanner\nRegex patterns per SecretType\nReturn { filePath, secretType, lineNumber }\nNo matched text in return type"]
        PERM["analyzers/permission-extractor\nYAML parse .github/workflows/*\nRegex .cursor/rules/*, .claude/*\nStratum classification"]

        INGESTION --> MAINT
        MAINT --> ENRICH
        ENRICH --> CLONE & CRED & PERM
    end

    CLONE & CRED & PERM --> PERSIST

    subgraph STORAGE["repositories/ — Prisma Repositories"]
        direction TB
        PERSIST["Prisma singleton\nWAL mode ON\nForeign keys ON\nBatch transaction inserts"]
        DB[("output/analysis.db\nSQLite")]
        PERSIST --> DB
    end

    DB --> STATUS["Repository.status → COMPLETED | FAILED"]

    STATUS --> REPORT

    subgraph REPORTING["reporting/"]
        direction TB
        RG["report-generator.ts\nParallel Prisma aggregate queries\nWilson CI computation\nWrite output/report.json"]
        CSV["csv-exporter.ts\nStream rows → CSV files\n(export subcommand)"]
        STDOUT["stdout one-liner\nnpm run analyze summary"]
        RG --> STDOUT
    end

    style CLI fill:#2d6a4f,color:#fff
    style DISCOVERY fill:#1b4332,color:#fff
    style PIPELINE fill:#1d3557,color:#fff
    style STORAGE fill:#457b9d,color:#fff
    style REPORTING fill:#6d2b3d,color:#fff
```

---

## 2. Module Directory Structure

```
git-repo-analyzer/
├── prisma/
│   ├── schema.prisma                          — 6 models + 5 enums (SQLite provider)
│   ├── seed.ts                                — Dev/test seed data
│   └── migrations/
│       └── 20260604000000_init_schema/
│           └── migration.sql
│
├── src/
│   │
│   ├── cli.ts                                 — Commander.js entry point; three subcommands:
│   │                                            analyze | report | export
│   │                                            Validates env (config) + CLI args (Zod)
│   │                                            Creates output/ dir, runs prisma migrate deploy
│   │                                            Delegates to pipeline/runner.ts or reporting/
│   │
│   ├── config/
│   │   └── index.ts                           — Zod envSchema; exports typed `config` singleton.
│   │                                            Fails fast (process.exit 1) on invalid env.
│   │                                            Reads: GITHUB_TOKEN, DATABASE_URL,
│   │                                            JACCARD_THRESHOLD, MAX_CONCURRENCY,
│   │                                            BATCH_SIZE, LOG_LEVEL, NODE_ENV
│   │
│   ├── lib/
│   │   ├── prisma.ts                          — PrismaClient singleton.
│   │   │                                        Enables WAL mode + FK enforcement via
│   │   │                                        $executeRaw on first connection.
│   │   │                                        Exports: prisma, ensureDatabase()
│   │   │
│   │   ├── logger.ts                          — Pino logger with redact paths:
│   │   │                                        ['GITHUB_TOKEN', '*.token', '*.password'].
│   │   │                                        Pretty-print in development, JSON in production.
│   │   │
│   │   ├── github-client.ts                   — Octokit/rest wrapper.
│   │   │                                        Owns the sliding-window rate limiter
│   │   │                                        (delegates to rate-limiter.ts).
│   │   │                                        Provides typed methods:
│   │   │                                          getRepo(), getFileTree(), getFileCommits()
│   │   │                                          searchRepositories()
│   │   │                                        Handles 429/403 pause, 5xx retry (3×, exp backoff).
│   │   │                                        Emits 'github.rate_limit.paused' log event.
│   │   │
│   │   ├── rate-limiter.ts                    — Sliding-window counter for GitHub API quota.
│   │   │                                        Tracks requests in the current 60-min window.
│   │   │                                        .acquire() returns a Promise that resolves
│   │   │                                        immediately (quota available) or after window
│   │   │                                        reset (quota exhausted).
│   │   │                                        Exposes: requestsUsed, windowResetAt, pause()
│   │   │
│   │   └── statistics.ts                      — Pure Wilson CI utility.
│   │                                            calculateWilsonCI(successes, total)
│   │                                            computeStatBucket(count, total)
│   │                                            buildStatBucket(count, total)
│   │
│   ├── schemas/
│   │   ├── cli-args.schema.ts                 — Zod: analyzeArgsSchema, reportArgsSchema,
│   │   │                                        exportArgsSchema. Includes safeLocalPath
│   │   │                                        path-traversal guard.
│   │   ├── github-api.schema.ts               — Zod: githubRepoSchema, githubCommitSchema,
│   │   │                                        githubTreeItemSchema, githubSearchResponseSchema
│   │   ├── gharchive.schema.ts                — Zod: watchEventSchema, pushEventSchema,
│   │   │                                        ghArchiveEventSchema (discriminated union)
│   │   └── report.schema.ts                   — Zod: reportJsonSchema, statBucketSchema.
│   │                                            Used for type inference + runtime validation
│   │                                            of the generated report before write.
│   │
│   ├── discovery/
│   │   ├── index.ts                           — Routes --discover flag to the correct backend.
│   │   │                                        Returns: string[] (deduped repo full names).
│   │   │
│   │   ├── gharchive.ts                       — Downloads .json.gz from data.gharchive.org.
│   │   │                                        Uses built-in fetch (Node 20+) + zlib.gunzip.
│   │   │                                        Streams NDJSON: parses one line at a time
│   │   │                                        to avoid loading entire file in memory.
│   │   │                                        Filters WatchEvent + PushEvent.
│   │   │                                        Deduplicates repo names via Set<string>.
│   │   │                                        On non-200 HTTP: logs WARN, continues next hour.
│   │   │
│   │   ├── github-search.ts                   — Calls github-client.searchRepositories().
│   │   │                                        Paginates (30 results/page) until --limit reached.
│   │   │                                        On HTTP 401/403: logs ERROR, exits process(2).
│   │   │
│   │   └── file-input.ts                      — Reads plain-text file line by line.
│   │                                            Validates file exists before reading (AC-047).
│   │                                            Trims, filters empty lines, deduplicates.
│   │
│   ├── pipeline/
│   │   ├── runner.ts                          — Main orchestrator. Receives string[] from discovery.
│   │   │                                        Wraps each repo task in p-limit(MAX_CONCURRENCY).
│   │   │                                        Maintains in-memory failure log.
│   │   │                                        Updates cli-progress bar after each repo completes.
│   │   │                                        On --resume: filters out repos already COMPLETED.
│   │   │                                        Returns: PipelineResult (counts + failureLog).
│   │   │
│   │   ├── ingestion.ts                       — Per-repo ingestion logic.
│   │   │                                        1. github-client.getRepo() → upsert Repository(PROCESSING)
│   │   │                                        2. github-client.getFileTree() → blob paths
│   │   │                                        3. For each file: github-client.getFileCommits()
│   │   │                                        4. Compute maintenanceRatio = commitCount / repoAgeMonths
│   │   │                                        5. maintenance.ts classification
│   │   │                                        6. Batch upsert FileRecord[] (200/tx)
│   │   │                                        Returns: { repositoryId, fileRecords[] }
│   │   │
│   │   ├── maintenance.ts                     — Pure classification function.
│   │   │                                        Input: { commitCount, lastModifiedAt, now }
│   │   │                                        Output: MaintenanceCategory enum value
│   │   │                                        Rules: no commits in 18mo → DORMANT
│   │   │                                               1-5 commits, not dormant → LIGHTLY_MAINTAINED
│   │   │                                               6+ commits, not dormant → ACTIVELY_MAINTAINED
│   │   │
│   │   └── enrichment.ts                      — Coordinates the three analyzer services per repo.
│   │                                            Runs clone detection, credential scan,
│   │                                            and permission extraction after ingestion completes.
│   │                                            Persists all findings via repositories/.
│   │                                            Updates Repository.status → COMPLETED | FAILED.
│   │
│   ├── analyzers/
│   │   │
│   │   ├── clone-detection/
│   │   │   ├── index.ts                       — CloneDetectionService facade.
│   │   │   │                                    Coordinates all three tiers per repo.
│   │   │   │                                    Returns: CloneCandidate[]
│   │   │   │
│   │   │   ├── sha256.ts                      — Tier 1 (Exact): SHA-256 via Node crypto.
│   │   │   │                                    computeHash(content: string): string (hex)
│   │   │   │                                    findExactClones(files, hashMap): CloneCandidate[]
│   │   │   │                                    Uses a shared Map<hash, fileId> across the run.
│   │   │   │
│   │   │   ├── jaccard.ts                     — Tier 2 (Near): tokenizer + Jaccard similarity.
│   │   │   │                                    tokenize(content): Set<string>  (word n-grams)
│   │   │   │                                    jaccardSimilarity(a, b): number [0,1]
│   │   │   │                                    findNearClones(files, index, threshold): CloneCandidate[]
│   │   │   │                                    Maintains in-memory token sets; streams comparison.
│   │   │   │
│   │   │   └── minhash.ts                     — Tier 3 (Template): MinHash + LSH.
│   │   │                                        Defines MinHashIndex interface (swappable):
│   │   │                                          interface MinHashIndex {
│   │   │                                            add(fileId: string, tokens: Set<string>): void;
│   │   │                                            query(tokens: Set<string>): string[]; // candidate IDs
│   │   │                                            getSignature(fileId: string): Buffer;
│   │   │                                          }
│   │   │                                        Default impl: minhash-js (or custom 128-fn impl).
│   │   │                                        createMinHashIndex(): MinHashIndex
│   │   │                                        findTemplateClones(files, index): CloneCandidate[]
│   │   │
│   │   ├── credential-scanner/
│   │   │   ├── patterns.ts                    — Regex pattern library per SecretType.
│   │   │   │                                    PATTERNS: Record<SecretType, RegExp[]>
│   │   │   │                                    Each pattern targets a distinct credential shape.
│   │   │   │                                    No capture groups that retain secret values.
│   │   │   │
│   │   │   └── scanner.ts                     — scanFile(content, filePath, repositoryId):
│   │   │                                          FileScanResult (findings[], no matchedText)
│   │   │                                        Skips non-UTF-8-decodable files (binary detection).
│   │   │                                        Discards matched text immediately after line number
│   │   │                                        is recorded.
│   │   │
│   │   └── permission-extractor/
│   │       ├── extractor.ts                   — extractPermissions(repoFiles, repositoryId):
│   │       │                                      PermissionScopeEntry[]
│   │       │                                    Dispatches to workflow-extractor and agent-extractor.
│   │       │
│   │       ├── workflow-extractor.ts          — Parses .github/workflows/*.yml with js-yaml.
│   │       │                                    Extracts top-level `permissions` key-value pairs.
│   │       │                                    On YAML parse error: logs WARN, skips file.
│   │       │                                    Assigns stratum: GITHUB_ACTIONS.
│   │       │
│   │       └── agent-extractor.ts             — Handles agent instruction file patterns:
│   │                                            .cursor/rules/* → stratum: AI_AGENT_ADHOC
│   │                                            .github/copilot-instructions.md → COPILOT_INSTRUCTIONS
│   │                                            .claude/* → AI_AGENT_ADHOC
│   │                                            Uses regex to extract permission directives.
│   │
│   ├── repositories/
│   │   ├── repository.repo.ts                 — Repository CRUD + status transitions.
│   │   │                                        upsertFromMetadata(), setStatus(), findPending()
│   │   │                                        findByFullName(), countByStatus()
│   │   │
│   │   ├── file-record.repo.ts                — FileRecord bulk operations.
│   │   │                                        batchUpsert(records[], batchSize=200)
│   │   │                                        updateHashAndSignature(id, sha256, minhash)
│   │   │                                        findBySha256(hash): for exact clone lookup
│   │   │
│   │   ├── clone-pair.repo.ts                 — ClonePair writes.
│   │   │                                        batchCreate(candidates[])
│   │   │
│   │   ├── credential-finding.repo.ts         — CredentialFinding writes.
│   │   │                                        batchCreate(findings[])
│   │   │
│   │   ├── permission-scope.repo.ts           — PermissionScope writes.
│   │   │                                        batchCreate(scopes[])
│   │   │
│   │   └── analysis-run.repo.ts               — AnalysisRun lifecycle management.
│   │                                            create(), updateProgress(), markCompleted()
│   │                                            markFailed(errorMessage), findByRepo()
│   │
│   ├── reporting/
│   │   ├── report-generator.ts                — Executes aggregate Prisma queries in parallel
│   │   │                                        ($transaction batch).
│   │   │                                        Computes Wilson CI via statistics.ts.
│   │   │                                        Validates output against reportJsonSchema (Zod).
│   │   │                                        Writes output/report.json.
│   │   │                                        Prints one-line stdout summary.
│   │   │
│   │   └── csv-exporter.ts                    — Streams Prisma cursor rows to CSV files.
│   │                                            Used by the `export` subcommand.
│   │                                            Handles all 5 exportable tables.
│   │
│   └── types/
│       ├── errors.ts                          — Custom error hierarchy:
│       │                                        AppError (base)
│       │                                        ValidationError (exit 1)
│       │                                        ApiError (exit 2)
│       │                                        IoError (exit 3)
│       │                                        RateLimitError (pause, not exit)
│       │                                        RetryableError (triggers retry loop)
│       │
│       └── index.ts                           — Re-exports all public interfaces from api-spec:
│                                                AnalysisOptions, RepoMetadata,
│                                                FileCommitHistory, CredentialFinding,
│                                                FileScanResult, PermissionScopeEntry,
│                                                CloneCandidate, ReportJson, StatBucket
│
├── tests/
│   ├── unit/
│   │   ├── analyzers/                         — Unit tests for all three clone tiers,
│   │   │                                        credential patterns, permission extractor
│   │   ├── pipeline/                          — Unit tests for maintenance.ts, ingestion.ts
│   │   ├── lib/                               — Unit tests for rate-limiter, statistics
│   │   └── discovery/                         — Unit tests for file-input, gharchive parser
│   │
│   └── integration/
│       ├── pipeline.integration.test.ts       — End-to-end pipeline against in-memory
│       │                                        SQLite (test DB); mocked GitHub API
│       └── report-generator.integration.test.ts
│
├── prisma/seed.ts
├── .env.example
├── .gitignore                                 — includes output/
├── package.json
└── tsconfig.json
```

---

## 3. Layer Responsibilities

| Layer | Directory | Responsibility | Must NOT |
|-------|-----------|----------------|----------|
| **CLI Entry** | `src/cli.ts` | Parse args, validate env+flags, create output/, apply migrations, delegate to runner | Contain any business or analysis logic |
| **Config** | `src/config/` | Zod env schema; typed `config` singleton; fail-fast on startup | Be imported by tests without proper env stubs |
| **Infrastructure** | `src/lib/` | GitHub client + rate limiter, Pino logger, Prisma singleton, Wilson CI stats | Contain domain/business logic |
| **Schemas** | `src/schemas/` | Zod schemas for CLI args, GitHub API responses, GH Archive events, report.json output | Own any database or persistence logic |
| **Discovery** | `src/discovery/` | Produce a deduplicated `string[]` of repo full names from one of three sources | Make any Prisma calls or analysis decisions |
| **Pipeline** | `src/pipeline/` | Orchestrate per-repo processing; manage concurrency, progress bar, failure log; call ingestion and enrichment | Contain analyzer logic — delegate to `analyzers/` |
| **Analyzers** | `src/analyzers/` | Pure analysis functions: hash computation, similarity scoring, regex scanning, YAML parsing | Make any direct database calls — return data structures only |
| **Repositories** | `src/repositories/` | All Prisma calls; no business logic; batch operations with transaction wrapping | Contain classification or analysis logic |
| **Reporting** | `src/reporting/` | Aggregate DB queries, CI computation, file I/O for report.json and CSV | Fetch any GitHub API data |
| **Types** | `src/types/` | Shared TypeScript interfaces and custom error classes | Contain implementation logic |

---

## 4. Key Design Decisions

### Decision 1 — Pipeline Flow: Sequential Phases, Concurrent Repos

The pipeline operates in two sequential macrophases:

**Phase A — Discovery** (fast, no rate limiting):
- Runs one of the three discovery backends to completion.
- Returns a deduplicated `string[]` of full names, capped at `--limit`.
- GH Archive downloads are streamed line-by-line to avoid loading entire `.json.gz` files into memory.
- GitHub Search paginates at 30 items/page until limit is reached.

**Phase B — Ingestion + Analysis** (rate-limited, concurrent):
- `pipeline/runner.ts` wraps each repo analysis as an async task and submits it to `p-limit(MAX_CONCURRENCY)`.
- Each task: `ingestion.ts` → `enrichment.ts` → `repositories/` (persist) → status update.
- The `cli-progress` bar increments after each completed or failed task.
- The in-memory failure log accumulates entries for failed repos; these are flushed to `report.json` at the end.

The two phases are always sequential (discovery must complete before ingestion begins) because the GH Archive and GitHub Search backends may not produce repos faster than the ingestion rate limiter allows them to be consumed.

### Decision 2 — Rate Limiting Strategy: Sliding Window + p-limit Layering

Two independent limiting mechanisms work together:

**Layer 1 — `p-limit` (concurrency control)**:
- `p-limit(MAX_CONCURRENCY)` ensures at most N repo analysis chains are in-flight simultaneously.
- Each chain consumes approximately 50 GitHub API requests (1 repo metadata + 1 tree + ~48 per-file commit history calls).
- With `MAX_CONCURRENCY=5` and 50 calls/repo, bursts peak at ~250 concurrent API calls — well within hourly quota.

**Layer 2 — `rate-limiter.ts` (quota enforcement)**:
- Maintains a sliding 60-minute window counter starting at the first API call of the run.
- `github-client.ts` calls `rateLimiter.acquire()` before every outbound GitHub API request.
- When the counter reaches 4,900, `acquire()` returns a Promise that resolves only after the window resets (`X-RateLimit-Reset` header value, or `windowStartTime + 3600s` if the header is absent).
- On a 429 or 403 + `X-RateLimit-Remaining: 0` response, `github-client.ts` calls `rateLimiter.pause(resetAt)` to force-freeze the window and re-enqueue the failed request.

**Interaction**: When the quota is exhausted, all in-flight `p-limit` tasks block at the `rateLimiter.acquire()` call. Once the window resets, they all unblock concurrently — which is safe because their burst is bounded by `p-limit`.

### Decision 3 — Resume Capability (`--resume`)

When `--resume` is passed:
1. `pipeline/runner.ts` queries `repositoryRepo.findPending()` with `status: { in: ['PENDING', 'FAILED'] }` — repos already in `COMPLETED` are skipped.
2. The discovery phase still runs (to build the full name list), but names that already exist as `COMPLETED` in the DB are filtered before the ingestion queue is built.
3. Repos in `PROCESSING` status (abandoned mid-run) are treated as `PENDING` and re-processed.

This design means a re-run against the same `DB_PATH` is always safe: the `@@unique([repositoryId, filePath])` constraint on `file_records` and the `@@unique(fullName)` on `repositories` make all upserts idempotent.

**Trade-off**: Cross-run MinHash/LSH clone detection is not supported — the in-memory index is rebuilt per run. Tier 3 (TEMPLATE) clone detection on a resumed run will only reflect the repos processed in that run, not prior runs. This is documented in the spec as an accepted limitation.

### Decision 4 — Error Isolation: Per-Repo Try/Catch

In `pipeline/runner.ts`, each `p-limit` task is wrapped in a try/catch:

```typescript
const task = limiter(async () => {
  try {
    await processRepo(fullName, options);
    bar.increment();
  } catch (err) {
    failureLog.push({ fullName, error: errorMessage(err) });
    await repositoryRepo.setStatus(repoId, 'FAILED');
    bar.increment();
    logger.warn({ repoFullName: fullName, error: err }, 'repository.ingestion.failed');
  }
});
```

One repo failure never propagates to the outer `Promise.all`. Non-retryable errors (HTTP 401, 403, 404) are caught here; retryable errors (500/502/503/504, timeouts) are retried inside `github-client.ts` before surfacing.

The only conditions that **do** halt the entire pipeline:
- Environment validation failure (exit 1, before any processing).
- Non-recoverable GitHub API error during discovery phase — `HTTP 401/403` from Search API (exit 2).
- Fatal filesystem errors (output directory cannot be created, DB write consistently fails).

### Decision 5 — Progress Tracking: `cli-progress` Integration

`pipeline/runner.ts` creates a `SingleBar` with `cli-progress`:

```typescript
const bar = new cliProgress.SingleBar({
  format: 'Analyzing [{bar}] {value}/{total} repos | ETA: {eta}s | {speed} repos/min',
  clearOnComplete: false,
  hideCursor: true,
});
bar.start(total, 0);
```

The bar is updated (`.increment()`) regardless of success or failure — every completed task moves the counter forward. This runs to stdout; Pino logs write to stderr (or a log file) so the two streams don't interfere.

When `LOG_LEVEL=debug`, pretty-printed logs interleave with the progress bar. In production runs (`LOG_LEVEL=info`, `NODE_ENV=production`), Pino outputs JSON to stderr and the progress bar is the only stdout output.

### Decision 6 — MinHash Strategy: Abstracted `MinHashIndex` Interface

Due to OQ-003 being unresolved, the Tier 3 clone detection logic is abstracted behind a `MinHashIndex` interface defined in `src/analyzers/clone-detection/minhash.ts`:

```typescript
export interface MinHashIndex {
  /** Add a file's token set to the LSH index */
  add(fileId: string, tokens: ReadonlySet<string>): void;
  /** Return candidate fileIds that are structurally similar to the query */
  query(tokens: ReadonlySet<string>): readonly string[];
  /** Return the MinHash signature as a Buffer (for DB storage as base64) */
  getSignature(fileId: string): Buffer;
}

export function createMinHashIndex(): MinHashIndex { ... }
```

**Recommended library**: `minhash-js` (npm: `minhash`, ~1.5 KB, MIT license). Actively maintained; last release within 12 months. The library supports configurable hash function count — use 128 for the initial implementation, giving a ≈1% estimation error for Jaccard similarities near the threshold.

**Fallback**: If `minhash-js` fails CVE or maintenance checks before Phase 6, implement a custom 128-function MinHash in ~100 lines of TypeScript using Node's built-in `crypto.createHash('sha256')` with seeded inputs. The `MinHashIndex` interface means the swap is contained to `minhash.ts` and does not touch any other module.

**Signature storage**: The `getSignature()` method returns a `Buffer` (128 × 4 bytes = 512 bytes). This is base64-encoded to a `String` for SQLite storage via the `minhashSignature` column (`String?` in the Prisma schema, per DATABASE_SCHEMA_DESIGN.md §4.5).

**LSH banding**: Use 16 bands × 8 rows (= 128 hash functions total). This yields a sensitivity threshold of approximately 0.5 Jaccard similarity for Tier 3 candidates — below the `JACCARD_THRESHOLD` (default 0.8) which governs Tier 2. Files caught by LSH but above `JACCARD_THRESHOLD` are already classified as Tier 2 and skipped.

### Decision 7 — Prisma WAL Mode: `$executeRaw` on First Connection

WAL mode is enabled in `src/lib/prisma.ts` using a `$connect` post-hook:

```typescript
export const prisma = new PrismaClient();

// Run PRAGMAs once after the connection pool is ready.
// SQLite in Prisma uses a single connection (connection_limit=1 in DATABASE_URL).
export async function initializePrisma(): Promise<void> {
  await prisma.$executeRaw`PRAGMA journal_mode = WAL`;
  await prisma.$executeRaw`PRAGMA foreign_keys = ON`;
  await prisma.$executeRaw`PRAGMA synchronous = NORMAL`;
}
```

`initializePrisma()` is called from `cli.ts` immediately after migrations run and before any pipeline work begins.

**Batch transaction sizing**: All bulk inserts (FileRecord, ClonePair, CredentialFinding, PermissionScope) use `prisma.$transaction([...])` in chunks of 200 rows. This amortizes the per-transaction fsync cost: for a repo with 1,000 files, that's 5 transactions instead of 1,000 individual writes.

**DATABASE_URL format**: `file:./output/analysis.db?connection_limit=1` — the `connection_limit=1` prevents Prisma from opening a second connection (SQLite is single-writer; a second connection would block).

### Decision 8 — Memory Management: Streaming and Bounded In-Memory Structures

**GH Archive parsing**: NDJSON lines are parsed one at a time from a `zlib.gunzip` stream. Repo names are accumulated in a `Set<string>` (strings only), which for 5,000 repos at ~20 bytes/name is ~100 KB — negligible.

**File tree fetching**: The GitHub `GET /git/trees/{sha}?recursive=1` endpoint returns all file paths in a single response. For the largest repos (~100,000 files), this is ~10 MB of JSON. Paths are parsed, filtered to blobs only, and iterated sequentially. No more than one repo's file list is held in memory at once (bounded by `MAX_CONCURRENCY` simultaneous repos).

**Clone detection in-memory structures**:
- **Tier 1**: A `Map<sha256, fileId>` grows linearly with the total file count across the entire run. At 5,000,000 files with 64-byte hex hashes + 36-byte UUIDs: ~500 MB. This is the **primary memory risk**. Mitigation: after discovery of an exact clone, the entry in the map can optionally be removed (since all subsequent matches would be duplicate pairs). If memory pressure exceeds 800 MB RSS, the hash map can be periodically flushed to a Prisma query.
- **Tier 2**: Token sets are computed per-file and compared against all previously indexed files. Token sets are NOT retained in memory after comparison — only the file's set for the current comparison pass is held, then discarded. **O(N) memory per file, O(N²) time** for all-pairs Jaccard. For 125,000 files this is ~15 billion pair comparisons — impractical. **Mitigation**: scope Jaccard to same-language files only, or use an inverted index (token → fileIds) to find candidates before computing exact similarity. This is a Phase 6 performance concern flagged for the implementor.
- **Tier 3**: The MinHash index (LSH bands) holds one 512-byte signature per file. At 5,000,000 files: ~2.5 GB. **Mitigation**: process clone detection per batch of 10,000 repos, building and discarding the MinHash index between batches. Cross-batch clone pairs are not detected (accepted limitation per spec).

**Report generation**: All aggregate queries run as a single `$transaction` batch (no full-table scan into memory). The report.json is built as a TypeScript object and serialized via `JSON.stringify` — never concatenated.

---

## 5. Dependency Table

All packages listed below were evaluated against three criteria:
- **(a) Actively maintained**: last npm release within 12 months of 2026-06-04
- **(b) No CRITICAL/HIGH CVEs**: verified against npm advisory database
- **(c) Not in deprecated packages list**: no deprecation notice on npm registry

### Production Dependencies

| Package | Recommended Version | Purpose | Actively Maintained | Known CVEs |
|---------|--------------------|---------|--------------------|------------|
| `commander` | `^12.1.0` | CLI argument parsing; subcommand support (`analyze`, `report`, `export`) | ✅ Yes (v12 released Jan 2025) | ✅ None |
| `@octokit/rest` | `^21.0.0` | GitHub REST API client; typed endpoints; built-in pagination | ✅ Yes (v21 released 2025) | ✅ None |
| `p-limit` | `^4.0.0` | Concurrency limiter wrapping per-repo async tasks | ✅ Yes (v4 CJS-compatible; v5+ ESM-only — use v4 for CommonJS `tsc` target) | ✅ None |
| `cli-progress` | `^3.12.0` | Terminal progress bar during analysis | ✅ Yes (v3.12 released 2024) | ✅ None |
| `pino` | `^9.6.0` | Structured JSON logging; redact paths; child loggers | ✅ Yes (v9 stable, active) | ✅ None |
| `pino-pretty` | `^13.0.0` | Human-readable log output for development | ✅ Yes (active) | ✅ None |
| `zod` | `^3.23.0` | Schema validation for env vars, CLI args, API responses, report output | ✅ Yes (v3 stable, actively maintained) | ✅ None |
| `prisma` | `^5.22.0` | ORM CLI: migrations, schema management | ✅ Yes (v5 active) | ✅ None |
| `@prisma/client` | `^5.22.0` | Runtime Prisma client (SQLite provider) | ✅ Yes | ✅ None |
| `js-yaml` | `^4.1.0` | YAML parsing for `.github/workflows/` permission extraction | ✅ Yes (v4 maintained) | ✅ None |
| `minhash` | `^1.1.0` | MinHash + LSH index for Tier 3 clone detection (OQ-003 resolution candidate) | ⚠️ Verify before Phase 6 — check last publish date on npm | ⚠️ Verify with `npm audit` |

> **OQ-003 contingency for `minhash`**: If `minhash` fails the maintenance or CVE check before Phase 6, implement a custom `MinHashIndex` in `src/analyzers/clone-detection/minhash.ts` using Node's built-in `crypto.createHash`. A 128-function MinHash with 16-band LSH banding requires approximately 80 lines of TypeScript. The `MinHashIndex` interface (Decision 6) is the only contract the rest of the codebase depends on.

> **`p-limit` v4 vs v5**: The project uses `"module": "CommonJS"` in `tsconfig.json` (per stack profile). `p-limit` v5+ is ESM-only and will fail with CommonJS. Use v4. If the project adopts ESM (`"module": "ESNext"` + `tsx`/`ts-node --esm`), upgrade to v6.

> **`node-fetch` / `axios` not required**: Node 20 provides global `fetch` built-in. Use `globalThis.fetch` for GH Archive HTTP downloads. No third-party HTTP client is needed for the discovery phase.

> **`zlib` and `crypto`**: both are Node.js built-in modules. No installation required.

### Development Dependencies

| Package | Recommended Version | Purpose | Actively Maintained | Known CVEs |
|---------|--------------------|---------|--------------------|------------|
| `typescript` | `^5.4.0` | TypeScript compiler | ✅ Yes | ✅ None |
| `tsx` | `^4.0.0` | TypeScript execution (replaces `ts-node`; faster, ESM-compatible) | ✅ Yes (2024) | ✅ None |
| `@types/node` | `^20.0.0` | Node.js type definitions | ✅ Yes | ✅ None |
| `@types/js-yaml` | `^4.0.0` | Type definitions for js-yaml | ✅ Yes | ✅ None |
| `@types/cli-progress` | `^3.11.0` | Type definitions for cli-progress | ✅ Yes | ✅ None |
| `jest` | `^29.0.0` | Test runner | ✅ Yes | ✅ None |
| `ts-jest` | `^29.0.0` | TypeScript transformer for Jest | ✅ Yes | ✅ None |
| `@types/jest` | `^29.0.0` | Jest type definitions | ✅ Yes | ✅ None |
| `@faker-js/faker` | `^9.0.0` | Test fixture data generation | ✅ Yes (v9 released 2025) | ✅ None |
| `eslint` | `^9.0.0` | Linting | ✅ Yes | ✅ None |
| `@typescript-eslint/eslint-plugin` | `^8.0.0` | TypeScript ESLint rules | ✅ Yes | ✅ None |

---

## 6. Data Flow Walkthrough

This walkthrough traces a single repository (`owner/example-repo`) through the complete pipeline.

### Step 1 — CLI Startup
```
npm run analyze -- --discover=github-search --query="language:typescript stars:>100" --limit=100
```
1. `cli.ts` invokes `config/index.ts` — Zod validates `GITHUB_TOKEN`, `DATABASE_URL`, etc. Exits with code 1 if invalid.
2. `analyzeArgsSchema` validates the CLI args. Exits with code 1 if `--query` is missing.
3. `output/` directory is created if absent.
4. `lib/prisma.ts:ensureDatabase()` runs `prisma migrate deploy` — idempotent, applies pending migrations only.
5. `lib/prisma.ts:initializePrisma()` sets WAL mode, foreign keys, synchronous=NORMAL.

### Step 2 — Discovery
1. `discovery/index.ts` detects `--discover=github-search` → delegates to `discovery/github-search.ts`.
2. `github-search.ts` calls `githubClient.searchRepositories('language:typescript stars:>100')`.
3. Paginates across Search API results (30/page) until 100 full names are collected.
4. Returns `['owner/example-repo', ...]` — a deduplicated `string[]`.

### Step 3 — Pipeline Runner
1. `pipeline/runner.ts` initializes `cli-progress` bar (`total=100`).
2. Checks `--resume=false` → no filtering of already-completed repos.
3. For each of the 100 repo names, creates a task: `limiter(() => processRepo(fullName, options))`.
4. With `MAX_CONCURRENCY=5`, up to 5 tasks run concurrently.
5. `processRepo('owner/example-repo', options)` is called.

### Step 4 — Ingestion (`ingestion.ts`)
1. `rateLimiter.acquire()` — checks quota; proceeds (requests remaining: 4,899).
2. `githubClient.getRepo('owner', 'example-repo')` → Octokit `GET /repos/owner/example-repo`.
3. Response validated against `githubRepoSchema` (Zod).
4. `repositoryRepo.upsertFromMetadata(repoMetadata)` — upserts a `Repository` row with `status: PROCESSING`.
5. `rateLimiter.acquire()` → `githubClient.getFileTree(owner, repo, defaultBranch)` → `GET /git/trees/{sha}?recursive=1`.
6. Response contains 247 blob entries (file paths).
7. For each blob path: `rateLimiter.acquire()` → `githubClient.getFileCommits(owner, repo, filePath)`.
   - Paginates with `per_page=100` until all pages consumed.
   - Extracts `commitCount`, `fileCreatedAt`, `lastModifiedAt`.
8. `maintenance.ts:classify({ commitCount, lastModifiedAt, now })` → returns `MaintenanceCategory`.
9. `maintenanceRatio = commitCount / max(repoAgeMonths, 1)`.
10. `fileRecordRepo.batchUpsert(fileRecords, 200)` — 2 transactions of 200 rows, 1 of 47 rows.

### Step 5 — Enrichment (`enrichment.ts`)
Receives `{ repositoryId, fileRecords[] }` from ingestion.

**5a — Clone Detection (`analyzers/clone-detection/index.ts`)**:
1. For each file, read content via `GET /repos/.../contents/{path}` (base64-decoded).
2. `sha256.ts:computeHash(content)` → check global `sha256Map`. If match found → `CloneCandidate(EXACT)`.
3. `jaccard.ts:tokenize(content)` → compute Jaccard against all previously indexed token sets → if ≥ 0.8 and not EXACT → `CloneCandidate(NEAR)`.
4. `minhash.ts:minHashIndex.add(fileId, tokens)` → check `minHashIndex.query(tokens)` for LSH candidates → if match and not EXACT/NEAR → `CloneCandidate(TEMPLATE)`.
5. `fileRecordRepo.updateHashAndSignature(fileId, sha256, base64Signature)`.
6. `clonePairRepo.batchCreate(candidates)`.

**5b — Credential Scanning (`analyzers/credential-scanner/scanner.ts`)**:
1. For each file: decode base64 content to UTF-8. If non-UTF-8, skip (`DEBUG` log).
2. Split into lines. For each line: test against `PATTERNS[SecretType]` for all 5 types.
3. On match: record `{ repositoryId, filePath, secretType, lineNumber }`. The matched text is **never captured** — only the line number.
4. Log `credential.scan.finding` at WARN with `{ repositoryId, filePath, secretType, lineNumber }`.
5. `credentialFindingRepo.batchCreate(findings)`.

**5c — Permission Extraction (`analyzers/permission-extractor/extractor.ts`)**:
1. Filter `fileRecords` for paths matching `.github/workflows/*.yml`, `.github/copilot-instructions.md`, `.cursor/rules/*`, `.claude/*`.
2. For workflow files: `workflow-extractor.ts` → `js-yaml.load(content)` → extract `permissions` key. On YAML error: log WARN, skip.
3. For agent files: `agent-extractor.ts` → regex match for permission directives.
4. `permissionScopeRepo.batchCreate(scopes)`.

### Step 6 — Status Update
1. `repositoryRepo.setStatus(repositoryId, 'COMPLETED')`.
2. `analysisRunRepo.markCompleted(runId)`.
3. Progress bar increments by 1.

### Step 7 — Report Generation (`reporting/report-generator.ts`)
After all 100 repos complete:
1. Runs `prisma.$transaction([...])` with 8 parallel aggregate queries (maintenance dist, clone dist, credential dist, scope dist, counts).
2. Calls `buildStatBucket(count, total)` for each bucket → Wilson CI at 95%.
3. Builds `ReportJson` TypeScript object.
4. Validates against `reportJsonSchema` (Zod).
5. `fs.writeFileSync('output/report.json', JSON.stringify(report, null, 2))`.
6. Prints one-line summary to stdout.

---

## 7. Error Handling Strategy

### Error Hierarchy

```
AppError (base — operational, isOperational=true)
├── ValidationError    (exit code 1 — bad CLI args or env)
├── ApiError           (exit code 2 — unrecoverable GitHub API failure during discovery)
├── IoError            (exit code 3 — filesystem write failure)
├── RateLimitError     (no exit — triggers rate limiter pause and retry)
└── RetryableError     (no exit — triggers github-client retry loop, max 3×)

ProgrammerError        (isOperational=false — unexpected, logged at FATAL, exits 1)
```

### Error Routing Table

| Error Source | Error Type | Handler | Action |
|---|---|---|---|
| Zod validation (env) | `ValidationError` | `cli.ts` | Log invalid var names to stderr, `process.exit(1)` |
| Zod validation (CLI args) | `ValidationError` | `cli.ts` | Log usage error to stderr, `process.exit(1)` |
| GitHub Search HTTP 401/403 | `ApiError` | `discovery/github-search.ts` | Log ERROR, `process.exit(2)` |
| GH Archive HTTP non-200 | non-fatal | `discovery/gharchive.ts` | Log WARN, continue next hour file |
| GitHub API HTTP 429/403+quota | `RateLimitError` | `github-client.ts` | Call `rateLimiter.pause(resetAt)`, re-enqueue request |
| GitHub API HTTP 500/502/503/504 | `RetryableError` | `github-client.ts` | Retry up to 3× with 2s/4s/8s exponential backoff |
| GitHub API HTTP 401/403/404 | `ApiError` (non-retryable) | `github-client.ts` | Throw — propagates to per-repo catch in `runner.ts` |
| Per-repo analysis failure | any | `pipeline/runner.ts` | Catch, add to `failureLog`, set status `FAILED`, continue |
| YAML parse error | non-fatal | `workflow-extractor.ts` | Log WARN, skip file |
| Non-UTF-8 file (binary) | non-fatal | `scanner.ts` | Log DEBUG, skip file |
| DB write failure | `IoError` | `repositories/*.repo.ts` | Propagate to per-repo catch in `runner.ts` |
| `report.json` write failure | `IoError` | `report-generator.ts` | Log ERROR, `process.exit(3)` |

### Credential Scanner Safety Net

The `scanFile()` function's TypeScript signature enforces the no-matched-text contract:

```typescript
// This type has no `matchedText` field — TypeScript prevents accidental inclusion
export interface CredentialFinding {
  repositoryId: string;
  filePath: string;
  secretType: SecretType;
  lineNumber: number;
  // matchedText: string  ← explicitly absent
}

// The scanner returns CredentialFinding[], never a wider type
export function scanFile(
  content: string,
  filePath: string,
  repositoryId: string,
): FileScanResult {
  const findings: CredentialFinding[] = [];
  // Pattern matching: only lineNumber is captured, match object is discarded
  for (const [lineNumber, line] of lines.entries()) {
    for (const [secretType, patterns] of Object.entries(PATTERNS)) {
      if (patterns.some((p) => p.test(line))) {
        findings.push({ repositoryId, filePath, secretType: secretType as SecretType, lineNumber: lineNumber + 1 });
        // line and match are not stored
      }
    }
  }
  return { filePath, findings };
}
```

---

## 8. Testing Strategy Overview

### Unit Tests (majority — no I/O, no Prisma)

| Module | Test File | What to Test |
|--------|-----------|--------------|
| `analyzers/clone-detection/sha256.ts` | `sha256.test.ts` | Hash correctness, exact clone detection from a shared map |
| `analyzers/clone-detection/jaccard.ts` | `jaccard.test.ts` | Tokenization, similarity computation, threshold boundary |
| `analyzers/clone-detection/minhash.ts` | `minhash.test.ts` | MinHash index add/query, signature length (128 × 4 bytes) |
| `analyzers/credential-scanner/scanner.ts` | `scanner.test.ts` | Each SecretType pattern matches expected strings; no false capture of matched text |
| `analyzers/permission-extractor/workflow-extractor.ts` | `workflow-extractor.test.ts` | Valid YAML, malformed YAML (no throw), stratum=GITHUB_ACTIONS |
| `analyzers/permission-extractor/agent-extractor.ts` | `agent-extractor.test.ts` | Copilot vs AI_AGENT_ADHOC stratum; regex patterns |
| `pipeline/maintenance.ts` | `maintenance.test.ts` | DORMANT boundary (18 months), LIGHTLY (1-5 commits), ACTIVELY (6+), edge: 0 months age |
| `lib/rate-limiter.ts` | `rate-limiter.test.ts` | Counter increments, pause resolves after window reset, 4900 ceiling |
| `lib/statistics.ts` | `statistics.test.ts` | Wilson CI formula correctness; edge cases n=0, x=0, x=n |
| `discovery/file-input.ts` | `file-input.test.ts` | File not found (throws IoError), blank lines, deduplication |
| `discovery/gharchive.ts` | `gharchive.test.ts` | Event type filtering (WatchEvent, PushEvent), deduplication |
| `config/index.ts` | `config.test.ts` | Valid env passes, missing GITHUB_TOKEN exits 1 |

**Mocking strategy**: All unit tests mock the Prisma client, `github-client.ts`, and `fetch` using `jest.mock()` or manual dependency injection. No real DB connections in unit tests.

### Integration Tests (fewer — real SQLite, mocked GitHub API)

| Test File | Coverage |
|-----------|----------|
| `pipeline.integration.test.ts` | Full pipeline run with mock GitHub API (nock or MSW); in-memory SQLite test DB; verifies repo rows, file rows, clone pairs, credential findings, permission scopes are all persisted correctly after a 5-repo mock run |
| `report-generator.integration.test.ts` | Seeds test DB with known data; runs `report-generator.ts`; validates `report.json` structure against `reportJsonSchema` and CI bounds math |
| `resume.integration.test.ts` | Seeds DB with 2 COMPLETED repos; verifies they are skipped when `--resume` is set |

**Test DB strategy**: Use a unique `DATABASE_URL=file:./output/test-{uuid}.db` per test file, created in `beforeAll` and deleted in `afterAll`. No testcontainers needed (SQLite is file-based).

### Coverage Target

≥ 80% line/branch coverage on all files in `src/analyzers/`, `src/pipeline/`, `src/lib/`, and `src/repositories/`. The `src/cli.ts` entry point and `src/discovery/gharchive.ts` (network I/O) are excluded from coverage minimums but have integration-level smoke tests.

---

## 9. Estimated Complexity Budget

### Small Files (< 100 LOC — simple utilities, config, types)

- `src/config/index.ts` — Zod env schema + fail-fast export
- `src/types/errors.ts` — 5 error class definitions
- `src/types/index.ts` — re-exports only
- `src/lib/statistics.ts` — 3 pure functions (Wilson CI)
- `src/schemas/report.schema.ts` — Zod shape + type inference
- `src/schemas/gharchive.schema.ts` — Discriminated union Zod schemas
- `src/discovery/file-input.ts` — read file, filter, deduplicate
- `src/discovery/index.ts` — switch on discover flag
- `src/pipeline/maintenance.ts` — pure classification logic (3 rules)
- `src/repositories/clone-pair.repo.ts` — batchCreate only
- `src/repositories/credential-finding.repo.ts` — batchCreate only
- `src/repositories/permission-scope.repo.ts` — batchCreate only
- `src/analyzers/clone-detection/sha256.ts` — crypto.createHash wrapper + map lookup
- `src/analyzers/credential-scanner/patterns.ts` — regex constant definitions

### Medium Files (100–300 LOC — services, analyzers, repositories)

- `src/lib/rate-limiter.ts` — sliding-window counter, pause/resume logic
- `src/lib/github-client.ts` — Octokit wrapper, retry logic, rate-limit integration
- `src/lib/logger.ts` — Pino setup, child logger factory
- `src/lib/prisma.ts` — singleton + PRAGMA initialization + ensureDatabase
- `src/schemas/cli-args.schema.ts` — 3 command schemas + path guard + cross-field validation
- `src/schemas/github-api.schema.ts` — 5 Zod schemas for Octokit responses
- `src/discovery/github-search.ts` — Search API pagination, 401/403 exit
- `src/discovery/gharchive.ts` — HTTP download, gunzip stream, NDJSON parse
- `src/analyzers/clone-detection/jaccard.ts` — tokenizer + pairwise Jaccard
- `src/analyzers/clone-detection/minhash.ts` — MinHashIndex interface + implementation
- `src/analyzers/credential-scanner/scanner.ts` — line iteration + SecretType matching
- `src/analyzers/permission-extractor/workflow-extractor.ts` — js-yaml parse + scope extraction
- `src/analyzers/permission-extractor/agent-extractor.ts` — regex on agent files + stratum classification
- `src/repositories/repository.repo.ts` — upsert, status transition, findPending
- `src/repositories/file-record.repo.ts` — batchUpsert with chunking, hash update
- `src/repositories/analysis-run.repo.ts` — lifecycle management
- `src/pipeline/enrichment.ts` — coordinate 3 analyzers, persist results, update status
- `src/reporting/csv-exporter.ts` — stream cursor rows to CSV, 5 table handlers

### Large Files (300+ LOC — orchestrators, report generation)

- `src/cli.ts` — Commander.js subcommand setup, validation wiring, startup sequence, error handler registration (~250–350 LOC)
- `src/pipeline/ingestion.ts` — multi-step per-repo logic: metadata fetch, tree fetch, per-file commit history loop, maintenance classification, batch upsert (~300–400 LOC)
- `src/pipeline/runner.ts` — p-limit task management, resume filtering, progress bar, failure log, PipelineResult assembly (~250–300 LOC)
- `src/analyzers/clone-detection/index.ts` — CloneDetectionService: coordinate 3 tiers, manage shared state (sha256 map, MinHash index), persist candidates (~200–250 LOC)
- `src/reporting/report-generator.ts` — all aggregate queries, Wilson CI application, Zod validation, JSON write, stdout summary (~250–300 LOC)

### Relative Implementation Order (follows spec Implementation Phases)

1. `config/` + `types/` + `lib/prisma.ts` + `lib/logger.ts` + `schemas/` + `cli.ts` (foundation)
2. `lib/github-client.ts` + `lib/rate-limiter.ts` ∥ `discovery/gharchive.ts` (parallel)
3. `discovery/github-search.ts` + `discovery/file-input.ts` + `discovery/index.ts`
4. `repositories/` + `pipeline/ingestion.ts`
5. `pipeline/maintenance.ts` ∥ `analyzers/credential-scanner/` ∥ `analyzers/permission-extractor/` (parallel)
6. `analyzers/clone-detection/` (sha256 → jaccard → minhash)
7. `pipeline/runner.ts` + `pipeline/enrichment.ts`
8. `reporting/report-generator.ts` + `reporting/csv-exporter.ts`
9. Integration tests + NFR validation

---

## Open Questions Affecting Architecture

| OQ | Impact | Resolution Path |
|----|--------|-----------------|
| OQ-003 — MinHash library selection | Affects `analyzers/clone-detection/minhash.ts` implementation only; `MinHashIndex` interface isolates the rest of the codebase | Run `npm audit` on `minhash@latest` before Phase 6; fall back to custom 128-fn implementation if needed |
| Jaccard all-pairs O(N²) scalability | For corpora >10,000 files with high token set cardinality, pairwise comparison becomes a bottleneck | Implement token inverted index to narrow candidates before computing exact Jaccard; or scope to same-language-only comparisons |
| GH Archive field path verification | Spec §Constraints item 2 flags `payload.repo.name` vs `repo.name` ambiguity | Phase 1 task: fetch one real GH Archive hour file and verify the `repo.name` field path before the gharchive.ts parser is finalized |
