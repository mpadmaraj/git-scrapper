import pLimit from 'p-limit';
import cliProgress from 'cli-progress';
import type { AnalysisOptions } from '../types';
import { config } from '../config';
import { GitHubClient } from '../lib/github-client';
import { RateLimiter } from '../lib/rate-limiter';
import { getPrisma } from '../lib/prisma';
import { logger } from '../lib/logger';
import { RepositoryRepository } from '../repositories/repository.repo';
import { SkippedRepoError } from '../types/errors';
import { ingestRepository } from './ingestion';
import { enrichRepository } from './enrichment';
import { initPipelineDeps, resetPipelineDeps } from './deps';

export interface PipelineResult {
  totalProcessed: number;
  totalFailed: number;
  totalSkipped: number;
  durationMs: number;
  githubApiCallsTotal: number;
  failureLog: Array<{ fullName: string; error: string }>;
  skippedLog: Array<{ fullName: string; reason: string }>;
}

function errorMessage(err: unknown): string {
  if (err instanceof Error) {
    return err.message;
  }
  return String(err);
}

async function filterForResume(
  repos: string[],
  resume: boolean,
): Promise<string[]> {
  if (!resume) {
    return repos;
  }

  const prisma = getPrisma();
  const repoRepo = new RepositoryRepository(prisma);
  const filtered: string[] = [];

  for (const fullName of repos) {
    const existing = await repoRepo.findByFullName(fullName);
    if (existing?.status === 'COMPLETED') {
      continue;
    }
    filtered.push(fullName);
  }

  return filtered;
}

/** Prefetching size for more than this many repos blocks analysis for hours. */
const MAX_REPOS_TO_SORT_BY_SIZE = 500;

async function sortQueueByRepoSize(
  queue: string[],
  client: GitHubClient,
): Promise<string[]> {
  const sized: Array<{ fullName: string; sizeKb: number }> = [];

  logger.info({ total: queue.length }, 'pipeline.sorting_by_size.started');

  for (let i = 0; i < queue.length; i++) {
    const fullName = queue[i]!;
    const [owner, repo] = fullName.split('/');
    if (!owner || !repo) {
      continue;
    }
    try {
      const meta = await client.getRepo(owner, repo);
      sized.push({ fullName, sizeKb: meta.sizeKb });
    } catch {
      sized.push({ fullName, sizeKb: Number.MAX_SAFE_INTEGER });
    }

    if ((i + 1) % 100 === 0 || i + 1 === queue.length) {
      logger.info(
        { prefetched: i + 1, total: queue.length },
        'pipeline.sorting_by_size.progress',
      );
    }
  }

  sized.sort((a, b) => a.sizeKb - b.sizeKb);
  logger.info(
    {
      smallest: sized[0]?.sizeKb,
      largest: sized[sized.length - 1]?.sizeKb,
      count: sized.length,
    },
    'pipeline.queue_sorted_by_size',
  );
  return sized.map((entry) => entry.fullName);
}

async function processRepo(
  fullName: string,
  options: AnalysisOptions,
): Promise<void> {
  const ingestionResult = await ingestRepository(fullName, options);
  await enrichRepository(ingestionResult, options);
}

export async function runPipeline(
  repos: string[],
  options: AnalysisOptions,
): Promise<PipelineResult> {
  const start = Date.now();
  const failureLog: Array<{ fullName: string; error: string }> = [];
  const skippedLog: Array<{ fullName: string; reason: string }> = [];
  const rateLimiter = new RateLimiter();
  const client = new GitHubClient({
    token: config.GITHUB_TOKEN,
    rateLimiter,
  });

  initPipelineDeps(client);

  const prisma = getPrisma();
  const repoRepo = new RepositoryRepository(prisma);

  let queue = await filterForResume(repos, options.resume);
  if (options.preferSmallRepos && queue.length > MAX_REPOS_TO_SORT_BY_SIZE) {
    logger.warn(
      {
        queueLength: queue.length,
        max: MAX_REPOS_TO_SORT_BY_SIZE,
      },
      'prefer-small-repos skipped — prefetching sizes for this many repos would take hours; use --max-files-per-repo instead',
    );
  } else if (options.preferSmallRepos && queue.length > 1) {
    queue = await sortQueueByRepoSize(queue, client);
  }
  const limit = pLimit(options.batchSize);

  const bar = new cliProgress.SingleBar(
    {
      format: 'Analyzing [{bar}] {value}/{total} repos | ETA: {eta}s',
      clearOnComplete: false,
      hideCursor: true,
    },
    cliProgress.Presets.shades_classic,
  );

  bar.start(queue.length, 0);

  let totalProcessed = 0;
  let totalFailed = 0;
  let totalSkipped = 0;

  const tasks = queue.map((fullName) =>
    limit(async () => {
      try {
        await processRepo(fullName, options);
        totalProcessed++;
      } catch (err) {
        const message = errorMessage(err);
        if (err instanceof SkippedRepoError) {
          totalSkipped++;
          skippedLog.push({ fullName, reason: message });
          logger.info({ repoFullName: fullName, reason: message }, 'repository.skipped');
        } else {
          totalFailed++;
          failureLog.push({ fullName, error: message });

          const existing = await repoRepo.findByFullName(fullName);
          if (existing) {
            await repoRepo.setStatus(existing.id, 'FAILED');
          }

          logger.warn(
            { repoFullName: fullName, error: message },
            'repository.ingestion.failed',
          );
        }
      } finally {
        bar.increment();
      }
    }),
  );

  await Promise.all(tasks);
  bar.stop();

  resetPipelineDeps();

  const durationMs = Date.now() - start;

  logger.info(
    {
      totalAnalyzed: totalProcessed,
      totalFailed,
      totalSkipped,
      durationMs,
    },
    'pipeline.completed',
  );

  return {
    totalProcessed,
    totalFailed,
    totalSkipped,
    durationMs,
    githubApiCallsTotal: client.apiCallCount,
    failureLog,
    skippedLog,
  };
}
