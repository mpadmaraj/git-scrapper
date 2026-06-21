# git-repo-analyzer — Task Tracker

## 📊 Workflow Overview

This feature development follows the **9-phase Feature Orchestrator** workflow:

```text
Phase 0: Spec Authoring & Classification      [██████████] ✅ COMPLETE
Phase 1: Preparation, Design & Plan           [██████████] ✅ COMPLETE
Phase 2: Foundation & Scaffolding             [          ] ⏳ PENDING
Phase 3: Implementation                       [          ] ⏳ PENDING
Phase 4: Testing                              [          ] ⏳ PENDING
Phase 5: Code Review                          [          ] ⏳ PENDING
Phase 6: Static Code Analysis                 [          ] ⏳ PENDING
Phase 7: Security Review                      [          ] ⏳ PENDING
Phase 8: Finalize & Merge                     [          ] ⏳ PENDING
```

## Phase 0: Spec Authoring ✅ COMPLETE
- [x] Tier classified: Full (L)
- [x] 63 ACs written in EARS format
- [x] spec-reviewer Round 1: REVISE → fixed
- [x] spec-reviewer Round 2: PASS
- [x] Architecture pivot: CLI/SQLite/p-limit (user feedback)
- [x] spec-reviewer Round 3: PASS (CLI architecture)
- [x] Spec approved by user
- [x] trace.json generated: 63 entries

## Phase 1: Preparation, Design & Plan ✅ COMPLETE
- [x] DATABASE_SCHEMA_DESIGN.md — SQLite/Prisma schema (6 models, 6 enums)
- [x] api-spec.md — CLI interface, Zod schemas, TypeScript interfaces, report.json structure
- [x] architecture.md — Module structure, dependency table, design decisions, data flow

## Phase 2: Foundation & Scaffolding ⏳ PENDING
- [ ] Initialize Node.js/TypeScript project (package.json, tsconfig.json)
- [ ] Install dependencies (commander, @octokit/rest, p-limit, pino, zod, prisma, js-yaml, cli-progress)
- [ ] Create prisma/schema.prisma from DATABASE_SCHEMA_DESIGN.md
- [ ] Run initial migration (prisma migrate dev --name init)
- [ ] Scaffold src/ directory structure per architecture.md
- [ ] Create config/index.ts (Zod env validation)
- [ ] Create lib/prisma.ts, lib/logger.ts shells
- [ ] TypeScript compiles clean (npx tsc --noEmit)
- [ ] dependency-checker: npm audit (no CRITICAL/HIGH CVEs)

## Phase 3: Implementation ⏳ PENDING
- [ ] GitHub API client with rate-limit tracking (lib/github-client.ts)
- [ ] Discovery: GH Archive HTTP downloader (discovery/gharchive.ts)
- [ ] Discovery: GitHub Search API (discovery/github-search.ts)
- [ ] Discovery: File input reader (discovery/file-input.ts)
- [ ] Ingestion pipeline (pipeline/ingestion.ts)
- [ ] Maintenance classifier (pipeline/maintenance.ts)
- [ ] Clone detection: SHA-256 Tier 1 (analyzers/clone-detection/sha256.ts)
- [ ] Clone detection: Jaccard Tier 2 (analyzers/clone-detection/jaccard.ts)
- [ ] Clone detection: MinHash Tier 3 (analyzers/clone-detection/minhash.ts)
- [ ] Credential scanner (analyzers/credential-scanner/scanner.ts)
- [ ] Permission extractor (analyzers/permission-extractor/extractor.ts)
- [ ] All repository layers (repositories/*.repo.ts)
- [ ] Report generator (reporting/report-generator.ts)
- [ ] CSV exporter (reporting/csv-exporter.ts)
- [ ] Pipeline runner with p-limit (pipeline/runner.ts)
- [ ] CLI entry point (src/cli.ts)
- [ ] TypeScript compiles clean

## Phase 4: Testing ⏳ PENDING
- [ ] Unit tests: maintenance classifier
- [ ] Unit tests: clone detection (all 3 tiers)
- [ ] Unit tests: credential scanner (verify no value stored)
- [ ] Unit tests: permission extractor
- [ ] Unit tests: report generator (CI calculations)
- [ ] Integration tests: pipeline runner (mocked GitHub API)
- [ ] Integration tests: SQLite writes (in-file test DB)
- [ ] Coverage ≥ 70% on changed files

## Phase 5: Code Review ⏳ PENDING
- [ ] Anti-pattern review (refactoring-agent)
- [ ] Fix CRITICAL/HIGH findings

## Phase 6: Static Code Analysis ⏳ PENDING
- [ ] ESLint + TypeScript checks
- [ ] Fix violations

## Phase 7: Security Review ⏳ PENDING
- [ ] OWASP review
- [ ] Credential scanner audit (verify ethical constraint enforced)
- [ ] Fix CRITICAL/HIGH security issues

## Phase 8: Finalize & Merge ⏳ PENDING
- [ ] Final documentation
- [ ] Commit and push
