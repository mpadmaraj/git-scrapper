# Whitepaper §7 Mapping (from `report.md` / `paperStudy`)

This document maps canonical scan metrics to proposed **§7 Preliminary Empirical Findings** subsections in `relaibuild-arxiv.md`. Use **Tables 0–4** only — never supplementary sections or the combined config aggregate.

## §7.1 Corpus & methods

| Prose claim | Report source |
|---|---|
| N repos, M orgs, sample adequacy | Table 0 header + `sampleAdequacy` / `sampleWarning` |
| 3,881 agent configs vs 16,405 CI/CD workflows | Table 0 file category rows |
| Selection bias (agent-config discovery) | Methodology caveats → selection bias |
| Re-render vs fresh crawl | Methodology caveats → data collection |
| File-level primary lens | Table 1 granularity footnote |

## §7.2 Config immaturity (unmanaged agent config)

| Prose claim | Report source |
|---|---|
| Median 1 commit per agent config file | Table 1 `[file-level] Median commit count` |
| 65% exactly 1 commit | Table 1 `[file-level] exactly 1 commit` + Table 2 AI agent aggregate |
| 79.8% ≤2 commits | Table 1 `[file-level] ≤2 commits` |
| GHA contrast (28.6% ≤2 commits) | Table 1 CI/CD ≤2 commits row + Table 2 CI/CD row |
| Maintenance posture (dormant/light/active) | Maintenance posture by file category (AI agent vs CI/CD) |

## §7.2.1 Age-normalized version-control rate

| Prose claim | Report source |
|---|---|
| Median commits/month (AI configs vs Actions) | Table 1 file-age normalized rows + Table 2b |
| Cohort-matched rates (≥2024-01-01) | Table 2c + prevalenceTable cohort rows |
| Artifact-age confound (% files &lt;6 mo) | `ageConfoundSummary.byCategory` |
| Median file age in months by category | Table 2b `Median file age` rows |

## §7.3 Copy-paste propagation

| Prose claim | Report source |
|---|---|
| 22% exact duplicate file instances | Table 1 exact duplicate file instances row |
| 1,038 exact content groups | Clone analysis totals |
| 81% cross-org clone pairs | Table 1 cross-org share row + clone totals |
| 695 cross-org exact clusters | Table 1 duplicate clusters row |
| Repo-level clone prevalence (2.5% / 13.7% / 20.2%) | Table 1 `[repo-level, supplementary]` agent clone rows |
| By vendor (Cursor, Claude, Copilot) | Table 3 clone analysis by file type |

## §7.4 Permission vacuum

| Prose claim | Report source |
|---|---|
| ~0% agent file scope coverage | Table 4 AI agent aggregate + Table 1 agent scopes row |
| 28% GHA file scope coverage | Table 4 CI/CD row + Table 1 GHA scopes row |
| Parser false positives excluded | Table 4 false positives column |

## §7.5 Credential exposure

| Prose claim | Report source |
|---|---|
| ~2.2% repos (~1 in 45) | Table 1 credential row |
| By secret type breakdown | Supplementary credential section (cite as secondary) |
| Lower-bound / regex caveat | Methodology caveats → credential scanner |

## §7.6 Contrast with CI/CD discipline

One supporting paragraph — same repos already practice CI/CD maintenance (Table 2 side-by-side: agent median 1 vs GHA median 6). Do not expand into a full subsection.

## Do not cite

- Combined "all configuration files" aggregate (removed from report)
- Supplementary `File Maintenance (all scanned files)`
- Supplementary `Clone Detection (all files)`
- Supplementary `Permission Scopes` row percentages
