import {
  buildCorpusSnapshot,
  computeMaintenanceStatsByCategory,
  computeReposWithAgentConfigClone,
  buildMethodologyCaveats,
} from '../paper-metrics-helpers';

describe('buildCorpusSnapshot', () => {
  const configFiles = [
    { filePath: '.cursor/rules/foo.mdc', repositoryId: 'r1', maintenanceCategory: 'DORMANT' as const },
    { filePath: '.github/workflows/ci.yml', repositoryId: 'r1', maintenanceCategory: 'ACTIVELY_MAINTAINED' as const },
    { filePath: '.github/workflows/deploy.yml', repositoryId: 'r2', maintenanceCategory: 'LIGHTLY_MAINTAINED' as const },
    { filePath: 'CLAUDE.md', repositoryId: 'r3', maintenanceCategory: 'LIGHTLY_MAINTAINED' as const },
  ];

  it('counts files by category and repo adoption', () => {
    const snap = buildCorpusSnapshot(100, configFiles, 10);

    expect(snap.totalFilesScanned).toBe(100);
    expect(snap.totalConfigFiles).toBe(4);
    expect(snap.fileCountsByCategory.find((r) => r.category === 'AI_AGENT_AGGREGATE')?.fileCount).toBe(2);
    expect(snap.fileCountsByCategory.find((r) => r.category === 'CI_CD_WORKFLOW')?.fileCount).toBe(2);
    expect(snap.reposWithAgentConfig.count).toBe(2);
    expect(snap.reposWithCiCdWorkflow.count).toBe(2);
  });
});

describe('computeMaintenanceStatsByCategory', () => {
  const files = [
    { filePath: '.cursor/rules/a.mdc', repositoryId: 'r1', maintenanceCategory: 'DORMANT' as const },
    { filePath: 'CLAUDE.md', repositoryId: 'r2', maintenanceCategory: 'LIGHTLY_MAINTAINED' as const },
    { filePath: '.github/workflows/ci.yml', repositoryId: 'r1', maintenanceCategory: 'ACTIVELY_MAINTAINED' as const },
  ];

  it('computes maintenance buckets for AI agent files only', () => {
    const stats = computeMaintenanceStatsByCategory(files, 'AI_AGENT_AGGREGATE', 'AI agent');

    expect(stats.filesAnalyzed).toBe(2);
    expect(stats.DORMANT.count).toBe(1);
    expect(stats.LIGHTLY_MAINTAINED.count).toBe(1);
    expect(stats.ACTIVELY_MAINTAINED.count).toBe(0);
  });
});

describe('computeReposWithAgentConfigClone', () => {
  it('counts repos with agent-config clone pairs by tier', () => {
    const stats = computeReposWithAgentConfigClone(
      [
        {
          cloneTier: 'EXACT',
          sourceRepositoryId: 'r1',
          sourceFilePath: '.cursor/rules/a.mdc',
        },
        {
          cloneTier: 'EXACT',
          sourceRepositoryId: 'r2',
          sourceFilePath: 'CLAUDE.md',
        },
        {
          cloneTier: 'NEAR',
          sourceRepositoryId: 'r1',
          sourceFilePath: '.cursor/rules/b.mdc',
        },
        {
          cloneTier: 'TEMPLATE',
          sourceRepositoryId: 'r3',
          sourceFilePath: '.github/workflows/ci.yml',
        },
      ],
      100,
    );

    expect(stats.EXACT.count).toBe(2);
    expect(stats.NEAR.count).toBe(1);
    expect(stats.TEMPLATE.count).toBe(0);
  });
});

describe('buildMethodologyCaveats', () => {
  it('notes re-render when no API calls were made', () => {
    const caveats = buildMethodologyCaveats(8996, 10_000, 'MARGINAL', 0, 0);

    expect(caveats.dataCollectionNote).toContain('re-rendered');
    expect(caveats.sampleSizeNote).toContain('MARGINAL');
  });

  it('notes live collection when API calls were made', () => {
    const caveats = buildMethodologyCaveats(5000, 10_000, 'MARGINAL', 1200, 60_000);

    expect(caveats.dataCollectionNote).toContain('live GitHub API');
  });
});
