# [git-repo-analyzer] GitHub Repository Scraper & Analyzer (CLI)

**Tier:** Full • **Status:** Draft → In Review → Approved → Implemented → Closed
**Ticket:** git-repo-analyzer • **Author:** spec-author • **Date:** 2026-06-04
**Reviewers:** TBD

---

## Quick Reference
- **ACs:** 63 — AC-001: GH Archive HTTP download discovery … AC-047b: `--input` file-not-found stderr message
- **Stack:** Node.js 20+ / TypeScript 5+ / Prisma (SQLite) / Jest
- **Key CLI commands:**
  - `npm run analyze -- --discover=github-search --query="language:typescript stars:>100" --limit=1000`
  - `npm run analyze -- --discover=gharchive --date=2026-01-15 --hours=0-23 --limit=5000`
  - `npm run analyze -- --discover=file --input=repos.txt`
- **Outputs:**
  - `output/analysis.db` — SQLite database with all analyzed records
  - `output/report.json` — JSON summary report with research statistics
- **Blocking open questions:**
  - OQ-003 (blocking: false): MinHash/LSH library selection (`minhash-js` vs custom implementation) not confirmed

---

## Summary

This feature builds a Node.js/TypeScript CLI pipeline that discovers GitHub repositories using either GH Archive HTTP downloads or the GitHub Search API, ingests their file-level metadata via the GitHub REST API (authenticated with a single PAT), performs multi-dimensional file-level analysis (clone detection, maintenance classification, credential scanning, permission scope extraction), and writes all results to a local SQLite database plus a JSON summary report. The pipeline is designed for one-shot research runs on a laptop without cloud infrastructure, Docker, or persistent services.

---

## Goals
- Enable automated discovery of GitHub repositories via GH Archive hourly event files, the GitHub Search API, or a plain-text input file
- Classify files by maintenance activity using a graduated three-tier scale (dormant / lightly maintained / actively maintained)
- Detect code clones at three fidelity tiers (exact, near, template) to measure reuse and duplication patterns
- Scan files for credential exposures while strictly discarding secret values — counting occurrences only
- Extract permission scope declarations from GitHub Actions workflows and AI agent instruction files
- Produce a local SQLite database and a JSON summary report with confidence interval statistics
- Respect GitHub API quotas using an in-process rate limiter and per-call retry with backoff

---

## Non-Goals
- Building a persistent HTTP service or REST API
- Building a user authentication or multi-tenant access control system
- Storing raw file content from repositories
- Real-time streaming analysis (one-shot batch model is sufficient)
- Front-end / UI dashboard (CLI only)
- NLP/ML-based classification (rule-based regex extractors only)
- Detecting credentials by semantic understanding — regex pattern matching only
- Automatic remediation or reporting to repository owners
- Cloud infrastructure (no GCP, no Redis, no Docker required)
- GitHub token rotation (single PAT, ~80 repos/hour throughput cap is documented and accepted)

---

## Constraints & Assumptions @coding @architect

Address all five items. "N/A" requires one-sentence justification. Silence is a spec defect.

1. **Resource budget vs demand:** A single GitHub authenticated PAT provides 5,000 API requests/hour. At approximately 50 API calls per repository (metadata + file list + per-file commit history), one token supports ~80 repositories/hour after leaving a 100-request safety margin. For 1,000 repositories this requires ~12–13 hours of sequential processing; for 10,000 repositories, ~5–6 days. This throughput limitation is a known operational constraint, not a blocking issue — the researcher must plan corpus size accordingly. It is documented in the Non-Goals section (no token rotation in Phase 1) and in the Risks table. GH Archive HTTP downloads are free and have no rate limits — the bottleneck is always the GitHub REST API enrichment phase.

2. **Capability vs assumption:** GH Archive JSON.gz event files are publicly available at `https://data.gharchive.org/YYYY-MM-DD-H.json.gz` without authentication. The event format (`type`, `repo.name`) has been stable since 2015 and is documented at gharchive.org — verify the field path (`payload.repo.name` vs `repo.name`) as a Phase 1 task before parsing. The GitHub Search Repositories API (`GET /search/repositories?q=...`) supports filtering by language, stars, and pushed date with 30 requests/minute (authenticated). The `GET /repos/{owner}/{repo}/commits?path={file}` endpoint for per-file commit history is confirmed available but requires paginated traversal for files with large histories.

3. **Shape mismatches:** The discovery phase (GH Archive or Search API) returns repository full names that must be enriched via the GitHub REST API — these are two sequential data sources with different throughput characteristics. The discovery phase is fast (HTTP batch download or paginated search); the enrichment phase is rate-constrained (~80 repos/hour). These phases are naturally sequential in the CLI pipeline and require no decoupling mechanism. MinHash signatures are byte arrays; Prisma maps them to `Bytes` (SQLite BLOB) without a `@db.Bytes` annotation — verify that the chosen MinHash library produces a fixed-length byte array before implementing the storage layer. SQLite does not support `Decimal` precision types; `Float` (64-bit IEEE 754) is used instead — maintenance ratio precision of 4 decimal places is achievable with `Float` for corpus sizes up to 50,000 files.

4. **External constraints:** GitHub's Terms of Service §H permit API usage within rate limits for research purposes — this pipeline uses only the authenticated REST API and stays within the 5,000 req/hour limit. GH Archive data is publicly available under a permissive license (CC0 for events data). Credential scanner output must never constitute a "dataset of secrets" — discarding matched values (AC-022) is both an ethical constraint and a legal obligation. No GDPR/HIPAA compliance required as no personal data is stored. SQLite database file (`output/analysis.db`) is written locally and must not be committed to source control — add to `.gitignore`.

5. **Failure modes & one-way doors:** (a) GitHub API returning 403/429 mid-run pauses the pipeline via the in-process rate limiter (AC-006, AC-036b); repositories not yet processed remain in the pending queue and can be retried by re-running the CLI; (b) A partial run (pipeline killed mid-execution) leaves the SQLite database in a partially written state — `DB_PATH` should point to a new file per run, or the researcher must manually verify completeness; (c) MinHash/LSH index is computed in-memory per run and not persisted — cross-run clone detection requires full re-ingestion. The Prisma schema enum values (`SecretType`, `MaintenanceCategory`, `CloneTier`, `PermissionStratum`) are one-way doors once data is written — any rename requires a migration and invalidates historical aggregate comparisons. Flagged in the Rollout Plan.

---

## User Story

As a software engineering researcher, I want to run a one-shot local pipeline against a set of GitHub repositories so that I can query aggregate findings (clone rates, dormancy distributions, credential exposure rates, permission scope patterns) from a local SQLite database without deploying any cloud infrastructure.

---

## Commands @coding
- Analyze (GitHub Search): `npm run analyze -- --discover=github-search --query="language:typescript stars:>100" --limit=1000`
- Analyze (GH Archive): `npm run analyze -- --discover=gharchive --date=2026-01-15 --hours=0-23 --limit=5000`
- Analyze (file input): `npm run analyze -- --discover=file --input=repos.txt`
- Dev: `npm run dev` *(not applicable — no HTTP server; use `npm run analyze` directly)*
- Test: `npm test`
- Build: `npm run build`
- Lint: `npm run lint`
- Type check: `npx tsc --noEmit`
- Schema: `npx prisma migrate dev --name <migration_name>`
- Seed: `npx prisma db seed`

---

## Scope of Change (delta) @coding

### Added
- `src/config/index.ts` — environment variable validation (Zod)
- `src/cli.ts` — CLI entry point: argument parsing (`commander`), pipeline orchestration
- `src/lib/prisma.ts` — Prisma singleton (SQLite provider)
- `src/lib/logger.ts` — Pino structured logger with credential redaction
- `src/lib/github-client.ts` — GitHub API client with in-process rate-limit-aware request queuing
- `src/lib/gharchive-client.ts` — GH Archive hourly JSON.gz HTTP download and event parsing
- `src/pipeline/discovery.ts` — routes `--discover` flag to correct discovery backend
- `src/pipeline/ingestion.pipeline.ts` — in-process batch processing with `p-limit` concurrency control
- `src/pipeline/report-writer.ts` — computes aggregate statistics and writes `output/report.json`
- `src/repositories/` — Repository, FileRecord, ClonePair, CredentialFinding, PermissionScope repositories
- `src/services/` — IngestionService, CloneDetectionService, MaintenanceService, CredentialScannerService, PermissionExtractorService, ReportingService
- `src/analyzers/clone-detection/` — SHA-256 hasher, Jaccard tokenizer, MinHash/LSH indexer
- `src/analyzers/credential-scanner/` — regex pattern library for secret types
- `src/analyzers/permission-extractor/` — YAML/text regex extractors for workflow and agent files
- `prisma/schema.prisma` — Repository, FileRecord, ClonePair, CredentialFinding, PermissionScope models (SQLite)
- `prisma/migrations/` — initial migration

### Modified
- None (new project)

### Removed
- None

---

## Acceptance Criteria @coding @testing @reviewer

### Repository Discovery

- **AC-001:** WHEN the pipeline is invoked with `--discover=gharchive` THE SYSTEM SHALL download the hourly JSON.gz event file at `https://data.gharchive.org/{YYYY-MM-DD-H}.json.gz` for each hour in the specified date range.

- **AC-001b:** WHEN a GH Archive JSON.gz event file is parsed THE SYSTEM SHALL produce a deduplicated list of repository full names from all `WatchEvent` and `PushEvent` event records in the file.

- **AC-001c:** WHEN the pipeline is invoked with `--discover=github-search` THE SYSTEM SHALL collect repository full names from the GitHub Search Repositories API using the `--query` flag value, stopping once `--limit` repository full names have been collected.

- **AC-001d:** WHEN the pipeline is invoked with `--discover=file` THE SYSTEM SHALL read repository full names from the plain-text file specified by `--input`, treating each non-empty line as one repository full name.

---

### Repository Ingestion

- **AC-002:** WHEN a repository full name is submitted for ingestion THE SYSTEM SHALL retrieve its metadata (star count, fork count, primary language, last commit date, repository size in KB) from the GitHub REST API.

- **AC-003:** WHEN repository metadata is successfully retrieved THE SYSTEM SHALL persist it to the `repositories` table with status `PROCESSING`.

- **AC-004:** WHEN a repository is in `PROCESSING` state THE SYSTEM SHALL retrieve file-level metadata (commit count, file creation date, last modified date) for each file in the default branch via the GitHub REST API.

- **AC-005:** WHEN file-level metadata for a repository file is retrieved THE SYSTEM SHALL calculate the maintenance ratio as `commit_count / repo_age_months` for that file.

- **AC-005b:** WHEN the maintenance ratio for a file is calculated THE SYSTEM SHALL persist it to the file record's `maintenance_ratio` column.

- **AC-006:** IF the GitHub API returns a 429 response, OR a 403 response with a `Retry-After` or `X-RateLimit-Remaining: 0` header, THEN THE SYSTEM SHALL pause all outbound GitHub API requests until the `X-RateLimit-Reset` timestamp has elapsed.

- **AC-007:** WHEN a repository analysis is complete THE SYSTEM SHALL update the repository record status to `COMPLETED`.

- **AC-008:** IF repository ingestion fails after exhausting retries THEN THE SYSTEM SHALL update the repository record status to `FAILED`.

- **AC-008b:** IF repository ingestion fails after exhausting retries THEN THE SYSTEM SHALL record the repository full name and error message in the pipeline run's in-memory failure log.

---

### Three-Tier Clone Detection

- **AC-009:** WHEN clone detection is run for a file THE SYSTEM SHALL compute a SHA-256 hash of the file contents.

- **AC-009b:** WHEN the SHA-256 hash of a file is computed THE SYSTEM SHALL store it in the `sha256_hash` column of the file record.

- **AC-010:** WHEN two file records share an identical non-null `sha256_hash` value THE SYSTEM SHALL persist a clone pair record with `clone_tier` set to `EXACT`.

- **AC-011:** WHEN clone detection is run for a file THE SYSTEM SHALL tokenize the file contents into a token set for Jaccard similarity computation.

- **AC-011b:** WHEN a file's token set has been computed THE SYSTEM SHALL compute its Jaccard similarity score against each previously indexed file in the same repository corpus.

- **AC-012:** IF the Jaccard similarity score between two files meets or exceeds the configured `JACCARD_THRESHOLD` (default `0.8`) and the files do not qualify as Tier 1 (Exact) THEN THE SYSTEM SHALL persist a clone pair record with `clone_tier` set to `NEAR` and the computed similarity score.

- **AC-013:** WHEN clone detection is run for a file THE SYSTEM SHALL compute a MinHash signature for the file.

- **AC-013b:** WHEN the MinHash signature for a file is computed THE SYSTEM SHALL store it in the `minhash_signature` column of the file record.

- **AC-014:** IF MinHash/LSH candidate matching identifies two files as structurally similar and those files do not qualify as Tier 1 or Tier 2 THEN THE SYSTEM SHALL persist a clone pair record with `clone_tier` set to `TEMPLATE`.

- **AC-015:** THE SYSTEM SHALL expose the `JACCARD_THRESHOLD` as a configurable environment variable with a default value of `0.8`.

---

### File Maintenance Classification

- **AC-016:** WHEN file commit history is analyzed and the file has received no commits in the preceding 18 months THE SYSTEM SHALL set the file record's `maintenance_category` to `DORMANT`.

- **AC-017:** WHEN file commit history is analyzed and the file has between 1 and 5 total lifetime commits and does not qualify as `DORMANT` THE SYSTEM SHALL set the file record's `maintenance_category` to `LIGHTLY_MAINTAINED`.

- **AC-018:** WHEN file commit history is analyzed and the file has 6 or more total lifetime commits and does not qualify as `DORMANT` THE SYSTEM SHALL set the file record's `maintenance_category` to `ACTIVELY_MAINTAINED`.

- **AC-019:** THE SYSTEM SHALL persist the `maintenance_category`, `maintenance_ratio`, and `commit_count` for every analyzed file record.

---

### Credential Scanning

- **AC-020:** WHEN a repository file is scanned for credentials THE SYSTEM SHALL apply regex pattern matching to identify occurrences of the following secret types: `API_KEY`, `PASSWORD`, `TOKEN`, `CERTIFICATE`, `CONNECTION_STRING`.

- **AC-021:** WHEN a credential pattern match is detected THE SYSTEM SHALL record the repository ID, file path, secret type, and line number as a `credential_findings` row.

- **AC-022:** WHEN a credential pattern match is detected THE SYSTEM SHALL omit the matched text from all log output, database rows, and report files; only the file path, secret type, and line number SHALL be recorded.

- **AC-023:** WHEN credential scanning of a file is complete THE SYSTEM SHALL verify that no matched credential text or surrounding context lines are present in any persisted `credential_findings` row — each row stores only `repository_id`, `file_path`, `secret_type`, and `line_number`.

---

### Permission Scope Extraction

- **AC-024:** WHEN a repository is analyzed THE SYSTEM SHALL parse all YAML files located under `.github/workflows/`.

- **AC-024b:** WHEN a `.github/workflows/` YAML file is parsed THE SYSTEM SHALL extract declared permission scope key-value pairs from the `permissions` field.

- **AC-025:** WHEN a repository is analyzed THE SYSTEM SHALL locate AI agent instruction files at `.cursor/rules/`, `.github/copilot-instructions.md`, and `.claude/`.

- **AC-025b:** WHEN an AI agent instruction file is located THE SYSTEM SHALL extract permission-related directives from the file using regex pattern matching.

- **AC-026:** THE SYSTEM SHALL classify permission scope entries sourced from `.github/copilot-instructions.md` with stratum `COPILOT_INSTRUCTIONS`, entries sourced from `.github/workflows/` with stratum `GITHUB_ACTIONS`, and entries sourced from all other agent instruction paths with stratum `AI_AGENT_ADHOC`.

- **AC-027:** THE SYSTEM SHALL persist each extracted permission scope entry linked to the source repository ID, source file path, and stratum classification.

---

### Research Output

- **AC-028:** WHEN the analysis pipeline completes THE SYSTEM SHALL write all repository, file, clone pair, credential finding, and permission scope records to the SQLite database file at the path configured by `DB_PATH` (default: `output/analysis.db`).

- **AC-029:** WHEN the analysis pipeline completes THE SYSTEM SHALL write a JSON report to `output/report.json` containing clone statistics: total repositories analyzed, count and percentage of repositories with at least one clone pair per tier (EXACT, NEAR, TEMPLATE), and the 95% Wilson confidence interval bounds for each percentage.

- **AC-030:** WHEN the analysis pipeline completes THE SYSTEM SHALL write file maintenance distribution statistics to `output/report.json` under the `dormancyStats` key: total files analyzed, count and percentage per maintenance category (DORMANT, LIGHTLY_MAINTAINED, ACTIVELY_MAINTAINED), and 95% confidence interval bounds for each percentage.

- **AC-031:** WHEN the analysis pipeline completes THE SYSTEM SHALL write credential exposure statistics to `output/report.json` under the `credentialExposure` key: count of repositories and files with at least one finding grouped by `secret_type`, and the 95% confidence interval for the overall exposure rate.

- **AC-032:** WHEN the analysis pipeline completes THE SYSTEM SHALL write permission scope distribution statistics to `output/report.json` under the `permissionScopes` key: count and percentage of permission scope entries per stratum (GITHUB_ACTIONS, COPILOT_INSTRUCTIONS, AI_AGENT_ADHOC).

- **AC-033:** WHEN the analysis pipeline completes THE SYSTEM SHALL print a one-line summary to stdout reporting the total repositories analyzed, total files analyzed, the clone rate, dormancy rate, and credential exposure rate as percentages.

---

### In-Process Pipeline Orchestration

- **AC-035:** WHEN the analysis pipeline processes repositories THE SYSTEM SHALL limit concurrent GitHub API request chains to at most `MAX_CONCURRENCY` simultaneous in-flight operations (default: 5).

- **AC-035b:** WHEN the pipeline is processing repositories THE SYSTEM SHALL render a CLI progress bar to stdout showing the count of completed repositories and the total count.

- **AC-036:** THE SYSTEM SHALL track the total number of GitHub API requests issued within the current 60-minute rolling window.

- **AC-036b:** IF the count of GitHub API requests in the current 60-minute window reaches or exceeds 4,900 THEN THE SYSTEM SHALL pause all outbound GitHub API requests until the window resets.

- **AC-037:** IF a repository fails to be processed after all retry attempts are exhausted THEN THE SYSTEM SHALL record the repository full name and error reason in the pipeline run's in-memory failure log.

- **AC-037b:** IF a repository is recorded as failed THEN THE SYSTEM SHALL continue processing the remaining queued repositories without halting the pipeline.

- **AC-038:** IF a GitHub API call fails with HTTP 500, 502, 503, or 504, or with a network-level timeout, THEN THE SYSTEM SHALL retry the call up to 3 times with exponential backoff starting at 2 seconds. *Note: HTTP 401, 403, and 404 are non-transient and MUST NOT trigger retry; HTTP 429 and 403 rate-limit responses are handled by AC-006.*

---

### Configuration

- **AC-041:** THE SYSTEM SHALL read the following environment variables at pipeline startup: `GITHUB_TOKEN` (required), `DB_PATH` (default: `output/analysis.db`), `JACCARD_THRESHOLD` (default: `0.8`), `BATCH_SIZE` (default: `10`), `MAX_CONCURRENCY` (default: `5`), and `LOG_LEVEL` (default: `info`).

- **AC-041b:** IF any required environment variable is absent or fails Zod validation THEN THE SYSTEM SHALL exit the process with a non-zero exit code before any GitHub API call or file write is attempted.

- **AC-041c:** IF any required environment variable is absent or fails Zod validation THEN THE SYSTEM SHALL log the names of all invalid or missing variables to stderr before any GitHub API call or file write is attempted.

- **AC-042:** IF the `--discover=github-search` mode encounters a non-recoverable API error (HTTP 401 or 403) THEN THE SYSTEM SHALL exit with a non-zero code before any repository ingestion begins.

- **AC-042b:** IF the `--discover=github-search` mode encounters a non-recoverable API error (HTTP 401 or 403) THEN THE SYSTEM SHALL log the failure at ERROR level with the HTTP status code.

- **AC-043:** IF the GH Archive download for a specific hour file returns a non-200 HTTP response THEN THE SYSTEM SHALL log the failure at WARN level with the URL and HTTP status code.

- **AC-043b:** IF the GH Archive download for a specific hour file fails THEN THE SYSTEM SHALL continue processing the remaining hour files in the specified date range without halting the pipeline.

- **AC-044:** IF the CLI is invoked with an unrecognized `--discover` value or without a required flag for the selected discovery method THEN THE SYSTEM SHALL exit with a non-zero code.

- **AC-044b:** IF the CLI is invoked with an unrecognized `--discover` value or without a required flag for the selected discovery method THEN THE SYSTEM SHALL print usage instructions to stderr.

- **AC-045:** THE SYSTEM SHALL configure the Pino logger with a `redact` path list that includes `GITHUB_TOKEN` and `DB_PATH`, preventing their values from appearing in any log output.

- **AC-046:** WHEN the `--input` or `--output-dir` CLI arguments are provided THE SYSTEM SHALL resolve each path to its canonical absolute form and reject any path that resolves outside the current working directory with an error message and non-zero exit code.

- **AC-047:** IF the `--discover=file` mode is invoked and the file specified by `--input` does not exist or is not readable THEN THE SYSTEM SHALL exit with a non-zero code.

- **AC-047b:** IF the `--discover=file` mode is invoked and the file specified by `--input` does not exist or is not readable THEN THE SYSTEM SHALL print `"Input file not found: {path}"` to stderr.

---

## Edge Cases @coding @testing

| Condition | Expected behavior | AC ref |
|---|---|---|
| Repository has 0 files | Pipeline completes with `COMPLETED` status; no file records created | AC-007 |
| File path contains Unicode characters | File record stored with normalized UTF-8 path | AC-004 |
| Jaccard threshold set to 0.0 | Every file pair qualifies as Near-Clone — result set grows unboundedly; document as operational warning | AC-015 |
| File SHA-256 hash collision (theoretical) | Second file stored as separate record; clone pair correctly created | AC-010 |
| MinHash/LSH candidate list empty for a file | No TEMPLATE clone pairs recorded for that file; no error raised | AC-014 |
| Credential scan on binary file | Scanner skips non-UTF-8-decodable files without error | AC-020 |
| `.github/workflows/` YAML is malformed | File is skipped; error logged at WARN level; remaining files continue processing | AC-024 |
| GH Archive returns no matching events in date range | Discovery completes with empty list; no ingestion runs; report.json written with zero counts | AC-001b |
| GitHub Search returns 0 results | Discovery completes with empty list; no ingestion runs; report.json written with zero counts | AC-001c |
| `--input` file does not exist | Pipeline exits with non-zero code and prints `"Input file not found: {path}"` to stderr | AC-047, AC-047b |
| `MAX_CONCURRENCY=1` | Pipeline processes repositories sequentially without error | AC-035 |
| Repository age = 0 months (just created) | Maintenance ratio stored as `0`; no division-by-zero error | AC-005 |
| `output/` directory does not exist | Pipeline creates it automatically before writing any files | AC-028 |
| SQLite file already exists from a prior run | Prisma migrations are applied idempotently; existing rows are preserved | AC-041 |

---

## Interface Contract @coding

### CLI Flags

```
npm run analyze [options]

Options:
  --discover <method>            Discovery method: gharchive | github-search | file (required)
  --query <q>                    GitHub Search query string (required if --discover=github-search)
  --date <YYYY-MM-DD>            Date for GH Archive downloads (required if --discover=gharchive)
  --hours <H-H>                  Hour range for GH Archive, e.g. 0-23 (default: 0-23)
  --input <path>                 Path to plain-text file of repo names (required if --discover=file)
  --limit <n>                    Max repositories to analyze (default: 1000)
  --output-dir <path>            Output directory (default: output/)
  --enable-clone-detection       Enable clone detection (default: true)
  --enable-credential-scan       Enable credential scanning (default: true)
  --enable-permission-extraction Enable permission extraction (default: true)
  --help                         Print usage
```

### output/report.json

```json
{
  "generatedAt": "2026-06-04T10:00:00.000Z",
  "totalRepositoriesAnalyzed": 1000,
  "totalFilesAnalyzed": 125000,
  "cloneStats": {
    "EXACT":    { "count": 120, "pct": 12.0, "ci95Lower": 9.9, "ci95Upper": 14.1 },
    "NEAR":     { "count": 340, "pct": 34.0, "ci95Lower": 31.1, "ci95Upper": 36.9 },
    "TEMPLATE": { "count": 890, "pct": 89.0, "ci95Lower": 87.0, "ci95Upper": 91.0 }
  },
  "dormancyStats": {
    "DORMANT":             { "count": 50000, "pct": 40.0, "ci95Lower": 39.7, "ci95Upper": 40.3 },
    "LIGHTLY_MAINTAINED":  { "count": 37500, "pct": 30.0, "ci95Lower": 29.7, "ci95Upper": 30.3 },
    "ACTIVELY_MAINTAINED": { "count": 37500, "pct": 30.0, "ci95Lower": 29.7, "ci95Upper": 30.3 }
  },
  "credentialExposure": {
    "totalReposWithFindings": 88,
    "totalFilesWithFindings": 120,
    "bySecretType": {
      "API_KEY":           { "count": 55, "pct": 5.5, "ci95Lower": 4.1, "ci95Upper": 6.9 },
      "TOKEN":             { "count": 33, "pct": 3.3, "ci95Lower": 2.2, "ci95Upper": 4.4 },
      "PASSWORD":          { "count": 22, "pct": 2.2, "ci95Lower": 1.3, "ci95Upper": 3.1 },
      "CERTIFICATE":       { "count": 10, "pct": 1.0, "ci95Lower": 0.4, "ci95Upper": 1.6 },
      "CONNECTION_STRING": { "count": 8,  "pct": 0.8, "ci95Lower": 0.2, "ci95Upper": 1.4 }
    },
    "exposureRateCi95": { "lower": 7.3, "upper": 10.3 }
  },
  "permissionScopes": {
    "GITHUB_ACTIONS":      { "count": 4500, "pct": 72.0 },
    "COPILOT_INSTRUCTIONS":{ "count": 800,  "pct": 12.8 },
    "AI_AGENT_ADHOC":      { "count": 950,  "pct": 15.2 }
  },
  "failedRepositories": 3,
  "failureLog": [
    { "fullName": "owner/repo", "error": "HTTP 404 — not found" }
  ]
}
```

---

## Dependencies @coding
- `@octokit/rest` — GitHub REST API client
- `commander` — CLI argument parsing
- `p-limit` — in-process concurrency control for GitHub API calls
- `cli-progress` — CLI progress bar during analysis
- `prisma` / `@prisma/client` — ORM (SQLite provider)
- `pino` / `pino-pretty` — structured logging
- `zod` — environment variable and CLI argument validation
- `js-yaml` — YAML parsing for workflow permission extraction
- `node-fetch` or built-in `fetch` (Node 20+) — GH Archive HTTP download
- `zlib` (Node.js built-in) — gunzip GH Archive `.json.gz` files
- `crypto` (Node.js built-in) — SHA-256 hashing
- MinHash/LSH library: TBD (OQ-003 — `minhash-js` or custom)

---

## Boundaries @coding

- ✅ **Always:** Validate all CLI flags and environment variables with Zod before any analysis begins; run `npx tsc --noEmit` before marking any task done; use the singleton Prisma client; discard matched credential text immediately after pattern evaluation
- ✅ **Always:** Create the `output/` directory if it does not exist before writing any output files; add `output/analysis.db` to `.gitignore`
- ⚠️ **Ask first:** Adding new npm packages; changing existing Prisma enum values (requires migration); modifying the `credential_findings` table schema; adding new secret type patterns to the scanner
- 🚫 **Never:** Store raw file contents in the database; log matched credential values at any log level; set `JACCARD_THRESHOLD` to a value outside [0.0, 1.0]; use `prisma.$queryRawUnsafe` with interpolated user input; exceed the GitHub API rate limit without back-pressure; start any HTTP server (this is a CLI-only tool)

---

## Security & Privacy @coding @reviewer

- The credential scanner pipeline is a hard ethical constraint: matched secret text must be omitted from all log output, database rows, and report files. Individual finding rows (`credential_findings`) store only `repository_id`, `file_path`, `secret_type`, and `line_number` — never the matched text. Enforced by AC-021, AC-022, and AC-023.
- GitHub API token (`GITHUB_TOKEN`) is read-only from environment variables and must never appear in logs (use Pino's `redact` option) or in any output file. AC-045 enforces this.
- The SQLite database file (`output/analysis.db`) must be added to `.gitignore` — it may contain file paths and metadata from private or sensitive repositories if a researcher inadvertently includes them.
- Input validation with Zod on all CLI arguments to prevent path traversal in `--input` and `--output-dir` flags; each path is resolved to its canonical absolute form and rejected if it resolves outside the current working directory. Enforced by AC-046.
- No network-accessible endpoints are exposed — this is a local CLI tool; network-level access control is not applicable.

---

## Observability @coding

- Log event: `pipeline.started` — emitted at INFO level with discovery method, limit, and output path
- Log event: `repository.ingestion.started` — emitted at DEBUG level when a repo transitions to `PROCESSING`
- Log event: `repository.ingestion.completed` — emitted at INFO level with summary counts when a repo reaches `COMPLETED`
- Log event: `repository.ingestion.failed` — emitted at WARN level with error message and repo full name
- Log event: `credential.scan.finding` — emitted at WARN level with `{ repoId, filePath, secretType, lineNumber }` — no matched text
- Log event: `github.rate_limit.paused` — emitted at WARN level when outbound requests are paused awaiting rate-limit reset
- Log event: `pipeline.completed` — emitted at INFO level with total analyzed, failed, and elapsed time
- Progress: CLI progress bar (via `cli-progress`) updated after each repository completes

---

## Project Structure @coding

Files this ticket adds (delta only):

```
prisma/
├── schema.prisma                          — 5 models + enums (SQLite provider)
└── migrations/                            — initial migration
src/
├── config/index.ts                        — env var validation (AC-041)
├── cli.ts                                 — CLI entry point, argument parsing (AC-044)
├── lib/
│   ├── prisma.ts                          — singleton client (SQLite)
│   ├── logger.ts                          — Pino logger with redact config (AC-045)
│   ├── github-client.ts                   — rate-limit-aware Octokit wrapper (AC-006, AC-036, AC-036b, AC-038)
│   └── gharchive-client.ts               — GH Archive HTTP download + gunzip + parse (AC-001, AC-001b, AC-043, AC-043b)
├── pipeline/
│   ├── discovery.ts                       — routes --discover flag to backend (AC-001c, AC-001d)
│   ├── ingestion.pipeline.ts             — p-limit batch runner + progress bar (AC-035, AC-035b, AC-037)
│   └── report-writer.ts                  — aggregate stats + CI calc + file writes (AC-028–AC-033)
├── analyzers/
│   ├── clone-detection/
│   │   ├── sha256.hasher.ts               — Tier 1 exact clone (AC-009, AC-010)
│   │   ├── jaccard.tokenizer.ts           — Tier 2 near-clone (AC-011, AC-012)
│   │   └── minhash.indexer.ts             — Tier 3 template clone (AC-013, AC-014)
│   ├── credential-scanner/
│   │   └── patterns.ts                    — regex library + scan function (AC-020–AC-023)
│   └── permission-extractor/
│       └── extractor.ts                   — YAML + regex extractor (AC-024–AC-027)
├── services/
│   ├── ingestion.service.ts               — orchestrates repo + file metadata fetch (AC-002–AC-008b)
│   ├── maintenance.service.ts             — classification logic (AC-016–AC-019)
│   ├── clone-detection.service.ts         — coordinates all three tiers (AC-009–AC-015)
│   ├── credential-scanner.service.ts      — scanning pipeline (AC-020–AC-023)
│   ├── permission-extractor.service.ts    — extraction pipeline (AC-024–AC-027)
│   └── reporting.service.ts              — aggregate queries + CI calc (AC-029–AC-032)
├── repositories/
│   ├── repository.repository.ts           — Repository CRUD
│   ├── file-record.repository.ts          — FileRecord CRUD
│   ├── clone-pair.repository.ts           — ClonePair writes
│   ├── credential-finding.repository.ts   — CredentialFinding writes
│   └── permission-scope.repository.ts     — PermissionScope writes
└── types/errors.ts
```

---

## Non-Functional Requirements @coding

- **Performance:** File-level Jaccard similarity computation SHALL complete within 2 seconds per file for files up to 10,000 tokens; MinHash/LSH candidate lookup SHALL complete within 500ms per file.
- **Throughput:** The pipeline SHALL sustain ingestion of at least 80 repositories per hour under a single GitHub token (accounting for ~50 API calls/repo and the 4,900 req/hour ceiling). This is a known architectural constraint — corpus size should be planned accordingly.
- **Memory:** Peak RSS SHALL remain below 1 GB for a single batch of 1,000 repositories with in-memory MinHash/LSH index.
- **Scale:** SQLite schema and query patterns SHALL support a corpus of at least 50,000 repositories and 5,000,000 file records without full-table scan queries (index coverage required on all filter columns).
- **Output:** `output/report.json` computation SHALL complete within 10 seconds for a corpus of up to 10,000 repositories using indexed aggregate queries.

---

## Technical Design Sketch @architect @coding

### Processing Pipeline Flow

```
[npm run analyze -- --discover=github-search --query=... --limit=1000]
         │
         ▼
[cli.ts] — parse CLI flags, validate env vars (Zod), create output/ dir
         │
         ▼
[discovery.ts] — routes to gharchive-client / github-search / file reader
         │
         ▼
[ingestion.pipeline.ts] — p-limit(MAX_CONCURRENCY) batch runner
    │
    ├─▶ [GitHub Client] — fetch repo metadata → Repository record (PROCESSING)
    │
    ├─▶ [GitHub Client] — fetch file list + per-file commit history → FileRecord[]
    │
    ├─▶ [MaintenanceService] — classify each file → update FileRecord.maintenanceCategory
    │
    ├─▶ [CloneDetectionService]
    │       ├─ SHA-256 hasher → Tier 1 pairs
    │       ├─ Jaccard tokenizer → Tier 2 pairs
    │       └─ MinHash indexer (in-memory per run) → Tier 3 pairs → ClonePair[]
    │
    ├─▶ [CredentialScannerService] — regex scan → CredentialFinding[] (no values stored)
    │
    └─▶ [PermissionExtractorService] — YAML + regex → PermissionScope[]
         │
         ▼
[Repository status → COMPLETED | FAILED]
         │
         ▼
[report-writer.ts] — aggregate stats + CI calculation
         │
         ├─▶ write output/analysis.db (already populated by Prisma)
         ├─▶ write output/report.json
         └─▶ print one-line summary to stdout
```

### Key Design Decisions
- **CLI-only, no HTTP server**: `src/cli.ts` is the single entry point. All output is files + stdout.
- **p-limit for concurrency**: Replaces BullMQ. `p-limit(MAX_CONCURRENCY)` wraps each repo analysis task. No Redis, no queue persistence.
- **In-process rate limiter**: `github-client.ts` maintains a sliding window counter. When it reaches 4,900, the client awaits the window reset. This is synchronous back-pressure — no queue needed.
- **SQLite via Prisma**: Single file database. No server process. `DB_PATH` defaults to `output/analysis.db`. Multiple runs append to the same file unless `DB_PATH` is changed.
- **Credential discard contract**: `CredentialScannerService.scan()` returns `{ findings: Array<{filePath, secretType, lineNumber}> }` — the matched text is never in the return type. TypeScript enforces this.
- **MinHash LSH index**: Stored in-memory during a single pipeline run. Cross-run clone detection requires full re-ingestion.

---

## Data Model Changes @coding

### New entities

```prisma
// prisma/schema.prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
}

// DATABASE_URL = "file:./output/analysis.db"

model Repository {
  id              String     @id @default(uuid())
  githubId        String     @unique @map("github_id")
  fullName        String     @unique @map("full_name")
  stars           Int
  forks           Int
  primaryLanguage String?    @map("primary_language")
  lastCommitAt    DateTime?  @map("last_commit_at")
  sizeKb          Int        @map("size_kb")
  repoAgeMonths   Int        @map("repo_age_months")
  status          RepoStatus @default(PENDING)
  createdAt       DateTime   @default(now()) @map("created_at")
  updatedAt       DateTime   @updatedAt @map("updated_at")

  files              FileRecord[]
  credentialFindings CredentialFinding[]
  permissionScopes   PermissionScope[]

  @@index([status])
  @@index([primaryLanguage])
  @@map("repositories")
}

enum RepoStatus { PENDING PROCESSING COMPLETED FAILED }

model FileRecord {
  id                  String              @id @default(uuid())
  repositoryId        String              @map("repository_id")
  filePath            String              @map("file_path")
  commitCount         Int                 @map("commit_count")
  fileCreatedAt       DateTime            @map("file_created_at")
  lastModifiedAt      DateTime            @map("last_modified_at")
  maintenanceRatio    Float               @map("maintenance_ratio")
  maintenanceCategory MaintenanceCategory @map("maintenance_category")
  sha256Hash          String?             @map("sha256_hash")
  minhashSignature    Bytes?              @map("minhash_signature")

  repository Repository @relation(fields: [repositoryId], references: [id], onDelete: Cascade)

  @@unique([repositoryId, filePath])
  @@index([repositoryId])
  @@index([sha256Hash])
  @@index([maintenanceCategory])
  @@map("file_records")
}

enum MaintenanceCategory { DORMANT LIGHTLY_MAINTAINED ACTIVELY_MAINTAINED }

model ClonePair {
  id              String    @id @default(uuid())
  sourceFileId    String    @map("source_file_id")
  targetFileId    String    @map("target_file_id")
  cloneTier       CloneTier @map("clone_tier")
  similarityScore Float?    @map("similarity_score")
  detectedAt      DateTime  @default(now()) @map("detected_at")

  @@index([sourceFileId])
  @@index([cloneTier])
  @@map("clone_pairs")
}

enum CloneTier { EXACT NEAR TEMPLATE }

model CredentialFinding {
  id           String     @id @default(uuid())
  repositoryId String     @map("repository_id")
  filePath     String     @map("file_path")
  secretType   SecretType @map("secret_type")
  lineNumber   Int        @map("line_number")
  detectedAt   DateTime   @default(now()) @map("detected_at")

  repository Repository @relation(fields: [repositoryId], references: [id], onDelete: Cascade)

  @@index([repositoryId])
  @@index([secretType])
  @@map("credential_findings")
}

enum SecretType { API_KEY PASSWORD TOKEN CERTIFICATE CONNECTION_STRING }

model PermissionScope {
  id           String            @id @default(uuid())
  repositoryId String            @map("repository_id")
  filePath     String            @map("file_path")
  stratum      PermissionStratum
  scopeKey     String            @map("scope_key")
  scopeValue   String?           @map("scope_value")
  detectedAt   DateTime          @default(now()) @map("detected_at")

  repository Repository @relation(fields: [repositoryId], references: [id], onDelete: Cascade)

  @@index([repositoryId])
  @@index([stratum])
  @@map("permission_scopes")
}

enum PermissionStratum { GITHUB_ACTIONS COPILOT_INSTRUCTIONS AI_AGENT_ADHOC }
```

**SQLite migration notes:**
- `Float` replaces `Decimal @db.Decimal(N,N)` throughout — SQLite uses IEEE 754 doubles
- `Bytes?` for MinHash signatures maps to SQLite BLOB (no `@db.Bytes` annotation needed)
- `AnalysisJob` model removed — job state is tracked in-memory during the pipeline run
- `DATABASE_URL` value format: `file:./output/analysis.db` (relative to project root)

### Migrations
- `001_initial_schema` — creates all tables and enums above

---

## Implementation Phases @coding

Build in this order. Mark concurrent phases with ∥.

1. **Foundation — Schema, Config, CLI Entry (AC-041, AC-041b, AC-041c, AC-044, AC-044b, AC-046, AC-047, AC-047b)** — prerequisite for all subsequent phases
   - Prisma schema (SQLite) + initial migration
   - Zod env config (`GITHUB_TOKEN`, `DB_PATH`, `JACCARD_THRESHOLD`, `MAX_CONCURRENCY`)
   - Prisma singleton, Pino logger, `cli.ts` with `commander` argument parsing and path-traversal validation

2. **GitHub API Client + Rate Limiter (AC-006, AC-036, AC-036b, AC-038) ∥ GH Archive Client (AC-001, AC-001b, AC-043, AC-043b)** — both depend only on Phase 1

3. **Discovery Pipeline (AC-001c, AC-001d, AC-042, AC-042b)** — requires Phase 2

4. **Repository Ingestion Pipeline (AC-002–AC-008b)** — requires Phase 2

5. **File Maintenance Classification (AC-016–AC-019) ∥ Credential Scanning (AC-020–AC-023) ∥ Permission Scope Extraction (AC-024–AC-027)** — all depend on Phase 4 file records; can proceed concurrently

6. **Three-Tier Clone Detection (AC-009–AC-015)** — requires Phase 4 file records and SHA-256 + MinHash storage

7. **In-Process Pipeline Orchestration (AC-035, AC-035b, AC-037)** — wraps Phases 4–6 in `p-limit` batch runner; requires Phases 1–6

8. **Research Output (AC-028–AC-033)** — requires Phases 1–7 data to exist for meaningful results

9. **Integration testing + NFR validation** — requires all phases complete

---

<!-- Sections below this line are context-only. Specialist agents do not load them via --section filtering. -->

## Background & Context

This application is the data collection and analysis backend for an empirical software engineering research study. The study examines code reuse patterns, maintenance decay, unintentional credential exposure, and AI agent permission scope proliferation across GitHub's public open-source ecosystem. The pipeline is intentionally designed as a one-shot CLI tool that runs on the researcher's laptop, writes results to a local SQLite database, and produces a JSON report — no cloud infrastructure, no Docker, no persistent HTTP service required. The research methodology document defines three research questions: (RQ1) What proportion of GitHub files are clones at each fidelity tier? (RQ2) How does maintenance activity correlate with credential exposure? (RQ3) What permission scopes are being granted to AI coding agents and how do they compare to GitHub Actions permission declarations?

---

## Rollout Plan

- **Feature flag:** N/A — new standalone application
- **Phases:** Local dev → small test run (50 repos) → full corpus run
- **One-way doors:** Prisma enum values (`SecretType`, `MaintenanceCategory`, `CloneTier`, `PermissionStratum`) once data is written are additive-only — removing or renaming requires a migration and invalidates historical comparisons. The `credential_findings` schema is particularly sensitive — any change to `secretType` values invalidates historical aggregate comparisons.
- **Rollback procedure:** Pipeline produces new output files per run. Rolling back is a matter of deleting the `output/` directory and re-running with prior pipeline version. No server process to stop. No cloud state to revert.

---

## Alternatives Considered

- **REST API + PostgreSQL + BullMQ (original design):** Full production-grade architecture. Rejected by researcher in HITL review — adds cloud infrastructure cost, Docker dependency, and significant setup overhead for a one-time research job.
- **ML-based credential detection (Gitleaks, Trufflehog):** Would improve recall but introduces a binary dependency and makes the pipeline harder to audit. Rejected in favour of auditable regex patterns.
- **Storing MinHash/LSH index in SQLite:** Would enable cross-run clone detection. Deferred — requires a serialization strategy for LSH band structure; in-memory per-run suffices for initial research.
- **BigQuery for repository discovery (original design):** Enables 100K+ corpus discovery. Replaced by GH Archive HTTP downloads (same data, no GCP account) and GitHub Search API (simpler, no cloud account).

---

## Risks & Mitigations

| Risk | Likelihood | Impact | Mitigation | Owner |
|---|---|---|---|---|
| GitHub API rate limit caps throughput to ~80 repos/hour | High | Medium | Document corpus size limitation clearly; plan multi-day runs for large corpora | TBD |
| GH Archive event format change breaks discovery parsing | Low | Medium | Pin to documented schema fields; add schema validation check on startup | TBD |
| MinHash/LSH false positive rate too high for Tier 3 | Medium | Medium | Manual validation on 200-repo sample before publishing results; tune band/row parameters | TBD |
| Regex credential patterns produce high false positive rate | Medium | Medium | Validate patterns on 50-file manual sample; document false positive rate in methodology | TBD |
| SQLite file grows too large for corpus > 500K files | Medium | Low | Monitor file size; switch to WAL mode for write performance; plan Postgres migration if needed | TBD |
| In-memory MinHash/LSH index lost on pipeline crash | Medium | Low | Re-run is idempotent (same results); document that Tier 3 clone detection requires full re-ingestion | TBD |

---

## Success Metrics

- Pipeline can ingest and analyze 1,000 repositories end-to-end without manual intervention
- `output/report.json` computations complete in under 10 seconds for a 10,000-repository corpus
- Credential scanner finds zero stored secret values in the `credential_findings` table (verified by spot-check SQLite query: `SELECT * FROM credential_findings LIMIT 1`)
- Clone detection Tier 1 and Tier 2 results reproducible (same hash / similarity score on re-run of same corpus)

---

## Open Questions

- [x] **OQ-001** — ~~BigQuery service account credential provisioning~~ — **CLOSED**: BigQuery replaced by GH Archive HTTP downloads and GitHub Search API. No cloud credentials required.
- [x] **OQ-002** — ~~GitHub token rotation for multi-token throughput~~ — **CLOSED**: Single PAT confirmed. Throughput capped at ~80 repos/hour. Documented in Non-Goals and Constraints.
- [ ] **OQ-003** — Which MinHash/LSH library will be used (`minhash-js`, `lsh-js`, or custom implementation)? Requires performance benchmarking on 10,000-file corpus. — owner: TBD, due: before Phase 6 start, blocking: **false**
- [ ] **OQ-004** — Should a `--serve` CLI flag be added in a future phase to start a read-only local HTTP server for browsing `output/analysis.db` results? — owner: TBD, due: before Phase 8 start, blocking: **false**
