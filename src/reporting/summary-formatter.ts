import type { ReportJson } from '../types';

export type SummaryReportFormat =
  | 'json'
  | 'pretty-json'
  | 'markdown'
  | 'html'
  | 'csv-summary';

function formatDuration(ms: number): string {
  if (ms < 60_000) {
    return `${Math.round(ms / 1000)}s`;
  }
  const minutes = Math.floor(ms / 60_000);
  const seconds = Math.round((ms % 60_000) / 1000);
  return seconds > 0 ? `${minutes}m ${seconds}s` : `${minutes}m`;
}

function formatPctLine(label: string, bucket: {
  count: number;
  pct: number;
  ci95Lower: number;
  ci95Upper: number;
}): string {
  return `| ${label} | ${bucket.count.toLocaleString()} | ${bucket.pct}% | ${bucket.ci95Lower}% – ${bucket.ci95Upper}% |`;
}

function statTableHeader(): string {
  return '| Category | Count | % | 95% CI |\n| --- | ---: | ---: | --- |';
}

export function resolveReportOutputPath(
  outputPath: string,
  format: SummaryReportFormat,
): string {
  if (format === 'json' || format === 'pretty-json') {
    return outputPath;
  }
  const base = outputPath.replace(/\.(json|md|html|csv)$/i, '');
  switch (format) {
    case 'markdown':
      return `${base}.md`;
    case 'html':
      return `${base}.html`;
    case 'csv-summary':
      return `${base}-summary.csv`;
    default:
      return outputPath;
  }
}

function formatCiRange(lower: number, upper: number): string {
  return `${lower}% – ${upper}%`;
}

function formatVersionControlDepthTable(
  stats: ReportJson['paperStudy']['versionControlDepthByCategory'][number],
): string[] {
  return [
    `#### ${stats.label}`,
    '',
    '| Statistic | Value | 95% CI |',
    '| --- | ---: | --- |',
    `| Config files analysed | ${stats.configFilesAnalyzed.toLocaleString()} | — |`,
    `| Mean commits per file | ${stats.commitCountMean} | — |`,
    `| Median (IQR) | ${stats.commitCountMedian} (${stats.commitCountQ1} – ${stats.commitCountQ3}) | — |`,
    `| Range | ${stats.commitCountMin} – ${stats.commitCountMax} | — |`,
    `| Files with exactly 1 commit | ${stats.exactly1Commit.pct}% (${stats.exactly1Commit.count}/${stats.configFilesAnalyzed}) | ${formatCiRange(stats.exactly1Commit.ci95Lower, stats.exactly1Commit.ci95Upper)} |`,
    `| Files with ≤1 commit ("unmanaged") | ${stats.pctConfigFilesAtMost1Commit}% | — |`,
    `| Files with ≤2 commits | ${stats.atMost2Commits.pct}% (${stats.atMost2Commits.count}/${stats.configFilesAnalyzed}) | ${formatCiRange(stats.atMost2Commits.ci95Lower, stats.atMost2Commits.ci95Upper)} |`,
    `| Files with ≤5 commits | ${stats.pctConfigFilesAtMost5Commits}% | — |`,
    '',
  ];
}

function formatVersionControlRateTable(
  stats: ReportJson['paperStudy']['versionControlRateByCategory'][number],
): string[] {
  return [
    `#### ${stats.label}`,
    '',
    '| Statistic | Value | Notes |',
    '| --- | ---: | --- |',
    `| Config files analysed | ${stats.configFilesAnalyzed.toLocaleString()} | — |`,
    `| Median file age (months, IQR) | ${stats.fileAgeMonthsMedian} (${stats.fileAgeMonthsQ1} – ${stats.fileAgeMonthsQ3}) | since first commit |`,
    `| Median commits/month (IQR) | ${stats.commitsPerMonthMedian} (${stats.commitsPerMonthQ1} – ${stats.commitsPerMonthQ3}) | file-age normalized |`,
    `| Mean commits/month | ${stats.commitsPerMonthMean} | — |`,
    `| Files with age &lt; 6 months | ${stats.pctFilesWithAgeUnder6Months}% | artifact-age confound indicator |`,
    `| Files with age &lt; 12 months | ${stats.pctFilesWithAgeUnder12Months}% | — |`,
    '',
  ];
}

function formatMaintenanceStatsTable(
  stats: ReportJson['paperStudy']['maintenanceStatsByCategory'][number],
): string[] {
  return [
    `#### ${stats.label}`,
    '',
    '| Category | Count | % | 95% CI |',
    '| --- | ---: | ---: | --- |',
    formatPctLine('Dormant', stats.DORMANT),
    formatPctLine('Lightly maintained', stats.LIGHTLY_MAINTAINED),
    formatPctLine('Actively maintained', stats.ACTIVELY_MAINTAINED),
    '',
  ];
}

function formatPaperStudyMarkdown(report: ReportJson): string[] {
  const p = report.paperStudy;
  const c = p.cloneAnalysis;
  const snap = p.corpusSnapshot;

  const lines: string[] = [
    '## §8.1 Prevalence Study (Paper-Ready Summary)',
    '',
    `> **Sample adequacy:** ${p.sampleAdequacy} — ${p.sampleWarning}`,
    '',
    `**Target:** N = ${p.targetSampleSize.toLocaleString()} repositories | **Actual:** N = ${report.runSummary.totalRepositoriesAnalyzed.toLocaleString()} | **Organizations:** ${p.uniqueOrganizations.toLocaleString()} distinct organizations | **Failed repos:** ${report.runSummary.failedRepositories.toLocaleString()}`,
    '',
    '### Table 0. Corpus snapshot',
    '',
    '_Do not use the combined config-file row for agent-governance claims — CI/CD workflows dominate file count and dilute agent-config signal._',
    '',
    '| Dimension | Value |',
    '| --- | ---: |',
    `| Total files scanned | ${snap.totalFilesScanned.toLocaleString()} |`,
    `| Total config files | ${snap.totalConfigFiles.toLocaleString()} |`,
    `| Repos with ≥1 AI agent config | ${snap.reposWithAgentConfig.pct}% (${snap.reposWithAgentConfig.count}/${report.runSummary.totalRepositoriesAnalyzed}) |`,
    `| Repos with ≥1 CI/CD workflow | ${snap.reposWithCiCdWorkflow.pct}% (${snap.reposWithCiCdWorkflow.count}/${report.runSummary.totalRepositoriesAnalyzed}) |`,
    '',
    '| File category | Files |',
    '| --- | ---: |',
  ];

  for (const row of snap.fileCountsByCategory) {
    lines.push(`| ${row.label} | ${row.fileCount.toLocaleString()} |`);
  }

  lines.push(
    '',
    `_${snap.adoptionNote}_`,
    '',
    '### Methodology caveats',
    '',
    `- **Selection bias:** ${p.methodologyCaveats.selectionBias}`,
    `- **Sample size:** ${p.methodologyCaveats.sampleSizeNote}`,
    `- **Permission parser:** ${p.methodologyCaveats.permissionParserLimit}`,
    `- **Credential scanner:** ${p.methodologyCaveats.credentialScannerLimit}`,
    `- **Clone pair filter:** ${p.methodologyCaveats.clonePairFilterNote}`,
    `- **Data collection:** ${p.methodologyCaveats.dataCollectionNote}`,
    '',
    '### Table 1. Prevalence study results',
    '',
    '_Granularity: **[file-level]** rows are primary for version-control depth claims; **[repo-level, secondary/supplementary]** rows are supporting only (most repos have only one agent config file)._',
    '',
    '| Measurement | Finding | 95% CI / notes |',
    '| --- | --- | --- |',
  );

  for (const row of p.prevalenceTable) {
    lines.push(
      `| ${row.measurement} | ${row.finding} | ${row.ci95} |`,
    );
  }

  lines.push(
    '',
    '### Table 2. Version control depth by file category',
    '',
    'Tracked paths: `.github/workflows/*.yml`, `.github/copilot-instructions.md`, `.cursor/rules/**`, `.cursorrules`, `.claude/**`, `CLAUDE.md`',
    '',
  );

  for (const categoryStats of p.versionControlDepthByCategory) {
    lines.push(...formatVersionControlDepthTable(categoryStats));
  }

  lines.push(
    '',
    '### Table 2b. Age-normalized version-control rate by file category',
    '',
    '_Commits per month = lifetime commit count ÷ max(file age in months, 1), where file age is measured from first commit to report generation. Bounds the artifact-age confound in raw commit-depth comparisons (Table 2)._',
    '',
  );

  for (const rateStats of p.versionControlRateByCategory) {
    lines.push(...formatVersionControlRateTable(rateStats));
  }

  lines.push(
    '',
    `### Table 2c. Cohort-matched version-control rate (files first committed ≥ ${p.cohortMatchedVersionControl.cohortCutoffIso})`,
    '',
    '_Subset aligned with discovery filter `pushed:>2024-01-01`; compares files of similar minimum vintage._',
    '',
  );

  for (const rateStats of p.cohortMatchedVersionControl.versionControlRateByCategory) {
    lines.push(...formatVersionControlRateTable(rateStats));
  }

  lines.push(
    '',
    '### Artifact-age confound summary',
    '',
    '| File type | Files | Median file age (mo) | &lt;6 mo | &lt;12 mo |',
    '| --- | ---: | ---: | ---: | ---: |',
  );

  for (const row of p.ageConfoundSummary.byCategory) {
    lines.push(
      `| ${row.label} | ${row.filesAnalyzed.toLocaleString()} | ${row.medianFileAgeMonths} | ${row.pctFilesAgeUnder6Months}% | ${row.pctFilesAgeUnder12Months}% |`,
    );
  }

  lines.push(
    '',
    '### Maintenance posture by file category (18-month dormancy rule)',
    '',
    '_Uses ingested maintenance category (dormant / lightly / actively maintained). Primary comparison: AI agent configs vs CI/CD workflows._',
    '',
  );

  for (const maint of p.maintenanceStatsByCategory) {
    lines.push(...formatMaintenanceStatsTable(maint));
  }

  lines.push(
    '### Table 3. Clone analysis by file type (config files only)',
    '',
    '| File type | Exact pairs | Near pairs | Template pairs | Cross-org pairs | Exact clusters (≥2 orgs) | Near/template clusters (≥2 orgs) |',
    '| --- | ---: | ---: | ---: | ---: | ---: | ---: |',
  );

  for (const row of p.cloneAnalysisByFileType) {
    lines.push(
      `| ${row.label} | ${row.exactDuplicatePairs} | ${row.nearDuplicateFilePairs} | ${row.templateDuplicateFilePairs} | ${row.clonePairsCrossOrg} | ${row.exactClustersSpanningMultipleOrgs} | ${row.nearClustersSpanningMultipleOrgs} |`,
    );
  }

  lines.push(
    '',
    '### Table 4. Permission scope file coverage by category',
    '',
    '| File type | Files scanned | Files with declared scopes | Coverage % | Parser false positives excluded |',
    '| --- | ---: | ---: | ---: | ---: |',
  );

  for (const row of p.permissionScopeFileCoverage) {
    lines.push(
      `| ${row.label} | ${row.filesScanned.toLocaleString()} | ${row.filesWithDeclaredScopes.toLocaleString()} | ${row.filesWithDeclaredScopesPct}% | ${row.parserFalsePositivesExcluded.toLocaleString()} |`,
    );
  }

  lines.push(
    '',
    '### Clone analysis totals (config files + cross-organization)',
    '',
    '| Metric | Value |',
    '| --- | ---: |',
    `| Exact duplicate content groups (≥2 repos) | ${c.exactDuplicateContentGroups} |`,
    `| Exact duplicate file instances | ${c.exactDuplicateFileInstances} |`,
    `| Exact / near / template file pairs | ${c.exactDuplicatePairs} / ${c.nearDuplicateFilePairs} / ${c.templateDuplicateFilePairs} |`,
    `| Clone pairs within same org | ${c.clonePairsWithinOrg} |`,
    `| Clone pairs across different orgs | ${c.clonePairsCrossOrg} (${c.crossOrgClonePairRate.pct}%) |`,
    `| Near/template clusters spanning ≥2 orgs | ${c.nearClustersSpanningMultipleOrgs} |`,
    `| Exact clusters spanning ≥2 orgs | ${c.exactClustersSpanningMultipleOrgs} |`,
    `| Jaccard threshold (near clones) | ${c.jaccardThreshold} |`,
    '',
    `_Full organization list (${p.uniqueOrganizations} orgs): see \`organizations.txt\` in the artifact repository._`,
    '',
    '### Maintenance category definitions',
    '',
    `- **Dormant:** ${p.maintenanceCriteria.DORMANT}`,
    `- **Lightly maintained:** ${p.maintenanceCriteria.LIGHTLY_MAINTAINED}`,
    `- **Actively maintained:** ${p.maintenanceCriteria.ACTIVELY_MAINTAINED}`,
    `- **Unmanaged config (§8.1):** ${p.maintenanceCriteria.UNMANAGED_CONFIG}`,
    '',
    '---',
    '',
    '## Supplementary Detail (not for paper claims)',
    '',
    '_The sections below use mixed denominators (all scanned files, all repos, scope row counts). For the whitepaper, use Tables 0–4 above only._',
    '',
  );

  return lines;
}

export function formatReportMarkdown(report: ReportJson): string {
  const { runSummary, maintenanceStats, cloneStats, credentialExposure, permissionScopes } =
    report;
  const generated = new Date(report.generatedAt).toLocaleString();

  const lines: string[] = [
    '# Git Repository Analysis Report',
    '',
    `**Generated:** ${generated}`,
    '',
    ...formatPaperStudyMarkdown(report),
    '## Run Summary',
    '',
    '| Metric | Value |',
    '| --- | ---: |',
    `| Repositories analyzed | ${runSummary.totalRepositoriesAnalyzed.toLocaleString()} |`,
    `| Files analyzed | ${runSummary.totalFilesAnalyzed.toLocaleString()} |`,
    `| Failed repositories | ${runSummary.failedRepositories.toLocaleString()} |`,
    `| GitHub API calls | ${runSummary.githubApiCallsTotal.toLocaleString()} |`,
    `| Duration | ${formatDuration(runSummary.durationMs)} |`,
    '',
    '## File Maintenance (all scanned files — not config-specific)',
    '',
    '> For agent-config maintenance posture, see **Maintenance posture by file category** in the §8.1 section above.',
    '',
    statTableHeader(),
    formatPctLine('Dormant', maintenanceStats.DORMANT),
    formatPctLine('Lightly maintained', maintenanceStats.LIGHTLY_MAINTAINED),
    formatPctLine('Actively maintained', maintenanceStats.ACTIVELY_MAINTAINED),
    '',
    '## Clone Detection (all files — repos with ≥1 clone pair; not config-scoped)',
    '',
    '> For config-scoped clone analysis, see Tables 1 and 3 in the §8.1 section above.',
    '',
    statTableHeader(),
    formatPctLine('Exact clones (SHA-256)', cloneStats.EXACT),
    formatPctLine('Near clones (Jaccard)', cloneStats.NEAR),
    formatPctLine('Template clones (MinHash)', cloneStats.TEMPLATE),
    '',
    '## Credential Exposure',
    '',
    '> Metadata only — secret values are never stored.',
    '',
    '| Metric | Value |',
    '| --- | ---: |',
    `| Repos with findings | ${credentialExposure.reposWithFindings.toLocaleString()} |`,
    `| Files with findings | ${credentialExposure.filesWithFindings.toLocaleString()} |`,
    `| Exposure rate (95% CI) | ${credentialExposure.exposureRateCi95.lower}% – ${credentialExposure.exposureRateCi95.upper}% |`,
    '',
    '### By secret type (repos)',
    '',
    statTableHeader(),
    formatPctLine('API key', credentialExposure.bySecretType.API_KEY),
    formatPctLine('Password', credentialExposure.bySecretType.PASSWORD),
    formatPctLine('Token', credentialExposure.bySecretType.TOKEN),
    formatPctLine('Certificate', credentialExposure.bySecretType.CERTIFICATE),
    formatPctLine('Connection string', credentialExposure.bySecretType.CONNECTION_STRING),
    '',
    '## Permission Scopes (scope row counts — not file coverage)',
    '',
    '> For file-level permission coverage, see Table 4 in the §8.1 section above.',
    '',
  ];

  const strata = [
    ['GitHub Actions workflows', permissionScopes.byStratum.GITHUB_ACTIONS] as const,
    ['Copilot instructions', permissionScopes.byStratum.COPILOT_INSTRUCTIONS] as const,
    ['AI agent ad-hoc rules', permissionScopes.byStratum.AI_AGENT_ADHOC] as const,
  ];

  for (const [label, stratum] of strata) {
    lines.push(`### ${label}`, '');
    lines.push(`**Scopes found:** ${stratum.count.toLocaleString()} (${stratum.pct}%)`);
    if (stratum.topKeys.length > 0) {
      lines.push('', 'Top scope keys:', '');
      for (const key of stratum.topKeys) {
        lines.push(`- \`${key}\``);
      }
    } else {
      lines.push('', '_No scopes found._');
    }
    lines.push('');
  }

  if (report.failureLog.length > 0) {
    lines.push('## Failed Repositories', '');
    lines.push('| Repository | Error |', '| --- | --- |');
    for (const entry of report.failureLog) {
      lines.push(`| \`${entry.fullName}\` | ${entry.error.replace(/\|/g, '\\|')} |`);
    }
    lines.push('');
  }

  lines.push(
    '---',
    '',
    '_Full machine-readable data: `report.json`. Per-record tables: `npx tsx src/cli.ts export`_',
  );

  return lines.join('\n');
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function htmlStatRows(
  rows: Array<{ label: string; bucket: { count: number; pct: number; ci95Lower: number; ci95Upper: number } }>,
): string {
  return rows
    .map(
      ({ label, bucket }) =>
        `<tr><td>${escapeHtml(label)}</td><td>${bucket.count.toLocaleString()}</td>` +
        `<td>${bucket.pct}%</td><td>${bucket.ci95Lower}% – ${bucket.ci95Upper}%</td></tr>`,
    )
    .join('');
}

export function formatReportHtml(report: ReportJson): string {
  const generated = new Date(report.generatedAt).toLocaleString();
  const { runSummary, maintenanceStats, cloneStats, credentialExposure, permissionScopes } =
    report;

  const strata = [
    ['GitHub Actions workflows', permissionScopes.byStratum.GITHUB_ACTIONS] as const,
    ['Copilot instructions', permissionScopes.byStratum.COPILOT_INSTRUCTIONS] as const,
    ['AI agent ad-hoc rules', permissionScopes.byStratum.AI_AGENT_ADHOC] as const,
  ];

  const failureSection =
    report.failureLog.length > 0
      ? `<h2>Failed Repositories</h2><table>
<thead><tr><th>Repository</th><th>Error</th></tr></thead><tbody>
${report.failureLog
  .map(
    (e) =>
      `<tr><td><code>${escapeHtml(e.fullName)}</code></td><td>${escapeHtml(e.error)}</td></tr>`,
  )
  .join('')}
</tbody></table>`
      : '';

  const permissionSection = strata
    .map(([label, stratum]) => {
      const keys =
        stratum.topKeys.length > 0
          ? `<ul>${stratum.topKeys.map((k) => `<li><code>${escapeHtml(k)}</code></li>`).join('')}</ul>`
          : '<p><em>No scopes found.</em></p>';
      return `<h3>${escapeHtml(label)}</h3>
<p><strong>Scopes found:</strong> ${stratum.count.toLocaleString()} (${stratum.pct}%)</p>
${keys}`;
    })
    .join('');

  const paper = report.paperStudy;
  const snap = paper.corpusSnapshot;
  const prevalenceRows = paper.prevalenceTable
    .map(
      (r) =>
        `<tr><td>${escapeHtml(r.measurement)}</td><td>${escapeHtml(r.finding)}</td><td>${escapeHtml(r.ci95)}</td></tr>`,
    )
    .join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Git Repository Analysis Report</title>
  <style>
    body { font-family: system-ui, sans-serif; line-height: 1.5; max-width: 52rem; margin: 2rem auto; padding: 0 1rem; }
    h1 { border-bottom: 2px solid #ccc; padding-bottom: 0.3rem; }
    h2 { margin-top: 2rem; }
    table { border-collapse: collapse; width: 100%; margin: 1rem 0; font-size: 0.95rem; }
    th, td { border: 1px solid #ccc; padding: 0.4rem 0.6rem; }
    th { background: #f4f4f4; text-align: left; }
    td:nth-child(n+2) { text-align: right; }
    blockquote { border-left: 4px solid #888; margin: 1rem 0; padding: 0.25rem 1rem; color: #555; }
    code { background: #f0f0f0; padding: 0.1rem 0.3rem; border-radius: 3px; }
    .warning { background: #fff3cd; border-left: 4px solid #ffc107; padding: 0.75rem 1rem; }
  </style>
</head>
<body>
  <h1>Git Repository Analysis Report</h1>
  <p><strong>Generated:</strong> ${escapeHtml(generated)}</p>

  <h2>§8.1 Prevalence Study (Paper-Ready Summary)</h2>
  <div class="warning"><strong>Sample adequacy: ${paper.sampleAdequacy}</strong> — ${escapeHtml(paper.sampleWarning)}</div>
  <p><strong>Target:</strong> N = ${paper.targetSampleSize.toLocaleString()} | <strong>Actual:</strong> N = ${runSummary.totalRepositoriesAnalyzed.toLocaleString()} | <strong>Organizations:</strong> ${paper.uniqueOrganizations.toLocaleString()} distinct organizations</p>
  <h3>Table 0. Corpus snapshot</h3>
  <table>
    <tbody>
      <tr><td>Total files scanned</td><td>${snap.totalFilesScanned.toLocaleString()}</td></tr>
      <tr><td>Total config files</td><td>${snap.totalConfigFiles.toLocaleString()}</td></tr>
      <tr><td>Repos with ≥1 AI agent config</td><td>${snap.reposWithAgentConfig.pct}% (${snap.reposWithAgentConfig.count})</td></tr>
    </tbody>
  </table>
  <h3>Table 1. Prevalence study results</h3>
  <table>
    <thead><tr><th>Measurement</th><th>Finding</th><th>95% CI / notes</th></tr></thead>
    <tbody>${prevalenceRows}</tbody>
  </table>
  <h3>Table 2. Version control depth by file category</h3>
  ${paper.versionControlDepthByCategory
    .map(
      (stats) =>
        `<h4>${escapeHtml(stats.label)}</h4><table><thead><tr><th>Statistic</th><th>Value</th><th>95% CI</th></tr></thead><tbody>
<tr><td>Files analysed</td><td>${stats.configFilesAnalyzed.toLocaleString()}</td><td>—</td></tr>
<tr><td>Median (IQR)</td><td>${stats.commitCountMedian} (${stats.commitCountQ1} – ${stats.commitCountQ3})</td><td>—</td></tr>
<tr><td>Files with exactly 1 commit</td><td>${stats.exactly1Commit.pct}%</td><td>${stats.exactly1Commit.ci95Lower}% – ${stats.exactly1Commit.ci95Upper}%</td></tr>
<tr><td>Files with ≤2 commits</td><td>${stats.atMost2Commits.pct}%</td><td>${stats.atMost2Commits.ci95Lower}% – ${stats.atMost2Commits.ci95Upper}%</td></tr>
</tbody></table>`,
    )
    .join('')}
  <h3>Table 3. Clone analysis by file type</h3>
  <table>
    <thead><tr><th>File type</th><th>Exact</th><th>Near</th><th>Template</th><th>Cross-org</th></tr></thead>
    <tbody>${paper.cloneAnalysisByFileType
      .map(
        (row) =>
          `<tr><td>${escapeHtml(row.label)}</td><td>${row.exactDuplicatePairs}</td>` +
          `<td>${row.nearDuplicateFilePairs}</td><td>${row.templateDuplicateFilePairs}</td>` +
          `<td>${row.clonePairsCrossOrg}</td></tr>`,
      )
      .join('')}</tbody>
  </table>
  <h3>Table 4. Permission scope file coverage</h3>
  <table>
    <thead><tr><th>File type</th><th>Scanned</th><th>With scopes</th><th>Coverage %</th><th>False positives excluded</th></tr></thead>
    <tbody>${paper.permissionScopeFileCoverage
      .map(
        (row) =>
          `<tr><td>${escapeHtml(row.label)}</td><td>${row.filesScanned.toLocaleString()}</td>` +
          `<td>${row.filesWithDeclaredScopes.toLocaleString()}</td><td>${row.filesWithDeclaredScopesPct}%</td>` +
          `<td>${row.parserFalsePositivesExcluded.toLocaleString()}</td></tr>`,
      )
      .join('')}</tbody>
  </table>

  <h2>Run Summary</h2>
  <table>
    <tbody>
      <tr><td>Repositories analyzed</td><td>${runSummary.totalRepositoriesAnalyzed.toLocaleString()}</td></tr>
      <tr><td>Files analyzed</td><td>${runSummary.totalFilesAnalyzed.toLocaleString()}</td></tr>
      <tr><td>Failed repositories</td><td>${runSummary.failedRepositories.toLocaleString()}</td></tr>
      <tr><td>GitHub API calls</td><td>${runSummary.githubApiCallsTotal.toLocaleString()}</td></tr>
      <tr><td>Duration</td><td>${formatDuration(runSummary.durationMs)}</td></tr>
    </tbody>
  </table>

  <h2>File Maintenance (all scanned files)</h2>
  <p><em>For agent-config maintenance, see §8.1 maintenance posture tables.</em></p>
  <table>
    <thead><tr><th>Category</th><th>Count</th><th>%</th><th>95% CI</th></tr></thead>
    <tbody>
      ${htmlStatRows([
        { label: 'Dormant', bucket: maintenanceStats.DORMANT },
        { label: 'Lightly maintained', bucket: maintenanceStats.LIGHTLY_MAINTAINED },
        { label: 'Actively maintained', bucket: maintenanceStats.ACTIVELY_MAINTAINED },
      ])}
    </tbody>
  </table>

  <h2>Clone Detection (all files — supplementary)</h2>
  <table>
    <thead><tr><th>Tier</th><th>Repos</th><th>%</th><th>95% CI</th></tr></thead>
    <tbody>
      ${htmlStatRows([
        { label: 'Exact (SHA-256)', bucket: cloneStats.EXACT },
        { label: 'Near (Jaccard)', bucket: cloneStats.NEAR },
        { label: 'Template (MinHash)', bucket: cloneStats.TEMPLATE },
      ])}
    </tbody>
  </table>

  <h2>Credential Exposure</h2>
  <blockquote>Metadata only — secret values are never stored.</blockquote>
  <table>
    <tbody>
      <tr><td>Repos with findings</td><td>${credentialExposure.reposWithFindings.toLocaleString()}</td></tr>
      <tr><td>Files with findings</td><td>${credentialExposure.filesWithFindings.toLocaleString()}</td></tr>
      <tr><td>Exposure rate (95% CI)</td><td>${credentialExposure.exposureRateCi95.lower}% – ${credentialExposure.exposureRateCi95.upper}%</td></tr>
    </tbody>
  </table>
  <table>
    <thead><tr><th>Secret type</th><th>Repos</th><th>%</th><th>95% CI</th></tr></thead>
    <tbody>
      ${htmlStatRows([
        { label: 'API key', bucket: credentialExposure.bySecretType.API_KEY },
        { label: 'Password', bucket: credentialExposure.bySecretType.PASSWORD },
        { label: 'Token', bucket: credentialExposure.bySecretType.TOKEN },
        { label: 'Certificate', bucket: credentialExposure.bySecretType.CERTIFICATE },
        { label: 'Connection string', bucket: credentialExposure.bySecretType.CONNECTION_STRING },
      ])}
    </tbody>
  </table>

  <h2>Permission Scopes</h2>
  ${permissionSection}
  ${failureSection}
</body>
</html>`;
}

export function formatReportCsvSummary(report: ReportJson): string {
  const p = report.paperStudy;
  const lines = ['section,metric,value'];

  const paperRows: Array<[string, string, string | number]> = [
    ['paper', 'sampleAdequacy', p.sampleAdequacy],
    ['paper', 'uniqueOrganizations', p.uniqueOrganizations],
    ['paper', 'totalConfigFiles', p.corpusSnapshot.totalConfigFiles],
    ['paper', 'aiAgentConfigFiles', p.corpusSnapshot.fileCountsByCategory.find((r) => r.category === 'AI_AGENT_AGGREGATE')?.fileCount ?? 0],
    ['paper', 'ciCdWorkflowFiles', p.corpusSnapshot.fileCountsByCategory.find((r) => r.category === 'CI_CD_WORKFLOW')?.fileCount ?? 0],
    ['paper', 'reposWithAgentConfig_pct', p.corpusSnapshot.reposWithAgentConfig.pct],
    ['paper', 'aiAgent_exactly1Commit_pct', p.versionControlDepthByCategory[0]?.exactly1Commit.pct ?? 0],
    ['paper', 'aiAgent_medianCommits', p.versionControlDepthByCategory[0]?.commitCountMedian ?? 0],
    ['paper', 'crossOrgClonePairRate_pct', p.cloneAnalysis.crossOrgClonePairRate.pct],
    ['paper', 'reposWithAgentExactClone_pct', p.reposWithAgentConfigClone.EXACT.pct],
    ['paper', 'reposWithAgentNearClone_pct', p.reposWithAgentConfigClone.NEAR.pct],
    ['paper', 'reposWithAgentTemplateClone_pct', p.reposWithAgentConfigClone.TEMPLATE.pct],
    ['paper', 'credentialExposure_pct', report.credentialExposure.exposureRateCi95.lower],
  ];

  for (const [, metric, value] of paperRows) {
    lines.push(`paper,${metric},${value}`);
  }

  const rows: Array<[string, string]> = [
    ['section', 'metric'],
    ['run', 'totalRepositoriesAnalyzed'],
    ['run', 'totalFilesAnalyzed'],
    ['run', 'failedRepositories'],
    ['run', 'githubApiCallsTotal'],
    ['run', 'durationMs'],
    ['maintenance', 'DORMANT_count'],
    ['maintenance', 'DORMANT_pct'],
    ['maintenance', 'LIGHTLY_MAINTAINED_count'],
    ['maintenance', 'LIGHTLY_MAINTAINED_pct'],
    ['maintenance', 'ACTIVELY_MAINTAINED_count'],
    ['maintenance', 'ACTIVELY_MAINTAINED_pct'],
    ['clone', 'EXACT_repos'],
    ['clone', 'NEAR_repos'],
    ['clone', 'TEMPLATE_repos'],
    ['credential', 'reposWithFindings'],
    ['credential', 'filesWithFindings'],
    ['credential', 'exposureRate_ci95_lower'],
    ['credential', 'exposureRate_ci95_upper'],
  ];

  const values: Record<string, string | number> = {
    totalRepositoriesAnalyzed: report.runSummary.totalRepositoriesAnalyzed,
    totalFilesAnalyzed: report.runSummary.totalFilesAnalyzed,
    failedRepositories: report.runSummary.failedRepositories,
    githubApiCallsTotal: report.runSummary.githubApiCallsTotal,
    durationMs: report.runSummary.durationMs,
    DORMANT_count: report.maintenanceStats.DORMANT.count,
    DORMANT_pct: report.maintenanceStats.DORMANT.pct,
    LIGHTLY_MAINTAINED_count: report.maintenanceStats.LIGHTLY_MAINTAINED.count,
    LIGHTLY_MAINTAINED_pct: report.maintenanceStats.LIGHTLY_MAINTAINED.pct,
    ACTIVELY_MAINTAINED_count: report.maintenanceStats.ACTIVELY_MAINTAINED.count,
    ACTIVELY_MAINTAINED_pct: report.maintenanceStats.ACTIVELY_MAINTAINED.pct,
    EXACT_repos: report.cloneStats.EXACT.count,
    NEAR_repos: report.cloneStats.NEAR.count,
    TEMPLATE_repos: report.cloneStats.TEMPLATE.count,
    reposWithFindings: report.credentialExposure.reposWithFindings,
    filesWithFindings: report.credentialExposure.filesWithFindings,
    exposureRate_ci95_lower: report.credentialExposure.exposureRateCi95.lower,
    exposureRate_ci95_upper: report.credentialExposure.exposureRateCi95.upper,
  };

  for (const [, metric] of rows.slice(1)) {
    const value = values[metric];
    lines.push(`summary,${metric},${value ?? ''}`);
  }

  return lines.join('\n');
}

export function formatReportContent(
  report: ReportJson,
  format: SummaryReportFormat,
): string {
  switch (format) {
    case 'pretty-json':
      return JSON.stringify(report, null, 2);
    case 'markdown':
      return formatReportMarkdown(report);
    case 'html':
      return formatReportHtml(report);
    case 'csv-summary':
      return formatReportCsvSummary(report);
    default:
      return JSON.stringify(report);
  }
}
