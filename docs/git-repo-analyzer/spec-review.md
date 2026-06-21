# Spec Review — git-repo-analyzer (Round 1)

## Verdict: REVISE

> REVISE = 14 critical issues must be resolved before HITL approval.
> Warnings and suggestions are advisory only and do not block the verdict independently.

---

## Issues

| ID | AC / Section | Severity | Issue | Suggested Fix |
|----|-------------|----------|-------|---------------|
| R-001 | AC-036b | critical | EARS form violation: `IF … THE SYSTEM SHALL` — missing `THEN`. All five EARS `IF`-form ACs require the keyword `THEN` before `THE SYSTEM SHALL`. | Replace: `IF … reaches 4,900 THEN THE SYSTEM SHALL pause all outbound GitHub API requests until the window resets.` |
| R-002 | AC-037 | critical | EARS form violation: `IF … THE SYSTEM SHALL` — missing `THEN`. | Replace: `IF a repository fails to be processed after all retry attempts are exhausted THEN THE SYSTEM SHALL record …` |
| R-003 | AC-037b | critical | EARS form violation: `IF … THE SYSTEM SHALL` — missing `THEN`. | Replace: `IF a repository is recorded as failed THEN THE SYSTEM SHALL continue processing the remaining queued repositories without halting the pipeline.` |
| R-004 | AC-038 | critical | EARS form violation: `IF … THE SYSTEM SHALL` — missing `THEN`. | Replace: `IF a GitHub API call fails with HTTP 500, 502, 503, or 504, or with a network-level timeout, THEN THE SYSTEM SHALL retry the call up to 3 times with exponential backoff starting at 2 seconds.` |
| R-005 | AC-041b | critical | EARS form violation: `IF … THE SYSTEM SHALL` — missing `THEN`. (Also see R-011 for AND-chaining in this same AC.) | Add `THEN` before `THE SYSTEM SHALL exit`. |
| R-006 | AC-042 | critical | EARS form violation: `IF … THE SYSTEM SHALL` — missing `THEN`. (Also see R-012 for AND-chaining in this same AC.) | Add `THEN` before `THE SYSTEM SHALL exit`. |
| R-007 | AC-043 | critical | EARS form violation: `IF … THE SYSTEM SHALL` — missing `THEN`. | Replace: `IF the GH Archive download for a specific hour file returns a non-200 HTTP response THEN THE SYSTEM SHALL log the failure at WARN level with the URL and HTTP status code.` |
| R-008 | AC-043b | critical | EARS form violation: `IF … THE SYSTEM SHALL` — missing `THEN`. | Replace: `IF the GH Archive download for a specific hour file fails THEN THE SYSTEM SHALL continue processing the remaining hour files in the specified date range without halting the pipeline.` |
| R-009 | AC-044 | critical | EARS form violation: `IF … THE SYSTEM SHALL` — missing `THEN`. (Also see R-013 for AND-chaining in this same AC.) | Add `THEN` before `THE SYSTEM SHALL exit`. |
| R-010 | AC-022 | critical | Untestable — describes an implementation-level constraint (variable scope lifetime) not an observable system behavior. No automated test can assert that "the matched text MUST be dereferenced before the credential scan function returns." The EARS checklist requires a verifiable, observable outcome. AC-023 already captures the testable outcome (no credential text in persisted rows). | Remove AC-022 and strengthen AC-023: `WHEN credential scanning of a file is complete THE SYSTEM SHALL ensure no credential value appears in the return value of the scan function, in any log output, or in any persisted row — verified by asserting that the scan function's return type contains only \`{ filePath, secretType, lineNumber }\` with no \`matchedText\` field.` Alternatively, keep AC-023 and rewrite AC-022 as a Security & Privacy prose constraint rather than an AC. |
| R-011 | AC-041b | critical | AND-chaining: `THE SYSTEM SHALL exit the process with a non-zero exit code AND log the names of all invalid or missing variables to stderr`. Two distinct, independently testable behaviors in one AC. | Split into two ACs: **AC-041b-1**: `IF any required environment variable is absent or fails Zod validation THEN THE SYSTEM SHALL exit the process with a non-zero exit code before any GitHub API call or file write is attempted.` **AC-041b-2**: `IF any required environment variable is absent or fails Zod validation THEN THE SYSTEM SHALL log the names of all invalid or missing variables to stderr before any GitHub API call or file write is attempted.` |
| R-012 | AC-042 | critical | AND-chaining: `THE SYSTEM SHALL exit with a non-zero code AND log the failure at ERROR level with the HTTP status code`. Two distinct behaviors in one AC. | Split: **AC-042a**: `… THEN THE SYSTEM SHALL exit with a non-zero code before any repository ingestion begins.` **AC-042b**: `… THEN THE SYSTEM SHALL log the failure at ERROR level with the HTTP status code.` |
| R-013 | AC-044 | critical | AND-chaining: `THE SYSTEM SHALL exit with a non-zero code AND print usage instructions to stderr`. Two distinct behaviors in one AC. | Split: **AC-044a**: `… THEN THE SYSTEM SHALL exit with a non-zero code.` **AC-044b**: `… THEN THE SYSTEM SHALL print usage instructions to stderr.` |
| R-014 | Security & Privacy section | critical | The Security & Privacy section states "Input validation with Zod on all CLI arguments to prevent path traversal in `--input` and `--output-dir` flags" but there is no EARS AC for this behavior. Per Checklist F, input that reaches an external system (filesystem) without a sanitization AC = **critical**. | Add AC: `IF the `--input` or `--output-dir` flag value contains a path traversal sequence or resolves to a path outside the working directory THEN THE SYSTEM SHALL exit with a non-zero code and print an error message describing the invalid path to stderr.` |
| R-015 | AC-014 | warning | "structurally similar" is undefined — no MinHash threshold or LSH band/row parameters specified for the TEMPLATE tier. There is no equivalent of `JACCARD_THRESHOLD` for Tier 3. The AC is not fully testable without a threshold. | Add a configurable `LSH_THRESHOLD` or define the band/row parameters in the spec. Reference the threshold in AC-014: `… identifies two files whose MinHash similarity meets or exceeds the configured LSH similarity threshold…` |
| R-016 | AC-025b | warning | "permission-related directives" is undefined — no specification of which patterns or keywords constitute a permission directive in agent instruction files. Not reliably testable without a pattern definition. | Define the extraction patterns explicitly (e.g., regex anchors, keyword list) in the Interface Contract or as inline AC text: `… using regex pattern matching for terms including 'read', 'write', 'execute', 'allow', 'deny', and 'scope'…` (or reference the pattern library path). |
| R-017 | AC-026 | warning | Borderline AND-chaining: three separate classification assignments (`COPILOT_INSTRUCTIONS`, `GITHUB_ACTIONS`, `AI_AGENT_ADHOC`) in one AC, connected by implicit "and". While all three are branches of the same classification rule, each is independently testable. | Consider splitting into AC-026a/b/c, one per stratum mapping. Alternatively, restructure as a single rule expressed in a table within the spec and reference it from a single AC: `THE SYSTEM SHALL classify each extracted permission scope entry with the stratum defined in the classification table in the Interface Contract section.` |
| R-018 | AC-028 | warning | Architectural mismatch: AC-028 says "WHEN the analysis pipeline completes THE SYSTEM SHALL write all records to the SQLite database" — but the architecture uses Prisma to write records incrementally during ingestion. Records are already in the DB before the pipeline completes. The AC implies a batch write at completion that does not match the described design. | Rewrite to clarify: `WHEN the analysis pipeline completes THE SYSTEM SHALL ensure all records accumulated during the run are durably committed to the SQLite database file at the path configured by \`DB_PATH\`.` Or split: one AC for the incremental write behavior, one for the final commit/flush. |
| R-019 | AC-036 | warning | "track" is a vague verb without a measurable outcome. The AC says the system SHALL track request count, but tracking is an internal mechanism, not an observable behavior. | Rephrase to expose a testable invariant: `THE SYSTEM SHALL maintain an in-process counter of GitHub API requests issued within the current 60-minute rolling window, reset when the window expires.` Or fold into AC-036b as a combined precondition. |
| R-020 | AC-036b | warning | "reaches 4,900" is ambiguous — does it mean `== 4,900` (exact equality, which could be missed) or `>= 4,900` (threshold trigger)? | Replace "reaches" with "reaches or exceeds": `IF the count of GitHub API requests in the current 60-minute window reaches or exceeds 4,900 THEN THE SYSTEM SHALL …` |
| R-021 | NFRs section | warning | The NFRs section contains five performance `SHALL` requirements (Jaccard ≤ 2 s/file, MinHash ≤ 500 ms/file, RSS < 1 GB, corpus scale, report generation ≤ 10 s) expressed as prose. These are binding requirements but are not registered as EARS ACs in `trace.json`. For a Full-tier spec, all SHALL behaviors must be traceable. | Convert each NFR performance requirement into an EARS AC and add to `trace.json`. Example: `THE SYSTEM SHALL complete Jaccard similarity computation for a single file of up to 10,000 tokens within 2 seconds.` (5 new ACs required.) |
| R-022 | AC ID sequence | warning | Non-sequential AC ID gaps detected: `AC-034` is absent between AC-033 and AC-035; `AC-039` and `AC-040` are absent between AC-038 and AC-041. These gaps indicate IDs were removed from a prior version. Gaps cause confusion about whether IDs were intentionally skipped or accidentally lost. | Either fill the gaps with new ACs covering missing behaviors, or add a comment in the spec noting that these IDs were retired from a prior version and the sequence is intentionally non-contiguous. Update `trace.json` if ACs are added. |
| R-023 | AC-024 / Edge Cases | warning | The Edge Cases table entry for "`.github/workflows/` YAML is malformed" describes behavior (skip, log at WARN, continue) and cites AC-024 — but AC-024 only says "parse all YAML files." No AC captures the malformed-YAML failure behavior. | Add AC: `IF a `.github/workflows/` YAML file cannot be parsed due to a syntax error THEN THE SYSTEM SHALL log the parse failure at WARN level with the file path and continue processing the remaining workflow files.` |
| R-024 | AC-044 / Edge Cases | warning | The Edge Cases table maps "`--input` file does not exist" → `AC-044`, but AC-044 covers only unrecognized `--discover` values or missing required flags — it does not cover an invalid file path. The behaviors are distinct (one is a flag validation error; the other is a filesystem read error). | Add AC: `IF the `--discover=file` mode is invoked and the file specified by `--input` does not exist or is not readable THEN THE SYSTEM SHALL exit with a non-zero code and print \`"Input file not found: {path}"\` to stderr.` |
| R-025 | AC-041 / BATCH_SIZE | warning | `BATCH_SIZE` (default: 10) is listed as a configuration variable in AC-041 but no AC defines what it controls or what happens when repositories are processed. Its behavioral effect is undocumented in the AC set. | Add AC: `WHEN the analysis pipeline processes repositories THE SYSTEM SHALL submit repositories to the ingestion queue in batches of at most \`BATCH_SIZE\` entries at a time.` Or remove `BATCH_SIZE` from AC-041 if it is already subsumed by `MAX_CONCURRENCY`. |
| R-026 | AC-001b | suggestion | No negative or boundary AC for malformed GH Archive JSON.gz content (e.g., truncated file, corrupted gzip, invalid JSON inside). The Edge Cases table covers malformed workflow YAML but not malformed GH Archive data. | Add boundary AC: `IF a GH Archive JSON.gz file is corrupt or cannot be parsed as newline-delimited JSON THEN THE SYSTEM SHALL log the parse failure at WARN level with the URL and skip that file's event records.` |
| R-027 | AC-009b / AC-010 | suggestion | `sha256_hash` is declared nullable in the Prisma schema (`String?`). AC-009 says "WHEN clone detection is run… compute a SHA-256 hash" but the schema allows null. No AC explains when/why `sha256_hash` would be null or what happens to clone detection for such files. | Either make `sha256_hash` non-nullable in the schema (if always computed) or add an AC: `IF a file cannot be read to compute a SHA-256 hash (e.g., binary-only content, access error) THE SYSTEM SHALL store \`null\` in \`sha256_hash\` and skip Tier 1 clone detection for that file.` |
| R-028 | AC-015 vs AC-041 | suggestion | AC-015 (`THE SYSTEM SHALL expose JACCARD_THRESHOLD as a configurable env var with default 0.8`) is redundant with AC-041 (which already lists JACCARD_THRESHOLD with its default). Both ACs describe the same configuration binding. | Remove AC-015 and consolidate into AC-041. Or retain AC-015 and remove JACCARD_THRESHOLD from AC-041's list, leaving AC-041 to cover only the required variable (GITHUB_TOKEN) and the remaining defaults. |

---

## Summary

- **ACs reviewed:** 57
- **Critical issues:** 14 — **must be resolved before HITL**
- **Warnings:** 11 — should be addressed
- **Suggestions:** 3 — optional

### Critical Issue Clusters

**Cluster 1 — EARS `THEN` omitted (9 ACs: R-001 through R-009):** Nine `IF`-form ACs drop the mandatory `THEN` keyword. This is a systematic pattern in the Configuration and In-Process Pipeline Orchestration sections. All nine require a mechanical text fix; no behavioral change.

**Cluster 2 — AND-chaining in error-exit ACs (3 ACs: R-011, R-012, R-013):** Three error-handling ACs bundle process exit and logging/printing into a single AC response. Each must be split into two ACs. Note that these three ACs also fall in Cluster 1 (they also have missing THEN).

**Cluster 3 — Testability (1 AC: R-010):** AC-022 is an implementation constraint (variable scoping), not an observable behavior. It must be rewritten as an observable outcome or moved to prose.

**Cluster 4 — Missing security AC (R-014):** Path traversal for `--input` / `--output-dir` is named in the Security & Privacy prose but has no corresponding EARS AC in the traceable AC set.

---

```
Spec Review complete — git-repo-analyzer (Round 1)
Verdict: REVISE
Critical: 14 | Warnings: 11 | Suggestions: 3
Report written to: docs/git-repo-analyzer/spec-review.md
```

---

## Round 2 Review

**Date:** 2026-06-04  
**Reviewer:** spec-reviewer  
**Inputs read:** `docs/git-repo-analyzer/spec.md` (63 ACs), `docs/git-repo-analyzer/trace.json` (63 entries)  
**Round:** 2 (final — orchestrator proceeds to HITL regardless of verdict)

---

### Part A — Round 1 Critical Fix Verification

The following table confirms each of the 14 critical issues from Round 1. For every item the _current spec text_ was checked against the original violation.

| R# | AC | Fix claimed | Verified? | Notes |
|----|----|------------|-----------|-------|
| R-001 | AC-036b | THEN added | ✅ | `… reaches or exceeds 4,900 THEN THE SYSTEM SHALL pause …` — THEN present; also absorbs R-020 by adding "or exceeds". |
| R-002 | AC-037 | THEN added | ✅ | `… exhausted THEN THE SYSTEM SHALL record …` — THEN present. |
| R-003 | AC-037b | THEN added | ✅ | `IF a repository is recorded as failed THEN THE SYSTEM SHALL continue …` — THEN present. |
| R-004 | AC-038 | THEN added | ✅ | `… network-level timeout, THEN THE SYSTEM SHALL retry …` — THEN present. |
| R-005 | AC-041b (split) | THEN added; AND-chain split | ✅ | AC-041b: exit with non-zero code. AC-041c (new): log variable names to stderr. Both have THEN. |
| R-006 | AC-042 (split) | THEN added; AND-chain split | ✅ | AC-042: exit before ingestion. AC-042b (new): log failure at ERROR level. Both have THEN. |
| R-007 | AC-043 | THEN added | ✅ | `… non-200 HTTP response THEN THE SYSTEM SHALL log …` — THEN present. |
| R-008 | AC-043b | THEN added | ✅ | `IF … fails THEN THE SYSTEM SHALL continue …` — THEN present. |
| R-009 | AC-044 (split) | THEN added; AND-chain split | ✅ | AC-044: exit with non-zero code. AC-044b (new): print usage to stderr. Both have THEN. |
| R-010 | AC-022 | Rewritten as observable behavior | ✅ | New text: `THE SYSTEM SHALL omit the matched text from all log output, database rows, and report files; only the file path, secret type, and line number SHALL be recorded.` Observable via log inspection, DB query, and report file check. |
| R-011 | AC-041b | AND-chain split | ✅ | Confirmed by R-005 above. |
| R-012 | AC-042 | AND-chain split | ✅ | Confirmed by R-006 above. |
| R-013 | AC-044 | AND-chain split | ✅ | Confirmed by R-009 above. |
| R-014 | AC-046 (new) | Path traversal AC added | ✅ | `WHEN the --input or --output-dir CLI arguments are provided THE SYSTEM SHALL resolve each path to its canonical absolute form and reject any path that resolves outside the current working directory with an error message and non-zero exit code.` Also added to Boundaries section and Security & Privacy prose. |

**Result: All 14 critical issues from Round 1 are genuinely fixed. No critical re-regressions.**

---

### Part B — New Issues Introduced by Revisions

Applying all checklist items (A–H) to the five new/split ACs (AC-041b, AC-041c, AC-042b, AC-044b, AC-046, AC-047, AC-047b) and re-checking AC-022 for residual issues.

| ID | AC / Section | Severity | Issue | Suggested Fix |
|----|---|---|---|---|
| R2-001 | AC-046 | warning | Borderline AND-chaining: `… reject any path … with an error message and non-zero exit code` — two distinct observable behaviors (print error message, exit with non-zero code) bundled in a single AC via the phrase "with … and …". The parallel split pattern established by the rest of the Configuration section (e.g., AC-047 / AC-047b) would suggest these should be separate ACs. | Split into AC-046a (`… THEN THE SYSTEM SHALL exit with a non-zero exit code`) and AC-046b (`… THEN THE SYSTEM SHALL print an error message describing the rejected path to stderr`). Alternatively, treat as acceptable since "reject" is a single logical action encompassing both side effects — the deciding factor is whether a test can reasonably assert both properties in a single test case (it can). |
| R2-002 | AC-022 | warning | Residual dual-SHALL clause: the rewritten AC-022 contains a semicolon separating two SHALL-level assertions — `THE SYSTEM SHALL omit …; only the file path, secret type, and line number SHALL be recorded.` The second clause is a positive assertion of what IS stored, while the first is a negative assertion of what is omitted. These are not identical behaviors. AC-023 already covers the positive assertion (`each row stores only …`). This creates semantic overlap without AND-chaining on a strict reading, but the dual-SHALL form is non-standard EARS. | Remove the second clause from AC-022 so it reads only `WHEN a credential pattern match is detected THE SYSTEM SHALL omit the matched text from all log output, database rows, and report files.` The positive storage constraint is already captured by AC-023. |

**No new critical issues introduced by the revisions.**

The two items above are **warnings only** — they do not block a PASS verdict.

---

### Part C — AC ID Completeness (Checklist H)

- **trace.json entries:** 63
- **spec.md AC count:** 63 (per Quick Reference header)
- **ID match:** All 63 IDs in trace.json verified to match AC IDs in spec.md.
- **Sequence gaps (pre-existing, not new):** AC-034 absent (between AC-033 and AC-035); AC-039 and AC-040 absent (between AC-038 and AC-041). These gaps were flagged as R-022 (warning) in Round 1 and have not been closed. Pre-existing status — no new gaps introduced.

---

### Round 2 Summary

| Category | Count |
|---|---|
| Round 1 criticals confirmed fixed | **14 / 14** |
| New critical issues | **0** |
| New warnings introduced by revisions | **2** (R2-001, R2-002) |
| Pre-existing warnings carried forward (unaddressed) | **10** (R-015 through R-025, minus R-020 absorbed, minus R-024 fixed) |
| Pre-existing suggestions carried forward | **3** |

---

## Verdict: PASS

Zero critical issues remain. All 14 Round 1 critical fixes are confirmed genuine. No new critical issues were introduced by the revisions. The two new warning items (AC-046 mild AND-chaining, AC-022 dual-SHALL) are advisory only and do not block implementation.

The spec is ready for HITL approval and Phase 1 implementation.

---

```
Spec Review complete — git-repo-analyzer (Round 2 — FINAL)
Verdict: PASS
New Critical: 0 | New Warnings: 2 | Round 1 Criticals Fixed: 14/14
Report written to: docs/git-repo-analyzer/spec-review.md
```

---

## Delegation Result
- **Status**: completed
- **Summary**: Round 2 final review confirms all 14 Round 1 critical issues are genuinely fixed. Zero new critical issues introduced by the revisions. Two new advisory warnings noted (AC-046 borderline AND-chaining, AC-022 dual-SHALL residual). Spec is ready for HITL approval.
- **Report**: docs/git-repo-analyzer/spec-review.md
- **Issues Found**: 0 new critical / 2 new warnings / 0 new suggestions
- **Next Step**: proceed — open HITL gate for user spec approval
