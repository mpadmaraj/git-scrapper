# Dependency Vulnerability Audit Report

**Ticket**: git-repo-analyzer  
**Date**: 2026-06-06  
**Tool**: `npm audit` v10 (npm audit report v2)  
**Project Root**: `/Users/padmaraj.madatha/Documents/code/git-scrapper`  
**Scanned Packages**: 499 total (99 prod · 401 dev · 28 optional)

---

## Recommendation: ✅ PROCEED

> **No CRITICAL or HIGH CVEs detected.** Zero vulnerabilities found across all 499 installed packages. Phase 3 implementation is **not blocked** by dependency security issues.

---

## Summary Table

| Severity  | Count |
|-----------|-------|
| 🔴 CRITICAL | 0 |
| 🟠 HIGH     | 0 |
| 🟡 MODERATE | 0 |
| 🔵 LOW      | 0 |
| **TOTAL**   | **0** |

```
found 0 vulnerabilities
```

---

## Vulnerability List

_No vulnerabilities found._

---

## Key Production Dependency Versions

All eight required production dependencies are present, correctly declared, and installed at the expected versions.

| Package | Required Range | Declared (`package.json`) | Installed | Status |
|---------|---------------|--------------------------|-----------|--------|
| `commander` | `^12` | `^12.1.0` | `12.1.0` | ✅ OK |
| `@octokit/rest` | `^21` | `^21.1.1` | `21.1.1` | ✅ OK |
| `p-limit` | `^4` (CJS compat) | `^4.0.0` | `4.0.0` | ✅ OK — v4 (not v5+, ESM-only) |
| `pino` | `^9` | `^9.14.0` | `9.14.0` | ✅ OK |
| `zod` | `^3` | `^3.25.76` | `3.25.76` | ✅ OK |
| `@prisma/client` | `^6` | `^6.19.3` | `6.19.3` | ✅ OK |
| `js-yaml` | `^4` | `^4.2.0` | `4.2.0` | ✅ OK |
| `cli-progress` | `^3` | `^3.12.0` | `3.12.0` | ✅ OK |

**`p-limit` note**: v4.0.0 is installed. v5+ switched to pure ESM and would break CommonJS `require()` usage in this project. The pinned `^4` range is intentional and correct.

---

## Outdated Packages (Informational)

The following packages have newer major versions available. None are within the declared semver range (`npm outdated` reports these as informational only — `Current === Wanted`, meaning no in-range update is pending). **These do not block merge.**

| Package | Installed | Latest Available | Behind By | Notes |
|---------|-----------|-----------------|-----------|-------|
| `commander` | 12.1.0 | 15.0.0 | 3 major | No action required |
| `@octokit/rest` | 21.1.1 | 22.0.1 | 1 major | No action required |
| `@prisma/client` / `prisma` | 6.19.3 | 7.8.0 | 1 major | No action required |
| `p-limit` | 4.0.0 | 7.3.0 | 3 major | **Do NOT upgrade** — v5+ is ESM-only |
| `pino` | 9.14.0 | 10.3.1 | 1 major | No action required |
| `zod` | 3.25.76 | 4.4.3 | 1 major | No action required |
| `typescript` | 5.9.3 | 6.0.3 | 1 major | No action required |
| `dotenv` | 16.6.1 | 17.4.2 | 1 major | No action required |
| `eslint` | 9.39.4 | 10.4.1 | 1 major | No action required |
| `jest` / `@types/jest` | 29.7.0 / 29.5.14 | 30.4.2 / 30.0.0 | 1 major | No action required |
| `@faker-js/faker` | 9.9.0 | 10.4.0 | 1 major | No action required |
| `@types/node` | 20.19.42 | 25.9.2 | 5 major | Tracks Node.js LTS; no action required |

> **Policy**: Major-version upgrades require a dedicated CHANGELOG review and explicit approval. Do not auto-upgrade during feature development phases.

---

## Snyk Scan

Snyk is not configured in this project (no `.snyk` file or `snyk` CLI token detected). The `npm audit` scan using the GitHub Advisory Database is the authoritative source for this audit. Snyk configuration can be added in a future security hardening sprint.

---

## Audit Methodology

1. `npm audit --json` — machine-parseable, full vulnerability dataset
2. `npm audit` — human-readable summary
3. `npm outdated` — version currency check
4. Manual inspection of `package.json` and `package-lock.json` for key dependency version compliance

---

## Delegation Result

| Field | Value |
|-------|-------|
| **Status** | completed |
| **Summary** | 0 CVEs found across 499 packages; all 8 key production dependencies at correct versions |
| **Issues Found** | 0 critical / 0 high / 0 moderate / 0 low |
| **Next Step** | **proceed** — no blockers |
