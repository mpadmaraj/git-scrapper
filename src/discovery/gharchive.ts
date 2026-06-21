import { createGunzip } from 'zlib';
import { Readable } from 'stream';
import { createInterface } from 'readline';
import { ghArchiveRawLineSchema } from '../schemas/gharchive.schema';
import { logger } from '../lib/logger';

const GHARCHIVE_USER_AGENT = 'git-repo-analyzer/0.1.0';

/** Direct GCS bucket — bypasses Cloudflare bot protection on data.gharchive.org. */
const GHARCHIVE_GCS_BASE = 'https://storage.googleapis.com/data.gharchive.org';
const GHARCHIVE_CDN_BASE = 'https://data.gharchive.org';

function buildGhArchiveUrls(date: string, hour: number): string[] {
  const filename = `${date}-${hour}.json.gz`;
  return [
    `${GHARCHIVE_GCS_BASE}/${filename}`,
    `${GHARCHIVE_CDN_BASE}/${filename}`,
  ];
}

async function openGhArchiveStream(date: string, hour: number): Promise<Readable | null> {
  const headers = { 'User-Agent': GHARCHIVE_USER_AGENT };

  for (const url of buildGhArchiveUrls(date, hour)) {
    try {
      const response = await fetch(url, { headers });
      if (response.ok && response.body) {
        if (!url.startsWith(GHARCHIVE_GCS_BASE)) {
          logger.debug({ url }, 'gharchive.cdn.fallback');
        }
        return Readable.fromWeb(response.body as Parameters<typeof Readable.fromWeb>[0]);
      }
      logger.warn({ url, statusCode: response.status }, 'gharchive.download.failed');
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      logger.warn({ url, message }, 'gharchive.download.failed');
    }
  }

  return null;
}

function* iterateHours(start: Date, end: Date): Generator<{ date: string; hour: number }> {
  const current = new Date(start);
  current.setUTCHours(0, 0, 0, 0);
  const endTime = end.getTime();

  while (current.getTime() <= endTime) {
    const date = current.toISOString().slice(0, 10);
    const hour = current.getUTCHours();
    yield { date, hour };
    current.setUTCHours(current.getUTCHours() + 1);
  }
}

async function processHour(
  date: string,
  hour: number,
  repos: Set<string>,
  limit: number,
): Promise<void> {
  const nodeStream = await openGhArchiveStream(date, hour);
  if (!nodeStream) {
    return;
  }

  const gunzip = createGunzip();
  const input = nodeStream.pipe(gunzip);
  let failed = false;

  await new Promise<void>((resolve) => {
    const fail = (message: string): void => {
      if (failed) {
        return;
      }
      failed = true;
      logger.warn({ date, hour, message }, 'gharchive.parse.failed');
      resolve();
    };

    nodeStream.on('error', (err) => fail(err.message));
    gunzip.on('error', (err) => fail(err.message));

    const rl = createInterface({ input, crlfDelay: Infinity });

    void (async () => {
      try {
        for await (const line of rl) {
          if (repos.size >= limit) {
            break;
          }

          try {
            const parsed = JSON.parse(line) as unknown;
            const raw = ghArchiveRawLineSchema.safeParse(parsed);
            if (!raw.success) {
              continue;
            }

            const { type, repo } = raw.data;
            if ((type === 'WatchEvent' || type === 'PushEvent') && repo?.name) {
              repos.add(repo.name);
            }
          } catch {
            // skip malformed lines
          }
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        fail(message);
      } finally {
        resolve();
      }
    })();
  });
}

export async function discoverFromGhArchive(
  dateRange: { start: Date; end: Date },
  limit: number,
): Promise<string[]> {
  const repos = new Set<string>();

  for (const { date, hour } of iterateHours(dateRange.start, dateRange.end)) {
    if (repos.size >= limit) {
      break;
    }
    await processHour(date, hour, repos, limit);
  }

  return Array.from(repos).slice(0, limit);
}
