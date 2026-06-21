# git-repo-analyzer — Implementation Reference

## Phase 0 Summary
- Spec: Full tier, 63 ACs in EARS format
- Architecture pivot after user review: CLI pipeline (not REST service)
- Stack: Node.js 20+ / TypeScript 5+ / Prisma (SQLite) / Jest
- trace.json: 63 pending entries

## Phase 1 Summary
- Database: 6 models (Repository, FileRecord, ClonePair, CredentialFinding, PermissionScope, AnalysisRun) — SQLite with Float/String instead of Decimal/Bytes
- CLI: commander.js with analyze/report/export subcommands; Zod arg validation with cross-field superRefine
- Architecture: layered pipeline (CLI → Config → Discovery → Pipeline Runner → Analyzers → Repositories → Reporting)
- Key decisions:
  - p-limit(5) for concurrency + sliding-window rate limiter for 4,900 req/hr ceiling
  - MinHashIndex abstracted as interface — OQ-003 (library choice) deferred to Phase 3
  - WAL mode + 200-row batch transactions for SQLite bulk-insert performance
  - --resume via idempotent upserts on unique constraints
  - Node 20 global fetch for GH Archive downloads (no axios/node-fetch needed)
  - p-limit@^4.0.0 (not v5+) for CommonJS TypeScript target

## Key Design Artifacts
- docs/git-repo-analyzer/spec.md — 63 ACs, approved
- docs/git-repo-analyzer/trace.json — 63 pending entries
- docs/git-repo-analyzer/DATABASE_SCHEMA_DESIGN.md — Prisma SQLite schema
- docs/git-repo-analyzer/api-spec.md — CLI interface + Zod schemas + report.json structure
- docs/git-repo-analyzer/architecture.md — Module structure + dependency table

## Ethical Constraint (Mandatory — Enforced at All Layers)
The credential scanner MUST discard matched secret text immediately. CredentialFinding model has NO secret value field. TypeScript return type enforces this. Verified by AC-022, AC-023.

## Open Questions
- OQ-003 (non-blocking): MinHash library selection — decide in Phase 3
