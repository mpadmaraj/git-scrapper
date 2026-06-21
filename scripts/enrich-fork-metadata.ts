#!/usr/bin/env tsx
/**
 * Backfill GitHub fork metadata (isFork, parentFullName) for repos already in SQLite.
 * Requires GITHUB_TOKEN in environment.
 *
 * Usage:
 *   tsx scripts/enrich-fork-metadata.ts [--limit=N] [--batch-size=N] [--dry-run] [--db=path]
 *
 * Resumable: repos with forkMetadataSyncedAt set are skipped on re-run.
 * Expect ~2h for 8,996 repos (GitHub REST quota ~5,000 req/hr per token).
 */

import 'dotenv/config';
import pLimit from 'p-limit';
import { resolve } from 'path';
import { config } from '../src/config';
import { GitHubClient } from '../src/lib/github-client';
import { RateLimiter } from '../src/lib/rate-limiter';
import {
  closePrisma,
  ensureDatabase,
  getPrisma,
  initializePrisma,
  resolveDatabaseUrl,
  setDatabaseUrl,
} from '../src/lib/prisma';

function parseArg(prefix: string): string | undefined {
  const hit = process.argv.find((a) => a.startsWith(prefix));
  return hit ? hit.slice(prefix.length) : undefined;
}

function formatDuration(ms: number): string {
  if (ms < 60_000) {
    return `${Math.ceil(ms / 1000)}s`;
  }
  const minutes = Math.ceil(ms / 60_000);
  if (minutes < 60) {
    return `${minutes}m`;
  }
  const hours = Math.floor(minutes / 60);
  const rem = minutes % 60;
  return rem > 0 ? `${hours}h ${rem}m` : `${hours}h`;
}

function logProgress(
  processed: number,
  total: number,
  forksFound: number,
  apiCalls: number,
  startedAt: number,
): void {
  const pct = total === 0 ? 100 : (processed / total) * 100;
  const elapsed = Date.now() - startedAt;
  const eta =
    processed > 0 ? formatDuration((elapsed / processed) * (total - processed)) : '?';
  process.stdout.write(
    `\r[fork-enrich] ${processed}/${total} (${pct.toFixed(1)}%) ` +
      `forks=${forksFound} api=${apiCalls} elapsed=${formatDuration(elapsed)} eta=${eta}   `,
  );
}

async function main(): Promise<void> {
  const token = process.env.GITHUB_TOKEN;
  if (!token) {
    console.error('GITHUB_TOKEN is required');
    process.exit(1);
  }

  const dryRun = process.argv.includes('--dry-run');
  const limitRaw = parseArg('--limit=');
  const limit = limitRaw ? Number.parseInt(limitRaw, 10) : undefined;
  const batchRaw = parseArg('--batch-size=');
  const batchSize = batchRaw
    ? Math.min(10, Math.max(1, Number.parseInt(batchRaw, 10)))
    : Math.min(10, config.BATCH_SIZE);
  const dbArg = parseArg('--db=');

  if (dbArg) {
    setDatabaseUrl(resolve(process.cwd(), dbArg));
  }

  const dbUrl = resolveDatabaseUrl(
    process.env['DATABASE_URL'] ?? 'file:./output/analysis.db',
  );
  process.env['DATABASE_URL'] = dbUrl;

  await ensureDatabase();
  await initializePrisma();
  const prisma = getPrisma();

  const completed = await prisma.repository.count({ where: { status: 'COMPLETED' } });
  if (completed === 0) {
    console.error(
      `[ERROR] No COMPLETED repositories in ${dbUrl}. ` +
        'Run `npm run analyze -- --discover file --input <repos.txt>` first, ' +
        'or pass `--db=output/analysis.db` if your corpus lives elsewhere.',
    );
    process.exit(1);
  }

  const alreadySynced = await prisma.repository.count({
    where: { status: 'COMPLETED', forkMetadataSyncedAt: { not: null } },
  });

  const repos = await prisma.repository.findMany({
    where: { status: 'COMPLETED', forkMetadataSyncedAt: null },
    select: { id: true, fullName: true },
    take: limit,
    orderBy: { fullName: 'asc' },
  });

  console.log(`Database: ${dbUrl}`);
  console.log(
    `Enriching fork metadata for ${repos.length} repositories ` +
      `(${alreadySynced}/${completed} already synced; ${completed} completed total).`,
  );
  console.log(
    `Concurrency: ${batchSize}. At ~5,000 GitHub REST calls/hr, ` +
      `${repos.length} repos takes about ${formatDuration((repos.length / 5000) * 3600_000)} wall-clock minimum.`,
  );

  if (repos.length === 0) {
    console.log('Nothing to do — all completed repos already have fork metadata synced.');
    return;
  }

  const client = new GitHubClient({ token, rateLimiter: new RateLimiter() });
  const limiter = pLimit(batchSize);
  let processed = 0;
  let forksFound = 0;
  let skipped = 0;
  const startedAt = Date.now();
  const progressEvery = 25;

  logProgress(processed, repos.length, forksFound, client.apiCallCount, startedAt);

  await Promise.all(
    repos.map((repo) =>
      limiter(async () => {
        const [owner, name] = repo.fullName.split('/');
        if (!owner || !name) {
          skipped++;
          processed++;
          return;
        }

        try {
          const meta = await client.getRepo(owner, name);
          if (meta.isFork || meta.parentFullName) {
            forksFound++;
          }

          if (!dryRun) {
            await prisma.repository.update({
              where: { id: repo.id },
              data: {
                isFork: meta.isFork,
                parentFullName: meta.parentFullName,
                forkMetadataSyncedAt: new Date(),
              },
            });
          }
        } catch (err) {
          skipped++;
          console.warn(`\n  skip ${repo.fullName}:`, (err as Error).message);
        } finally {
          processed++;
          if (processed % progressEvery === 0 || processed === repos.length) {
            logProgress(processed, repos.length, forksFound, client.apiCallCount, startedAt);
          }
        }
      }),
    ),
  );

  process.stdout.write('\n');
  console.log(
    `${dryRun ? '[dry-run] processed' : 'Synced'} ${processed - skipped}/${repos.length} repositories ` +
      `(${forksFound} forks; ${skipped} skipped/errors) in ${formatDuration(Date.now() - startedAt)}`,
  );
  console.log(`GitHub API calls: ${client.apiCallCount}`);
  if (!dryRun) {
    console.log('Next: npm run report   # regenerate report.json with fork-adjusted clone metrics');
  }
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await closePrisma();
  });
