#!/usr/bin/env node
import { mkdir } from 'fs/promises';
import { join } from 'path';
import { Command } from 'commander';
import {
  analyzeArgsSchema,
  exportArgsSchema,
  reportArgsSchema,
} from './schemas/cli-args.schema';
import {
  ApiError,
  IoError,
  ValidationError,
} from './types/errors';
import { discoverRepos } from './discovery';
import { runPipeline } from './pipeline/runner';
import { generateReport } from './reporting/report-generator';
import { exportToCsv } from './reporting/csv-exporter';
import {
  closePrisma,
  ensureDatabase,
  initializePrisma,
  setDatabaseUrl,
} from './lib/prisma';
import { GitHubClient } from './lib/github-client';
import { RateLimiter } from './lib/rate-limiter';
import { config } from './config';
import { logger } from './lib/logger';

const EXIT_SUCCESS = 0;
const EXIT_VALIDATION = 1;
const EXIT_API = 2;
const EXIT_IO = 3;

function handleCliError(error: unknown): never {
  if (error instanceof ValidationError) {
    process.stderr.write(`[ERROR] cli: ${error.message}\n`);
    process.exit(EXIT_VALIDATION);
  }
  if (error instanceof ApiError) {
    process.stderr.write(`[ERROR] github-client: ${error.message}\n`);
    process.exit(EXIT_API);
  }
  if (error instanceof IoError) {
    process.stderr.write(`[ERROR] io: ${error.message}\n`);
    process.exit(EXIT_IO);
  }
  if (error && typeof error === 'object' && 'issues' in error) {
    const zodError = error as { issues: Array<{ message: string }> };
    const messages = zodError.issues.map((i) => i.message).join('; ');
    process.stderr.write(`[ERROR] cli: ${messages}\n`);
    process.exit(EXIT_VALIDATION);
  }
  const message = error instanceof Error ? error.message : String(error);
  process.stderr.write(`[ERROR] cli: ${message}\n`);
  process.exit(EXIT_VALIDATION);
}

function mapAnalyzeOptions(raw: Record<string, unknown>): Record<string, unknown> {
  return {
    discover: raw['discover'],
    query: raw['query'],
    dateRange: raw['dateRange'],
    input: raw['input'],
    limit: raw['limit'],
    batchSize: raw['batchSize'],
    outputDir: raw['outputDir'],
    enableCloneDetection: raw['cloneDetection'] !== false,
    enableCredentialScan: raw['credentialScan'] !== false,
    enablePermissionScan: raw['permissionScan'] !== false,
    jaccardThreshold: raw['jaccardThreshold'],
    resume: raw['resume'] === true,
    configOnly: raw['configOnly'] === true,
    maxFilesPerRepo: raw['maxFilesPerRepo'],
    preferSmallRepos: raw['preferSmallRepos'] === true,
  };
}

async function setupDatabase(outputDir: string): Promise<string> {
  const dbPath = join(outputDir, 'analysis.db');
  setDatabaseUrl(dbPath);
  await ensureDatabase();
  await initializePrisma();
  return dbPath;
}

const program = new Command();

program
  .name('git-repo-analyzer')
  .description('CLI pipeline for empirical GitHub repository analysis')
  .version('0.1.0');

program
  .command('analyze')
  .description('Run the full analysis pipeline')
  .requiredOption('--discover <method>', 'Discovery method: gharchive | github-search | file')
  .option('--query <string>', 'GitHub Search query (required for --discover=github-search)')
  .option('--date-range <range>', 'Date range YYYY-MM-DD:YYYY-MM-DD (required for --discover=gharchive)')
  .option('--input <file>', 'Repo list file path (required for --discover=file)')
  .option('--limit <n>', 'Max repos to analyze', '500')
  .option('--batch-size <n>', 'Concurrent API requests (1-10)', '5')
  .option('--output-dir <path>', 'Output directory', './output')
  .option('--jaccard-threshold <n>', 'Jaccard threshold 0-1', '0.8')
  .option('--no-clone-detection', 'Disable clone detection')
  .option('--no-credential-scan', 'Disable credential scanning')
  .option('--no-permission-scan', 'Disable permission scope extraction')
  .option('--resume', 'Resume from last checkpoint')
  .option(
    '--config-only',
    'Analyse only configuration files (workflows, copilot, cursor, claude) — much faster, aligns with §8.1',
  )
  .option(
    '--max-files-per-repo <n>',
    'Skip repos with more than N files after filtering (whale repos)',
  )
  .option(
    '--prefer-small-repos',
    'Prefetch repo size and process smallest repositories first',
  )
  .action(async (opts: Record<string, unknown>) => {
    try {
      const parsed = analyzeArgsSchema.parse(mapAnalyzeOptions(opts));

      if (parsed.batchSize > 10) {
        logger.warn('Clamping --batch-size to 10');
      }

      await mkdir(parsed.outputDir, { recursive: true });
      const dbPath = await setupDatabase(parsed.outputDir);

      const analysisOptions = {
        discover: parsed.discover,
        query: parsed.query,
        dateRange: parsed.dateRange
          ? {
              start: new Date(parsed.dateRange.split(':')[0]!),
              end: new Date(parsed.dateRange.split(':')[1]!),
            }
          : undefined,
        input: parsed.input,
        limit: parsed.limit,
        batchSize: Math.min(parsed.batchSize, config.MAX_CONCURRENCY),
        outputDir: parsed.outputDir,
        enableCloneDetection: parsed.enableCloneDetection,
        enableCredentialScan: parsed.enableCredentialScan,
        enablePermissionScan: parsed.enablePermissionScan,
        jaccardThreshold: parsed.jaccardThreshold,
        resume: parsed.resume,
        configOnly: parsed.configOnly,
        maxFilesPerRepo: parsed.maxFilesPerRepo,
        preferSmallRepos: parsed.preferSmallRepos,
      };

      logger.info(
        {
          discover: analysisOptions.discover,
          limit: analysisOptions.limit,
          outputDir: analysisOptions.outputDir,
          resume: analysisOptions.resume,
          configOnly: analysisOptions.configOnly,
          maxFilesPerRepo: analysisOptions.maxFilesPerRepo,
          preferSmallRepos: analysisOptions.preferSmallRepos,
        },
        'pipeline.started',
      );

      const discoveryClient = new GitHubClient({
        token: config.GITHUB_TOKEN,
        rateLimiter: new RateLimiter(),
      });

      const repos = await discoverRepos(analysisOptions, discoveryClient);
      const result = await runPipeline(repos, analysisOptions);

      const reportPath = join(parsed.outputDir, 'report.json');
      const pipelineMeta = {
        durationMs: result.durationMs,
        githubApiCallsTotal: result.githubApiCallsTotal,
        failureLog: result.failureLog,
      };
      await generateReport(dbPath, reportPath, 'pretty-json', pipelineMeta);
      await generateReport(dbPath, reportPath, 'markdown', pipelineMeta);

      await closePrisma();
      process.exit(EXIT_SUCCESS);
    } catch (error) {
      handleCliError(error);
    }
  });

program
  .command('report')
  .description('Generate/regenerate report.json from existing database')
  .option('--db <path>', 'SQLite DB path', './output/analysis.db')
  .option('--output <file>', 'Output file', './output/report.json')
  .option(
    '--format <fmt>',
    'Output format: json | pretty-json | markdown | html | csv-summary',
    'json',
  )
  .action(async (opts: Record<string, unknown>) => {
    try {
      const parsed = reportArgsSchema.parse({
        db: opts['db'],
        output: opts['output'],
        format: opts['format'],
      });

      await generateReport(parsed.db, parsed.output, parsed.format);
      await closePrisma();
      process.exit(EXIT_SUCCESS);
    } catch (error) {
      handleCliError(error);
    }
  });

program
  .command('export')
  .description('Export database tables to CSV')
  .option('--db <path>', 'SQLite DB path', './output/analysis.db')
  .option('--output-dir <path>', 'Output directory', './output')
  .option('--tables <list>', 'Comma-separated table names', 'all')
  .action(async (opts: Record<string, unknown>) => {
    try {
      const parsed = exportArgsSchema.parse({
        db: opts['db'],
        outputDir: opts['outputDir'],
        tables: opts['tables'] ?? 'all',
      });

      await exportToCsv(parsed.db, parsed.outputDir, parsed.tables);
      await closePrisma();
      process.exit(EXIT_SUCCESS);
    } catch (error) {
      handleCliError(error);
    }
  });

program.parse(process.argv);
