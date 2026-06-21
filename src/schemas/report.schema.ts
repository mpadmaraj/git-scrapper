import { z } from 'zod';

const statBucketSchema = z.object({
  count: z.number().int().min(0),
  pct: z.number().min(0).max(100),
  ci95Lower: z.number().min(0).max(100),
  ci95Upper: z.number().min(0).max(100),
});

export type StatBucket = z.infer<typeof statBucketSchema>;

const ciSchema = z.object({
  lower: z.number().min(0).max(100),
  upper: z.number().min(0).max(100),
});

export const reportJsonSchema = z.object({
  generatedAt: z.string().datetime({ offset: true }),

  runSummary: z.object({
    totalRepositoriesAnalyzed: z.number().int().min(0),
    totalFilesAnalyzed: z.number().int().min(0),
    durationMs: z.number().int().min(0),
    githubApiCallsTotal: z.number().int().min(0),
    failedRepositories: z.number().int().min(0),
  }),

  maintenanceStats: z.object({
    DORMANT: statBucketSchema,
    LIGHTLY_MAINTAINED: statBucketSchema,
    ACTIVELY_MAINTAINED: statBucketSchema,
  }),

  cloneStats: z.object({
    EXACT: statBucketSchema,
    NEAR: statBucketSchema,
    TEMPLATE: statBucketSchema,
  }),

  credentialExposure: z.object({
    reposWithFindings: z.number().int().min(0),
    filesWithFindings: z.number().int().min(0),
    bySecretType: z.object({
      API_KEY: statBucketSchema,
      PASSWORD: statBucketSchema,
      TOKEN: statBucketSchema,
      CERTIFICATE: statBucketSchema,
      CONNECTION_STRING: statBucketSchema,
    }),
    exposureRateCi95: ciSchema,
  }),

  permissionScopes: z.object({
    byStratum: z.object({
      GITHUB_ACTIONS: z.object({
        count: z.number().int().min(0),
        pct: z.number().min(0).max(100),
        topKeys: z.array(z.string()),
      }),
      COPILOT_INSTRUCTIONS: z.object({
        count: z.number().int().min(0),
        pct: z.number().min(0).max(100),
        topKeys: z.array(z.string()),
      }),
      AI_AGENT_ADHOC: z.object({
        count: z.number().int().min(0),
        pct: z.number().min(0).max(100),
        topKeys: z.array(z.string()),
      }),
    }),
  }),

  failureLog: z.array(
    z.object({
      fullName: z.string(),
      error: z.string(),
    }),
  ),

  paperStudy: z.object({
    targetSampleSize: z.number().int().positive(),
    sampleAdequacy: z.enum(['INSUFFICIENT', 'MARGINAL', 'ADEQUATE']),
    sampleWarning: z.string(),
    uniqueOrganizations: z.number().int().min(0),
    organizationsRepresented: z.array(z.string()),
    maintenanceCriteria: z.object({
      DORMANT: z.string(),
      LIGHTLY_MAINTAINED: z.string(),
      ACTIVELY_MAINTAINED: z.string(),
      UNMANAGED_CONFIG: z.string(),
    }),
    corpusSnapshot: z.object({
      totalFilesScanned: z.number().int().min(0),
      totalConfigFiles: z.number().int().min(0),
      fileCountsByCategory: z.array(
        z.object({
          category: z.enum([
            'CI_CD_WORKFLOW',
            'COPILOT_INSTRUCTIONS',
            'CURSOR_RULES',
            'CLAUDE_CONFIG',
            'AI_AGENT_AGGREGATE',
            'ALL_CONFIG',
          ]),
          label: z.string(),
          fileCount: z.number().int().min(0),
        }),
      ),
      reposWithAgentConfig: statBucketSchema,
      reposWithCiCdWorkflow: statBucketSchema,
      adoptionNote: z.string(),
    }),
    methodologyCaveats: z.object({
      selectionBias: z.string(),
      sampleSizeNote: z.string(),
      permissionParserLimit: z.string(),
      credentialScannerLimit: z.string(),
      clonePairFilterNote: z.string(),
      dataCollectionNote: z.string(),
    }),
    maintenanceStatsByCategory: z.array(
      z.object({
        category: z.enum([
          'CI_CD_WORKFLOW',
          'COPILOT_INSTRUCTIONS',
          'CURSOR_RULES',
          'CLAUDE_CONFIG',
          'AI_AGENT_AGGREGATE',
        ]),
        label: z.string(),
        filesAnalyzed: z.number().int().min(0),
        DORMANT: statBucketSchema,
        LIGHTLY_MAINTAINED: statBucketSchema,
        ACTIVELY_MAINTAINED: statBucketSchema,
      }),
    ),
    reposWithAgentConfigClone: z.object({
      EXACT: statBucketSchema,
      NEAR: statBucketSchema,
      TEMPLATE: statBucketSchema,
    }),
    versionControlDepth: z.object({
      label: z.string(),
      configFilesAnalyzed: z.number().int().min(0),
      commitCountMean: z.number().min(0),
      commitCountMedian: z.number().min(0),
      commitCountQ1: z.number().min(0),
      commitCountQ3: z.number().min(0),
      commitCountMin: z.number().min(0),
      commitCountMax: z.number().min(0),
      pctConfigFilesExactly1Commit: z.number().min(0).max(100),
      pctConfigFilesAtMost1Commit: z.number().min(0).max(100),
      pctConfigFilesAtMost2Commits: z.number().min(0).max(100),
        pctConfigFilesAtMost5Commits: z.number().min(0).max(100),
      exactly1Commit: z.object({
        count: z.number().int().min(0),
        pct: z.number().min(0).max(100),
        ci95Lower: z.number().min(0).max(100),
        ci95Upper: z.number().min(0).max(100),
      }),
      atMost2Commits: z.object({
        count: z.number().int().min(0),
        pct: z.number().min(0).max(100),
        ci95Lower: z.number().min(0).max(100),
        ci95Upper: z.number().min(0).max(100),
      }),
      histogram: z.array(
        z.object({
          bucket: z.string(),
          count: z.number().int().min(0),
          pct: z.number().min(0).max(100),
        }),
      ),
      reposWithUnmanagedConfig: statBucketSchema,
      reposWithAtMost2ConfigCommits: statBucketSchema,
    }),
    versionControlDepthByCategory: z.array(
      z.object({
        label: z.string(),
        configFilesAnalyzed: z.number().int().min(0),
        commitCountMean: z.number().min(0),
        commitCountMedian: z.number().min(0),
        commitCountQ1: z.number().min(0),
        commitCountQ3: z.number().min(0),
        commitCountMin: z.number().min(0),
        commitCountMax: z.number().min(0),
        pctConfigFilesExactly1Commit: z.number().min(0).max(100),
        pctConfigFilesAtMost1Commit: z.number().min(0).max(100),
        pctConfigFilesAtMost2Commits: z.number().min(0).max(100),
        pctConfigFilesAtMost5Commits: z.number().min(0).max(100),
        exactly1Commit: z.object({
          count: z.number().int().min(0),
          pct: z.number().min(0).max(100),
          ci95Lower: z.number().min(0).max(100),
          ci95Upper: z.number().min(0).max(100),
        }),
        atMost2Commits: z.object({
          count: z.number().int().min(0),
          pct: z.number().min(0).max(100),
          ci95Lower: z.number().min(0).max(100),
          ci95Upper: z.number().min(0).max(100),
        }),
        histogram: z.array(
          z.object({
            bucket: z.string(),
            count: z.number().int().min(0),
            pct: z.number().min(0).max(100),
          }),
        ),
      }),
    ),
    versionControlRateByCategory: z.array(
      z.object({
        label: z.string(),
        configFilesAnalyzed: z.number().int().min(0),
        fileAgeMonthsMedian: z.number().min(0),
        fileAgeMonthsQ1: z.number().min(0),
        fileAgeMonthsQ3: z.number().min(0),
        commitsPerMonthMean: z.number().min(0),
        commitsPerMonthMedian: z.number().min(0),
        commitsPerMonthQ1: z.number().min(0),
        commitsPerMonthQ3: z.number().min(0),
        pctFilesWithAgeUnder6Months: z.number().min(0).max(100),
        pctFilesWithAgeUnder12Months: z.number().min(0).max(100),
      }),
    ),
    cohortMatchedVersionControl: z.object({
      cohortCutoffIso: z.string(),
      versionControlRateByCategory: z.array(
        z.object({
          label: z.string(),
          configFilesAnalyzed: z.number().int().min(0),
          fileAgeMonthsMedian: z.number().min(0),
          fileAgeMonthsQ1: z.number().min(0),
          fileAgeMonthsQ3: z.number().min(0),
          commitsPerMonthMean: z.number().min(0),
          commitsPerMonthMedian: z.number().min(0),
          commitsPerMonthQ1: z.number().min(0),
          commitsPerMonthQ3: z.number().min(0),
          pctFilesWithAgeUnder6Months: z.number().min(0).max(100),
          pctFilesWithAgeUnder12Months: z.number().min(0).max(100),
        }),
      ),
    }),
    ageConfoundSummary: z.object({
      reportAsOf: z.string(),
      byCategory: z.array(
        z.object({
          label: z.string(),
          filesAnalyzed: z.number().int().min(0),
          medianFileAgeMonths: z.number().min(0),
          pctFilesAgeUnder6Months: z.number().min(0).max(100),
          pctFilesAgeUnder12Months: z.number().min(0).max(100),
        }),
      ),
    }),
    cloneAnalysis: z.object({
      jaccardThreshold: z.number().min(0).max(1),
      exactDuplicateContentGroups: z.number().int().min(0),
      exactDuplicateFileInstances: z.number().int().min(0),
      exactDuplicatePairs: z.number().int().min(0),
      nearDuplicateFilePairs: z.number().int().min(0),
      templateDuplicateFilePairs: z.number().int().min(0),
      clonePairsWithinOrg: z.number().int().min(0),
      clonePairsCrossOrg: z.number().int().min(0),
      crossOrgClonePairRate: statBucketSchema,
      nearClustersSpanningMultipleOrgs: z.number().int().min(0),
      exactClustersSpanningMultipleOrgs: z.number().int().min(0),
      forkAdjustedExactDuplicateContentGroups: z.number().int().min(0).optional(),
      forkAdjustedExactDuplicateFileInstances: z.number().int().min(0).optional(),
      forkAdjustedExactDuplicateFilePct: z.number().min(0).max(100).optional(),
      reposWithForkMetadata: z.number().int().min(0).optional(),
      forkReposInCorpus: z.number().int().min(0).optional(),
    }),
    cloneAnalysisByFileType: z.array(
      z.object({
        category: z.enum([
          'CI_CD_WORKFLOW',
          'COPILOT_INSTRUCTIONS',
          'CURSOR_RULES',
          'CLAUDE_CONFIG',
          'AI_AGENT_AGGREGATE',
        ]),
        label: z.string(),
        exactDuplicatePairs: z.number().int().min(0),
        nearDuplicateFilePairs: z.number().int().min(0),
        templateDuplicateFilePairs: z.number().int().min(0),
        clonePairsCrossOrg: z.number().int().min(0),
        exactClustersSpanningMultipleOrgs: z.number().int().min(0),
        nearClustersSpanningMultipleOrgs: z.number().int().min(0),
      }),
    ),
    permissionScopeCoverage: z.object({
      reposWithDeclaredScopes: statBucketSchema,
      configFilesWithDeclaredScopes: z.number().int().min(0),
      configFilesWithDeclaredScopesPct: z.number().min(0).max(100),
      parserFalsePositivesExcluded: z.number().int().min(0),
    }),
    permissionScopeFileCoverage: z.array(
      z.object({
        category: z.enum([
          'CI_CD_WORKFLOW',
          'COPILOT_INSTRUCTIONS',
          'CURSOR_RULES',
          'CLAUDE_CONFIG',
          'AI_AGENT_AGGREGATE',
        ]),
        label: z.string(),
        filesScanned: z.number().int().min(0),
        filesWithDeclaredScopes: z.number().int().min(0),
        filesWithDeclaredScopesPct: z.number().min(0).max(100),
        parserFalsePositivesExcluded: z.number().int().min(0),
      }),
    ),
    prevalenceTable: z.array(
      z.object({
        measurement: z.string(),
        finding: z.string(),
        ci95: z.string(),
      }),
    ),
  }),
});

export type ReportJson = z.infer<typeof reportJsonSchema>;
