# Git Repository Analysis Report

**Generated:** 18/6/2026, 11:21:33 pm

## §8.1 Prevalence Study (Paper-Ready Summary)

> **Sample adequacy:** ADEQUATE — Preliminary results from an ongoing study: N=10008 repositories across 9357 distinct organizations (target: 10,000). Confidence intervals below are already narrow enough to support directional claims.

**Target:** N = 10,000 repositories | **Actual:** N = 10,008 | **Organizations:** 9,357 distinct organizations | **Failed repos:** 80

### Table 0. Corpus snapshot

_Do not use the combined config-file row for agent-governance claims — CI/CD workflows dominate file count and dilute agent-config signal._

| Dimension | Value |
| --- | ---: |
| Total files scanned | 33,620 |
| Total config files | 30,581 |
| Repos with ≥1 AI agent config | 8.45% (846/10008) |
| Repos with ≥1 CI/CD workflow | 49% (4904/10008) |

| File category | Files |
| --- | ---: |
| AI agent configs (Cursor, Claude, Copilot — excludes CI/CD workflows) | 6,145 |
| GitHub Actions workflows (`.github/workflows/*.yml`) | 24,436 |
| Copilot instructions (`.github/copilot-instructions.md`) | 261 |
| Cursor rules (`.cursor/rules/**`, `.cursorrules`) | 443 |
| Claude config (`.claude/**`, `CLAUDE.md`) | 5,441 |
| All configuration files (combined — do not use for agent-governance claims) | 30,581 |

_Not every repo has an agent config — 6,145 agent-config files across 10,008 repos (8.45% of repos have ≥1). Use file-level stats as the primary lens for agent governance._

### Methodology caveats

- **Selection bias:** Repos were discovered because they contain agent configuration files — this is a prevalence study within the "already adopted AI agents" population, not all of GitHub.
- **Sample size:** N=10,008 meets the target of 10,000 repositories.
- **Permission parser:** Agent-config permission extraction uses regex heuristics; YAML-like false positives are excluded. True agent permission coverage is approximately 0%.
- **Credential scanner:** Credential detection is regex-only (metadata stored; secret values never persisted). Treat prevalence as a lower-bound estimate with possible false positives.
- **Clone pair filter:** Clone analysis by file type filters on the source file path only; asymmetric pairs where only the target is an agent config are excluded.
- **Data collection:** Data collected via live GitHub API during the scan run.

### Table 1. Prevalence study results

_Granularity: **[file-level]** rows are primary for version-control depth claims; **[repo-level, secondary/supplementary]** rows are supporting only (most repos have only one agent config file)._

| Measurement | Finding | 95% CI / notes |
| --- | --- | --- |
| [file-level] AI agent config files with exactly 1 commit | 58.45% (3592/6145 files) | 57.22% – 59.68% |
| [file-level] AI agent config files with ≤2 commits | 74.26% (4563/6145 files) | 73.15% – 75.33% |
| [file-level] Median commit count per AI agent config file | 1 | IQR: 1–3 (n=6145 files) |
| [file-level] Median commits/month per AI agent config file (file-age normalized) | 0.4 | IQR: 0.2–1; median file age 4 mo (n=6145) |
| [file-level] Median commits/month per CI/CD workflow file (file-age normalized) | 0.6 | IQR: 0.20689655172413793–1.2; median file age 17 mo (n=24436) |
| [cohort ≥2024-01-01] AI agent configs — median commits/month | 0.4 | n=6144 files; median file age 4 mo |
| [cohort ≥2024-01-01] CI/CD workflows — median commits/month | 0.75 | n=15852 files; median file age 8 mo |
| [file-level] CI/CD workflow files with ≤2 commits | 24.31% (5940/24436 files) | 23.77% – 24.85% |
| Config files appearing as exact duplicates across ≥2 repos | 1619 content groups, 5733 file instances (18.75% of config files) | 18.31% – 19.19% |
| Config-file clone pairs (cross-org share) | 75.51% cross-org (66839/88517 pairs); 32677 near + 52833 template + 3007 exact pairs | 21678 within-org / 66839 cross-org pairs |
| [repo-level, supplementary] Repos with ≥1 exact clone in AI agent configs | 0.35% (35/10008 repos) | 0.25% – 0.49% |
| [repo-level, supplementary] Repos with ≥1 near clone in AI agent configs | 0.59% (59/10008 repos) | 0.46% – 0.76% |
| [repo-level, supplementary] Repos with ≥1 template clone in AI agent configs | 0.8% (80/10008 repos) | 0.64% – 0.99% |
| Duplicate clusters spanning ≥2 organizations | 540 near/template clusters, 702 exact clusters | across 9357 distinct organizations (full list in artifact repository) |
| Repos with ≥1 credential pattern in configuration files | 3.18% (318/10008 repos; ~1 in 31 repos) | 2.85% – 3.54% |
| CI/CD workflow files declaring explicit permission scopes | 33.39% (8158/24436 files) | file-level coverage |
| [file-level] AI agent config files declaring explicit permission scopes | 31 (31/6145 files) — 6 parser false positives excluded | Parser matched YAML-like structures without meaningful permission declarations; true coverage is 0%. |
| [repo-level, secondary] Repos with ≤1 commit to an AI agent config file | 5.47% (547/10008 repos) | 5.04% – 5.93% |
| [repo-level, secondary] Repos with ≤2 commits to an AI agent config file | 6.35% (636/10008 repos) | 5.89% – 6.85% |
| [repo-level, secondary] Repos with ≥1 explicit permission scope in AI agent configs | 0.2% (20/10008 repos) | 0.13% – 0.31% |

### Table 2. Version control depth by file category

Tracked paths: `.github/workflows/*.yml`, `.github/copilot-instructions.md`, `.cursor/rules/**`, `.cursorrules`, `.claude/**`, `CLAUDE.md`

#### AI agent configs (Cursor, Claude, Copilot — excludes CI/CD workflows)

| Statistic | Value | 95% CI |
| --- | ---: | --- |
| Config files analysed | 6,145 | — |
| Mean commits per file | 3.05 | — |
| Median (IQR) | 1 (1 – 3) | — |
| Range | 0 – 243 | — |
| Files with exactly 1 commit | 58.45% (3592/6145) | 57.22% – 59.68% |
| Files with ≤1 commit ("unmanaged") | 58.49% | — |
| Files with ≤2 commits | 74.26% (4563/6145) | 73.15% – 75.33% |
| Files with ≤5 commits | 89.76% | — |

#### GitHub Actions workflows (`.github/workflows/*.yml`)

| Statistic | Value | 95% CI |
| --- | ---: | --- |
| Config files analysed | 24,436 | — |
| Mean commits per file | 30.46 | — |
| Median (IQR) | 7 (3 – 20) | — |
| Range | 0 – 89765 | — |
| Files with exactly 1 commit | 14.07% (3438/24436) | 13.64% – 14.51% |
| Files with ≤1 commit ("unmanaged") | 14.09% | — |
| Files with ≤2 commits | 24.31% (5940/24436) | 23.77% – 24.85% |
| Files with ≤5 commits | 42.69% | — |

#### Copilot instructions (`.github/copilot-instructions.md`)

| Statistic | Value | 95% CI |
| --- | ---: | --- |
| Config files analysed | 261 | — |
| Mean commits per file | 6.51 | — |
| Median (IQR) | 2 (1 – 5) | — |
| Range | 1 – 194 | — |
| Files with exactly 1 commit | 34.48% (90/261) | 28.98% – 40.44% |
| Files with ≤1 commit ("unmanaged") | 34.48% | — |
| Files with ≤2 commits | 54.02% (141/261) | 47.96% – 59.97% |
| Files with ≤5 commits | 77.01% | — |

#### Cursor rules (`.cursor/rules/**`, `.cursorrules`)

| Statistic | Value | 95% CI |
| --- | ---: | --- |
| Config files analysed | 443 | — |
| Mean commits per file | 2.5 | — |
| Median (IQR) | 1 (1 – 2) | — |
| Range | 1 – 35 | — |
| Files with exactly 1 commit | 62.75% (278/443) | 58.16% – 67.13% |
| Files with ≤1 commit ("unmanaged") | 62.75% | — |
| Files with ≤2 commits | 76.3% (338/443) | 72.12% – 80.02% |
| Files with ≤5 commits | 93.23% | — |

#### Claude config (`.claude/**`, `CLAUDE.md`)

| Statistic | Value | 95% CI |
| --- | ---: | --- |
| Config files analysed | 5,441 | — |
| Mean commits per file | 2.93 | — |
| Median (IQR) | 1 (1 – 2) | — |
| Range | 0 – 243 | — |
| Files with exactly 1 commit | 59.25% (3224/5441) | 57.94% – 60.55% |
| Files with ≤1 commit ("unmanaged") | 59.29% | — |
| Files with ≤2 commits | 75.06% (4084/5441) | 73.89% – 76.19% |
| Files with ≤5 commits | 90.09% | — |


### Table 2b. Age-normalized version-control rate by file category

_Commits per month = lifetime commit count ÷ max(file age in months, 1), where file age is measured from first commit to report generation. Bounds the artifact-age confound in raw commit-depth comparisons (Table 2)._

#### AI agent configs (Cursor, Claude, Copilot — excludes CI/CD workflows)

| Statistic | Value | Notes |
| --- | ---: | --- |
| Config files analysed | 6,145 | — |
| Median file age (months, IQR) | 4 (2 – 6) | since first commit |
| Median commits/month (IQR) | 0.4 (0.2 – 1) | file-age normalized |
| Mean commits/month | 0.824 | — |
| Files with age &lt; 6 months | 66.46% | artifact-age confound indicator |
| Files with age &lt; 12 months | 96.24% | — |

#### GitHub Actions workflows (`.github/workflows/*.yml`)

| Statistic | Value | Notes |
| --- | ---: | --- |
| Config files analysed | 24,436 | — |
| Median file age (months, IQR) | 17 (6 – 40) | since first commit |
| Median commits/month (IQR) | 0.6 (0.20689655172413793 – 1.2) | file-age normalized |
| Mean commits/month | 1.381 | — |
| Files with age &lt; 6 months | 22.5% | artifact-age confound indicator |
| Files with age &lt; 12 months | 40.49% | — |

#### Copilot instructions (`.github/copilot-instructions.md`)

| Statistic | Value | Notes |
| --- | ---: | --- |
| Config files analysed | 261 | — |
| Median file age (months, IQR) | 6 (5 – 9) | since first commit |
| Median commits/month (IQR) | 0.4 (0.2 – 1) | file-age normalized |
| Mean commits/month | 0.971 | — |
| Files with age &lt; 6 months | 32.18% | artifact-age confound indicator |
| Files with age &lt; 12 months | 90.04% | — |

#### Cursor rules (`.cursor/rules/**`, `.cursorrules`)

| Statistic | Value | Notes |
| --- | ---: | --- |
| Config files analysed | 443 | — |
| Median file age (months, IQR) | 6 (5 – 11) | since first commit |
| Median commits/month (IQR) | 0.16666666666666666 (0.14285714285714285 – 0.36363636363636365) | file-age normalized |
| Mean commits/month | 0.397 | — |
| Files with age &lt; 6 months | 25.96% | artifact-age confound indicator |
| Files with age &lt; 12 months | 75.4% | — |

#### Claude config (`.claude/**`, `CLAUDE.md`)

| Statistic | Value | Notes |
| --- | ---: | --- |
| Config files analysed | 5,441 | — |
| Median file age (months, IQR) | 4 (2 – 6) | since first commit |
| Median commits/month (IQR) | 0.4 (0.25 – 1) | file-age normalized |
| Mean commits/month | 0.851 | — |
| Files with age &lt; 6 months | 71.4% | artifact-age confound indicator |
| Files with age &lt; 12 months | 98.24% | — |


### Table 2c. Cohort-matched version-control rate (files first committed ≥ 2024-01-01)

_Subset aligned with discovery filter `pushed:>2024-01-01`; compares files of similar minimum vintage._

#### AI agent configs (Cursor, Claude, Copilot — excludes CI/CD workflows)

| Statistic | Value | Notes |
| --- | ---: | --- |
| Config files analysed | 6,144 | — |
| Median file age (months, IQR) | 4 (2 – 6) | since first commit |
| Median commits/month (IQR) | 0.4 (0.2 – 1) | file-age normalized |
| Mean commits/month | 0.824 | — |
| Files with age &lt; 6 months | 66.47% | artifact-age confound indicator |
| Files with age &lt; 12 months | 96.26% | — |

#### GitHub Actions workflows (`.github/workflows/*.yml`)

| Statistic | Value | Notes |
| --- | ---: | --- |
| Config files analysed | 15,852 | — |
| Median file age (months, IQR) | 8 (4 – 16) | since first commit |
| Median commits/month (IQR) | 0.75 (0.2857142857142857 – 1.6666666666666667) | file-age normalized |
| Mean commits/month | 1.524 | — |
| Files with age &lt; 6 months | 34.68% | artifact-age confound indicator |
| Files with age &lt; 12 months | 62.42% | — |

#### Copilot instructions (`.github/copilot-instructions.md`)

| Statistic | Value | Notes |
| --- | ---: | --- |
| Config files analysed | 260 | — |
| Median file age (months, IQR) | 6 (5 – 9) | since first commit |
| Median commits/month (IQR) | 0.4083333333333333 (0.2 – 1) | file-age normalized |
| Mean commits/month | 0.975 | — |
| Files with age &lt; 6 months | 32.31% | artifact-age confound indicator |
| Files with age &lt; 12 months | 90.38% | — |

#### Cursor rules (`.cursor/rules/**`, `.cursorrules`)

| Statistic | Value | Notes |
| --- | ---: | --- |
| Config files analysed | 443 | — |
| Median file age (months, IQR) | 6 (5 – 11) | since first commit |
| Median commits/month (IQR) | 0.16666666666666666 (0.14285714285714285 – 0.36363636363636365) | file-age normalized |
| Mean commits/month | 0.397 | — |
| Files with age &lt; 6 months | 25.96% | artifact-age confound indicator |
| Files with age &lt; 12 months | 75.4% | — |

#### Claude config (`.claude/**`, `CLAUDE.md`)

| Statistic | Value | Notes |
| --- | ---: | --- |
| Config files analysed | 5,441 | — |
| Median file age (months, IQR) | 4 (2 – 6) | since first commit |
| Median commits/month (IQR) | 0.4 (0.25 – 1) | file-age normalized |
| Mean commits/month | 0.851 | — |
| Files with age &lt; 6 months | 71.4% | artifact-age confound indicator |
| Files with age &lt; 12 months | 98.24% | — |


### Artifact-age confound summary

| File type | Files | Median file age (mo) | &lt;6 mo | &lt;12 mo |
| --- | ---: | ---: | ---: | ---: |
| AI agent configs (Cursor, Claude, Copilot — excludes CI/CD workflows) | 6,145 | 4 | 66.46% | 96.24% |
| GitHub Actions workflows (`.github/workflows/*.yml`) | 24,436 | 17 | 22.5% | 40.49% |
| Copilot instructions (`.github/copilot-instructions.md`) | 261 | 6 | 32.18% | 90.04% |
| Cursor rules (`.cursor/rules/**`, `.cursorrules`) | 443 | 6 | 25.96% | 75.4% |
| Claude config (`.claude/**`, `CLAUDE.md`) | 5,441 | 4 | 71.4% | 98.24% |

### Maintenance posture by file category (18-month dormancy rule)

_Uses ingested maintenance category (dormant / lightly / actively maintained). Primary comparison: AI agent configs vs CI/CD workflows._

#### AI agent configs (Cursor, Claude, Copilot — excludes CI/CD workflows)

| Category | Count | % | 95% CI |
| --- | ---: | ---: | --- |
| Dormant | 4 | 0.07% | 0.03% – 0.17% |
| Lightly maintained | 5,512 | 89.7% | 88.91% – 90.43% |
| Actively maintained | 629 | 10.24% | 9.5% – 11.02% |

#### GitHub Actions workflows (`.github/workflows/*.yml`)

| Category | Count | % | 95% CI |
| --- | ---: | ---: | --- |
| Dormant | 3,233 | 13.23% | 12.81% – 13.66% |
| Lightly maintained | 8,164 | 33.41% | 32.82% – 34% |
| Actively maintained | 13,039 | 53.36% | 52.73% – 53.98% |

#### Copilot instructions (`.github/copilot-instructions.md`)

| Category | Count | % | 95% CI |
| --- | ---: | ---: | --- |
| Dormant | 2 | 0.77% | 0.21% – 2.75% |
| Lightly maintained | 199 | 76.25% | 70.72% – 81% |
| Actively maintained | 60 | 22.99% | 18.3% – 28.46% |

#### Cursor rules (`.cursor/rules/**`, `.cursorrules`)

| Category | Count | % | 95% CI |
| --- | ---: | ---: | --- |
| Dormant | 0 | 0% | 0% – 0.86% |
| Lightly maintained | 413 | 93.23% | 90.5% – 95.22% |
| Actively maintained | 30 | 6.77% | 4.78% – 9.5% |

#### Claude config (`.claude/**`, `CLAUDE.md`)

| Category | Count | % | 95% CI |
| --- | ---: | ---: | --- |
| Dormant | 2 | 0.04% | 0.01% – 0.13% |
| Lightly maintained | 4,900 | 90.06% | 89.23% – 90.82% |
| Actively maintained | 539 | 9.91% | 9.14% – 10.73% |

### Table 3. Clone analysis by file type (config files only)

| File type | Exact pairs | Near pairs | Template pairs | Cross-org pairs | Exact clusters (≥2 orgs) | Near/template clusters (≥2 orgs) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| AI agent configs (Cursor, Claude, Copilot — excludes CI/CD workflows) | 166 | 3689 | 4910 | 1546 | 87 | 27 |
| GitHub Actions workflows (`.github/workflows/*.yml`) | 2841 | 28988 | 47923 | 65293 | 615 | 514 |
| Copilot instructions (`.github/copilot-instructions.md`) | 6 | 10 | 11 | 10 | 4 | 1 |
| Cursor rules (`.cursor/rules/**`, `.cursorrules`) | 7 | 609 | 664 | 8 | 0 | 3 |
| Claude config (`.claude/**`, `CLAUDE.md`) | 153 | 3070 | 4235 | 1528 | 83 | 24 |

### Table 4. Permission scope file coverage by category

| File type | Files scanned | Files with declared scopes | Coverage % | Parser false positives excluded |
| --- | ---: | ---: | ---: | ---: |
| AI agent configs (Cursor, Claude, Copilot — excludes CI/CD workflows) | 6,145 | 31 | 0.5% | 6 |
| GitHub Actions workflows (`.github/workflows/*.yml`) | 24,436 | 8,158 | 33.39% | 0 |
| Copilot instructions (`.github/copilot-instructions.md`) | 261 | 1 | 0.38% | 0 |
| Cursor rules (`.cursor/rules/**`, `.cursorrules`) | 443 | 2 | 0.45% | 0 |
| Claude config (`.claude/**`, `CLAUDE.md`) | 5,441 | 28 | 0.51% | 6 |

### Clone analysis totals (config files + cross-organization)

| Metric | Value |
| --- | ---: |
| Exact duplicate content groups (≥2 repos) | 1619 |
| Exact duplicate file instances | 5733 |
| Exact / near / template file pairs | 3007 / 32677 / 52833 |
| Clone pairs within same org | 21678 |
| Clone pairs across different orgs | 66839 (75.51%) |
| Near/template clusters spanning ≥2 orgs | 540 |
| Exact clusters spanning ≥2 orgs | 702 |
| Jaccard threshold (near clones) | 0.8 |

_Full organization list (9357 orgs): see `organizations.txt` in the artifact repository._

### Maintenance category definitions

- **Dormant:** No commit in the preceding 18 months, or zero lifetime commits
- **Lightly maintained:** 1–5 lifetime commits and not dormant by the 18-month rule
- **Actively maintained:** ≥6 lifetime commits and not dormant by the 18-month rule
- **Unmanaged config (§8.1):** Configuration file with ≤1 lifetime commit (§8.1 change-control discipline)

---

## Supplementary Detail (not for paper claims)

_The sections below use mixed denominators (all scanned files, all repos, scope row counts). For the whitepaper, use Tables 0–4 above only._

## Run Summary

| Metric | Value |
| --- | ---: |
| Repositories analyzed | 10,008 |
| Files analyzed | 33,620 |
| Failed repositories | 80 |
| GitHub API calls | 332 |
| Duration | 8m 45s |

## File Maintenance (all scanned files — not config-specific)

> For agent-config maintenance posture, see **Maintenance posture by file category** in the §8.1 section above.

| Category | Count | % | 95% CI |
| --- | ---: | ---: | --- |
| Dormant | 3,575 | 10.63% | 10.31% – 10.97% |
| Lightly maintained | 15,857 | 47.17% | 46.63% – 47.7% |
| Actively maintained | 14,188 | 42.2% | 41.67% – 42.73% |

## Clone Detection (all files — repos with ≥1 clone pair; not config-scoped)

> For config-scoped clone analysis, see Tables 1 and 3 in the §8.1 section above.

| Category | Count | % | 95% CI |
| --- | ---: | ---: | --- |
| Exact clones (SHA-256) | 245 | 2.45% | 2.16% – 2.77% |
| Near clones (Jaccard) | 1,490 | 14.89% | 14.2% – 15.6% |
| Template clones (MinHash) | 2,243 | 22.41% | 21.61% – 23.24% |

## Credential Exposure

> Metadata only — secret values are never stored.

| Metric | Value |
| --- | ---: |
| Repos with findings | 318 |
| Files with findings | 836 |
| Exposure rate (95% CI) | 2.85% – 3.54% |

### By secret type (repos)

| Category | Count | % | 95% CI |
| --- | ---: | ---: | --- |
| API key | 48 | 0.48% | 0.36% – 0.64% |
| Password | 228 | 2.28% | 2% – 2.59% |
| Token | 56 | 0.56% | 0.43% – 0.73% |
| Certificate | 3 | 0.03% | 0.01% – 0.09% |
| Connection string | 122 | 1.22% | 1.02% – 1.45% |

## Permission Scopes (scope row counts — not file coverage)

> For file-level permission coverage, see Table 4 in the §8.1 section above.

### GitHub Actions workflows

**Scopes found:** 16,757 (99.41%)

Top scope keys:

- `contents`
- `pull-requests`
- `id-token`
- `issues`
- `actions`
- `pages`
- `packages`
- `permissions`
- `checks`
- `statuses`

### Copilot instructions

**Scopes found:** 2 (0.01%)

Top scope keys:

- `owner`

### AI agent ad-hoc rules

**Scopes found:** 98 (0.58%)

Top scope keys:

- `always`
- `await`
- `modify`
- `Int`
- `contents`
- `Books`
- `-`
- `throw`
- `string`
- `select`

## Failed Repositories

| Repository | Error |
| --- | --- |
| `freeCodeCamp/freeCodeCamp` | [
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      18894,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      18894,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      20309,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      20309,
      "url"
    ],
    "message": "Required"
  }
] |
| `rustdesk/rustdesk` | [
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      644,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      644,
      "url"
    ],
    "message": "Required"
  }
] |
| `2dust/v2rayN` | [
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      43,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      43,
      "url"
    ],
    "message": "Required"
  }
] |
| `rust-lang/rust` | [
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      3482,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      3482,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      6614,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      6614,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      6618,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      6618,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      6619,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      6619,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      6641,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      6641,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      6644,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      6644,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      6647,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      6647,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      7462,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      7462,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      7657,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      7657,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      7692,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      7692,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      12662,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      12662,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      18003,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      18003,
      "url"
    ],
    "message": "Required"
  }
] |
| `denoland/deno` | [
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2529,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2529,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2797,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2797,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      17786,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      17786,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      17829,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      17829,
      "url"
    ],
    "message": "Required"
  }
] |
| `immich-app/immich` | [
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      551,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      551,
      "url"
    ],
    "message": "Required"
  }
] |
| `rasbt/LLMs-from-scratch` | [
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      418,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      418,
      "url"
    ],
    "message": "Required"
  }
] |
| `pytorch/pytorch` | [
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      733,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      733,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      17080,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      17080,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      17081,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      17081,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      17082,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      17082,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      17083,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      17083,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      17085,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      17085,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      17086,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      17086,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      17087,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      17087,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      17088,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      17088,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      17089,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      17089,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      17097,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      17097,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      17098,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      17098,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      17099,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      17099,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      17100,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      17100,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      17102,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      17102,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      17103,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      17103,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      17104,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      17104,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      17105,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      17105,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      17107,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      17107,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      17111,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      17111,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      17112,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      17112,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      17113,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      17113,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      17114,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      17114,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      17115,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      17115,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      17117,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      17117,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      17120,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      17120,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      17135,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      17135,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      17136,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      17136,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      17137,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      17137,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      17138,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      17138,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      17139,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      17139,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      17140,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      17140,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      17141,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      17141,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      17142,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      17142,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      17143,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      17143,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      17144,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      17144,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      17146,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      17146,
      "url"
    ],
    "message": "Required"
  }
] |
| `nvm-sh/nvm` | [
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      340,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      340,
      "url"
    ],
    "message": "Required"
  }
] |
| `localsend/localsend` | [
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      1145,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      1145,
      "url"
    ],
    "message": "Required"
  }
] |
| `coder/code-server` | [
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      132,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      132,
      "url"
    ],
    "message": "Required"
  }
] |
| `netdata/netdata` | [
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      1003,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      1003,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      1258,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      1258,
      "url"
    ],
    "message": "Required"
  }
] |
| `tesseract-ocr/tesseract` | [
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      684,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      684,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      756,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      756,
      "url"
    ],
    "message": "Required"
  }
] |
| `ruvnet/RuView` | [
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2384,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2384,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2385,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2385,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      3125,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      3125,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      3166,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      3166,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      3167,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      3167,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      3168,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      3168,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      3169,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      3169,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      3170,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      3170,
      "url"
    ],
    "message": "Required"
  }
] |
| `apache/superset` | [
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      43,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      43,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      47,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      47,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      48,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      48,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      49,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      49,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      50,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      50,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      51,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      51,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      52,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      52,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      53,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      53,
      "url"
    ],
    "message": "Required"
  }
] |
| `obsproject/obs-studio` | [
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      328,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      328,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      3686,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      3686,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      4644,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      4644,
      "url"
    ],
    "message": "Required"
  }
] |
| `webpack/webpack` | [
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      12943,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      12943,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      14048,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      14048,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      15370,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      15370,
      "url"
    ],
    "message": "Required"
  }
] |
| `gorhill/uBlock` | [
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      448,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      448,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      502,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      502,
      "url"
    ],
    "message": "Required"
  }
] |
| `cline/cline` | [
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      3282,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      3282,
      "url"
    ],
    "message": "Required"
  }
] |
| `jgraph/drawio-desktop` | [
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      58,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      58,
      "url"
    ],
    "message": "Required"
  }
] |
| `Mintplex-Labs/anything-llm` | [
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      40,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      40,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      221,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      221,
      "url"
    ],
    "message": "Required"
  }
] |
| `commaai/openpilot` | [
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      168,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      168,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      170,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      170,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      177,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      177,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      180,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      180,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      1038,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      1038,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      1040,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      1040,
      "url"
    ],
    "message": "Required"
  }
] |
| `git/git` | [
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2139,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2139,
      "url"
    ],
    "message": "Required"
  }
] |
| `topjohnwu/Magisk` | [
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      899,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      899,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      900,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      900,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      901,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      901,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      902,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      902,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      903,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      903,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      909,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      909,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      910,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      910,
      "url"
    ],
    "message": "Required"
  }
] |
| `sharkdp/bat` | [
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      61,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      61,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      63,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      63,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      64,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      64,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      65,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      65,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      67,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      67,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      71,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      71,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      72,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      72,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      73,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      73,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      74,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      74,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      82,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      82,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      83,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      83,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      86,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      86,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      87,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      87,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      89,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      89,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      91,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      91,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      92,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      92,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      94,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      94,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      95,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      95,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      96,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      96,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      97,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      97,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      98,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      98,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      99,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      99,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      101,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      101,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      102,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      102,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      103,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      103,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      104,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      104,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      105,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      105,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      108,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      108,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      109,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      109,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      111,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      111,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      113,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      113,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      114,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      114,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      115,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      115,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      116,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      116,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      117,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      117,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      118,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      118,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      119,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      119,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      120,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      120,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      124,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      124,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      126,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      126,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      127,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      127,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      129,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      129,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      131,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      131,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      134,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      134,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      136,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      136,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      138,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      138,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      139,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      139,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      140,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      140,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      141,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      141,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      143,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      143,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      148,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      148,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      150,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      150,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      151,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      151,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      153,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      153,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      155,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      155,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      156,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      156,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      157,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      157,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      159,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      159,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      160,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      160,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      161,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      161,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      162,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      162,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      164,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      164,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      165,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      165,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      166,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      166,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      167,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      167,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      168,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      168,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      171,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      171,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      174,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      174,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      175,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      175,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      176,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      176,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      178,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      178,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      179,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      179,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      181,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      181,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      182,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      182,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      185,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      185,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      186,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      186,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      193,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      193,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      194,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      194,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      195,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      195,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      200,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      200,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      201,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      201,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      202,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      202,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      203,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      203,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      204,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      204,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      205,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      205,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      206,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      206,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      210,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      210,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      211,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      211,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      212,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      212,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      213,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      213,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      214,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      214,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      215,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      215,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      216,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      216,
      "url"
    ],
    "message": "Required"
  }
] |
| `mem0ai/mem0` | [
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      469,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      469,
      "url"
    ],
    "message": "Required"
  }
] |
| `2dust/v2rayNG` | [
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      10,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      10,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      463,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      463,
      "url"
    ],
    "message": "Required"
  }
] |
| `WerWolv/ImHex` | [
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      130,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      130,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      131,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      131,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      132,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      132,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      133,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      133,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      315,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      315,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      432,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      432,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      433,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      433,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      434,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      434,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      565,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      565,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      566,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      566,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      582,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      582,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      652,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      652,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      656,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      656,
      "url"
    ],
    "message": "Required"
  }
] |
| `TryGhost/Ghost` | [
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      4560,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      4560,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      4561,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      4561,
      "url"
    ],
    "message": "Required"
  }
] |
| `sickcodes/Docker-OSX` | [
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      49,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      49,
      "url"
    ],
    "message": "Required"
  }
] |
| `ethereum/go-ethereum` | [
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2373,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2373,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2549,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2549,
      "url"
    ],
    "message": "Required"
  }
] |
| `serhii-londar/open-source-mac-os-apps` | [
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      35,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      35,
      "url"
    ],
    "message": "Required"
  }
] |
| `expo/expo` | [
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      23288,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      23288,
      "url"
    ],
    "message": "Required"
  }
] |
| `x64dbg/x64dbg` | [
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      122,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      122,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      1081,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      1081,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2113,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2113,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2114,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2114,
      "url"
    ],
    "message": "Required"
  }
] |
| `square/okhttp` | [
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      451,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      451,
      "url"
    ],
    "message": "Required"
  }
] |
| `ClickHouse/ClickHouse` | [
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      1848,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      1848,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      1850,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      1850,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      1853,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      1853,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      1854,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      1854,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      1855,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      1855,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      1858,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      1858,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      1861,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      1861,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      1864,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      1864,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      1869,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      1869,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      1900,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      1900,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      1920,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      1920,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      1923,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      1923,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      1924,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      1924,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      1925,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      1925,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      1926,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      1926,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      1927,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      1927,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      1928,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      1928,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      1929,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      1929,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      1930,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      1930,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      1931,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      1931,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      1932,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      1932,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      1933,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      1933,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      1934,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      1934,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      1943,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      1943,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      1944,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      1944,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      1947,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      1947,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      1960,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      1960,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      1964,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      1964,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      1967,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      1967,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      1970,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      1970,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      1985,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      1985,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      1988,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      1988,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      1991,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      1991,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      1994,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      1994,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2006,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2006,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2009,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2009,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2032,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2032,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2036,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2036,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2039,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2039,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2042,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2042,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2048,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2048,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2061,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2061,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2064,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2064,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2068,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2068,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2072,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2072,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2075,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2075,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2078,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2078,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2081,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2081,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2084,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2084,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2087,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2087,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2088,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2088,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2091,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2091,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2094,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2094,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2110,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2110,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2114,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2114,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2117,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2117,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2122,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2122,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2125,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2125,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2128,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2128,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2131,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2131,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2132,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2132,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2135,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2135,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2138,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2138,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2201,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2201,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2204,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2204,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2213,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2213,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2216,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2216,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2222,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2222,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2225,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2225,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2228,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2228,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2235,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2235,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2245,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2245,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2250,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2250,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2256,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2256,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2276,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2276,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2279,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2279,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2282,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2282,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2285,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2285,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2293,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2293,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2296,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2296,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2323,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2323,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2327,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2327,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2332,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2332,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2335,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2335,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2344,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2344,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2414,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2414,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2419,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2419,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2420,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2420,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2423,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2423,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2426,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2426,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2429,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2429,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2432,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2432,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2435,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2435,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2438,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2438,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2451,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2451,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2454,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2454,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2457,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2457,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2458,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2458,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2465,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2465,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2528,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2528,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2716,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2716,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2724,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2724,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2727,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2727,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2746,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2746,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2749,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2749,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2752,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2752,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2755,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2755,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2759,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2759,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2760,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2760,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2765,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2765,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2768,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2768,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2771,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2771,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2774,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2774,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2777,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2777,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2780,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2780,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2781,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2781,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2784,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2784,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2787,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2787,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2788,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2788,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2794,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2794,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2798,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2798,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2801,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2801,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2817,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2817,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2820,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2820,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2821,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2821,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2824,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2824,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2827,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2827,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2830,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2830,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2833,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2833,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2836,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2836,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2839,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2839,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2842,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2842,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2845,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2845,
      "url"
    ],
    "message": "Required"
  }
] |
| `mudler/LocalAI` | [
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      1013,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      1013,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2554,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2554,
      "url"
    ],
    "message": "Required"
  }
] |
| `grpc/grpc` | [
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      11462,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      11462,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      11474,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      11474,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      11475,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      11475,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      11476,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      11476,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      11480,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      11480,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      11494,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      11494,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      11497,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      11497,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      11499,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      11499,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      11500,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      11500,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      11508,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      11508,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      11509,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      11509,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      11510,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      11510,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      11511,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      11511,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      11513,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      11513,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      11545,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      11545,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      12020,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      12020,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      12025,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      12025,
      "url"
    ],
    "message": "Required"
  }
] |
| `meteor/meteor` | [
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      398,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      398,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2003,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2003,
      "url"
    ],
    "message": "Required"
  }
] |
| `chen08209/FlClash` | [
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      220,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      220,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      572,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      572,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      743,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      743,
      "url"
    ],
    "message": "Required"
  }
] |
| `666ghj/BettaFish` | [
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      80,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      80,
      "url"
    ],
    "message": "Required"
  }
] |
| `hpcaitech/ColossalAI` | [
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      1979,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      1979,
      "url"
    ],
    "message": "Required"
  }
] |
| `pingcap/tidb` | [
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      4282,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      4282,
      "url"
    ],
    "message": "Required"
  }
] |
| `microsoft/BitNet` | [
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      3,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      3,
      "url"
    ],
    "message": "Required"
  }
] |
| `mindsdb/minds` | [
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      30,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      30,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      31,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      31,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      32,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      32,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      48,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      48,
      "url"
    ],
    "message": "Required"
  }
] |
| `google/leveldb` | [
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      124,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      124,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      125,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      125,
      "url"
    ],
    "message": "Required"
  }
] |
| `preactjs/preact` | [
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      26,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      26,
      "url"
    ],
    "message": "Required"
  }
] |
| `novuhq/novu` | [
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      269,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      269,
      "url"
    ],
    "message": "Required"
  }
] |
| `LizardByte/Sunshine` | [
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      183,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      183,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      597,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      597,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      598,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      598,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      599,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      599,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      600,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      600,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      601,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      601,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      602,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      602,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      603,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      603,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      604,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      604,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      605,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      605,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      606,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      606,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      607,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      607,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      608,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      608,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      609,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      609,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      610,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      610,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      614,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      614,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      615,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      615,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      616,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      616,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      617,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      617,
      "url"
    ],
    "message": "Required"
  }
] |
| `rapid7/metasploit-framework` | [
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      4909,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      4909,
      "url"
    ],
    "message": "Required"
  }
] |
| `impress/impress.js` | [
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      66,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      66,
      "url"
    ],
    "message": "Required"
  }
] |
| `dotnet/aspnetcore` | [
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      20132,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      20132,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      20133,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      20133,
      "url"
    ],
    "message": "Required"
  }
] |
| `ToolJet/ToolJet` | [
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      16682,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      16682,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      21748,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      21748,
      "url"
    ],
    "message": "Required"
  }
] |
| `aseprite/aseprite` | [
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      252,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      252,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      1665,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      1665,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      1700,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      1700,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      1701,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      1701,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      1746,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      1746,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      1882,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      1882,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2011,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2011,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2013,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2013,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2014,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2014,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2015,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2015,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2016,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2016,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2017,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2017,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2018,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2018,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2019,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2019,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2020,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2020,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2021,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2021,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2022,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2022,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2023,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2023,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2024,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2024,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2025,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2025,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2026,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2026,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2027,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2027,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2031,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2031,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2032,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2032,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2033,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2033,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2034,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2034,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2035,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2035,
      "url"
    ],
    "message": "Required"
  }
] |
| `shadowsocks/shadowsocks-android` | [
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      145,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      145,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      147,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      147,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      148,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      148,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      149,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      149,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      213,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      213,
      "url"
    ],
    "message": "Required"
  }
] |
| `hyprwm/Hyprland` | [
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      1050,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      1050,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      1051,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      1051,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      1052,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      1052,
      "url"
    ],
    "message": "Required"
  }
] |
| `nextcloud/server` | [
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      105,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      105,
      "url"
    ],
    "message": "Required"
  }
] |
| `SagerNet/sing-box` | [
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      89,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      89,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      90,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      90,
      "url"
    ],
    "message": "Required"
  }
] |
| `PDFMathTranslate/PDFMathTranslate` | [
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      56,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      56,
      "url"
    ],
    "message": "Required"
  }
] |
| `geekcomputers/Python` | [
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      28,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      28,
      "url"
    ],
    "message": "Required"
  }
] |
| `jqlang/jq` | [
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      452,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      452,
      "url"
    ],
    "message": "Required"
  }
] |
| `TabbyML/tabby` | [
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      807,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      807,
      "url"
    ],
    "message": "Required"
  }
] |
| `valinet/ExplorerPatcher` | [
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      11,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      11,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      81,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      81,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      287,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      287,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      310,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      310,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      311,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      311,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      312,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      312,
      "url"
    ],
    "message": "Required"
  }
] |
| `tinyhumansai/openhuman` | [
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      488,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      488,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      489,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      489,
      "url"
    ],
    "message": "Required"
  }
] |
| `facebookresearch/fairseq` | [
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      1532,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      1532,
      "url"
    ],
    "message": "Required"
  }
] |
| `numpy/numpy` | [
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      359,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      359,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      1122,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      1122,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      1197,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      1197,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      1372,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      1372,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      1431,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      1431,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      1865,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      1865,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2508,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2508,
      "url"
    ],
    "message": "Required"
  }
] |
| `telegramdesktop/tdesktop` | [
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      5831,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      5831,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      5832,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      5832,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      5833,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      5833,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      5834,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      5834,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      5835,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      5835,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      5836,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      5836,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      5837,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      5837,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      5838,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      5838,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      5839,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      5839,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      5840,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      5840,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      5841,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      5841,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      5842,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      5842,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      5843,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      5843,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      5844,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      5844,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      5845,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      5845,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      5846,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      5846,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      5847,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      5847,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      5848,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      5848,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      5849,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      5849,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      5850,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      5850,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      5912,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      5912,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      5917,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      5917,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      5918,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      5918,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      5919,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      5919,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      5920,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      5920,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      5921,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      5921,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      5922,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      5922,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      5923,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      5923,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      5924,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      5924,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      5925,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      5925,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      5926,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      5926,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      5927,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      5927,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      5928,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      5928,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      5966,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      5966,
      "url"
    ],
    "message": "Required"
  }
] |
| `cockroachdb/cockroach` | [
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      984,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      984,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      986,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      986,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      988,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      988,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      990,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      990,
      "url"
    ],
    "message": "Required"
  }
] |
| `linera-io/linera-protocol` | [
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      700,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      700,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      701,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      701,
      "url"
    ],
    "message": "Required"
  }
] |
| `kubernetes/minikube` | [
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      763,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      763,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      776,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      776,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2655,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2655,
      "url"
    ],
    "message": "Required"
  }
] |
| `ValveSoftware/Proton` | [
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      10,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      10,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      16,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      16,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      18,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      18,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      19,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      19,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      22,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      22,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      52,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      52,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      53,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      53,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      54,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      54,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      57,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      57,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      125,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      125,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      126,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      126,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      127,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      127,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      128,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      128,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      129,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      129,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      135,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      135,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      136,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      136,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      3332,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      3332,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      3333,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      3333,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      3334,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      3334,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      3349,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      3349,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      3350,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      3350,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      3351,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      3351,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      3695,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      3695,
      "url"
    ],
    "message": "Required"
  }
] |
| `FreeCAD/FreeCAD` | [
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      504,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      504,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      505,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      505,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      3789,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      3789,
      "url"
    ],
    "message": "Required"
  }
] |
| `shadps4-emu/shadPS4` | [
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      74,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      74,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      76,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      76,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      77,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      77,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      80,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      80,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      84,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      84,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      85,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      85,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      86,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      86,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      87,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      87,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      88,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      88,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      89,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      89,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      90,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      90,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      91,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      91,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      92,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      92,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      93,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      93,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      100,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      100,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      101,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      101,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      102,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      102,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      103,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      103,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      104,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      104,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      105,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      105,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      106,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      106,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      107,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      107,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      108,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      108,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      109,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      109,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      110,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      110,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      111,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      111,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      112,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      112,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      113,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      113,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      116,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      116,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      117,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      117,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      118,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      118,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      119,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      119,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      122,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      122,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      123,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      123,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      124,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      124,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      125,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      125,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      126,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      126,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      127,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      127,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      128,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      128,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      129,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      129,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      130,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      130,
      "url"
    ],
    "message": "Required"
  }
] |
| `Lightning-AI/pytorch-lightning` | [
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      64,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      64,
      "url"
    ],
    "message": "Required"
  }
] |
| `hiddify/hiddify-app` | [
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      250,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      250,
      "url"
    ],
    "message": "Required"
  }
] |
| `AvaloniaUI/Avalonia` | [
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      163,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      163,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      164,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      164,
      "url"
    ],
    "message": "Required"
  }
] |
| `dragonflydb/dragonfly` | [
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      420,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      420,
      "url"
    ],
    "message": "Required"
  }
] |
| `yuliskov/SmartTube` | [
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      16,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      16,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      19,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      19,
      "url"
    ],
    "message": "Required"
  }
] |
| `barry-ran/QtScrcpy` | [
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      13,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      13,
      "url"
    ],
    "message": "Required"
  }
] |
| `openssl/openssl` | [
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      273,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      273,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      2994,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      2994,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      3025,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      3025,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      3390,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      3390,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      3400,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      3400,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      3405,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      3405,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      3917,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      3917,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      3918,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      3918,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      6321,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      6321,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      6322,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      6322,
      "url"
    ],
    "message": "Required"
  },
  {
    "received": "commit",
    "code": "invalid_enum_value",
    "options": [
      "blob",
      "tree"
    ],
    "path": [
      "tree",
      6421,
      "type"
    ],
    "message": "Invalid enum value. Expected 'blob' \| 'tree', received 'commit'"
  },
  {
    "code": "invalid_type",
    "expected": "string",
    "received": "undefined",
    "path": [
      "tree",
      6421,
      "url"
    ],
    "message": "Required"
  }
] |

---

_Full machine-readable data: `report.json`. Per-record tables: `npx tsx src/cli.ts export`_