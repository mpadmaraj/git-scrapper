import { PrismaClient } from '@prisma/client';
import { execSync } from 'child_process';
import { existsSync, mkdirSync } from 'fs';
import { resolve } from 'path';
import { setTimeout as sleep } from 'timers/promises';
import { IoError } from '../types/errors';
import { logger } from './logger';

let _prisma: PrismaClient | undefined;
let _currentDbUrl: string | undefined;

/** Prisma resolves relative `file:` paths from the schema directory (`prisma/`), not cwd. */
export function resolveDatabaseUrl(url: string): string {
  if (!url.startsWith('file:')) {
    return url;
  }
  const withoutScheme = url.slice('file:'.length);
  const qIndex = withoutScheme.indexOf('?');
  const pathPart = qIndex >= 0 ? withoutScheme.slice(0, qIndex) : withoutScheme;
  const query = qIndex >= 0 ? withoutScheme.slice(qIndex) : '';
  if (!pathPart || pathPart.startsWith('/')) {
    return url;
  }
  return `file:${resolve(process.cwd(), pathPart)}${query}`;
}

export function getPrisma(): PrismaClient {
  const dbUrl = resolveDatabaseUrl(
    process.env['DATABASE_URL'] ?? 'file:./output/analysis.db',
  );
  if (!_prisma || _currentDbUrl !== dbUrl) {
    if (_prisma) {
      void _prisma.$disconnect();
    }
    _prisma = new PrismaClient({
      datasources: { db: { url: dbUrl } },
    });
    _currentDbUrl = dbUrl;
  }
  return _prisma;
}

export async function initializePrisma(): Promise<PrismaClient> {
  const prisma = getPrisma();
  // SQLite PRAGMA assignments return result rows — always use $queryRaw, never $executeRaw
  await prisma.$queryRawUnsafe('PRAGMA busy_timeout = 30000');
  await prisma.$queryRawUnsafe('PRAGMA journal_mode = WAL');
  await prisma.$queryRawUnsafe('PRAGMA foreign_keys = ON');
  await prisma.$queryRawUnsafe('PRAGMA synchronous = NORMAL');
  logger.debug('Prisma initialized with WAL mode and foreign keys enabled');
  return prisma;
}

function isDatabaseUpToDate(resolvedDbUrl: string): boolean {
  try {
    const output = execSync('npx prisma migrate status', {
      env: { ...process.env, DATABASE_URL: resolvedDbUrl },
      encoding: 'utf8',
      stdio: ['pipe', 'pipe', 'pipe'],
    });
    return output.includes('Database schema is up to date');
  } catch {
    return false;
  }
}

function commandErrorText(error: unknown): string {
  if (!error || typeof error !== 'object') {
    return String(error);
  }
  const parts: string[] = [];
  if ('message' in error) {
    parts.push(String(error.message));
  }
  if ('stderr' in error) {
    parts.push(String(error.stderr));
  }
  if ('stdout' in error) {
    parts.push(String(error.stdout));
  }
  return parts.join('\n');
}

function isDatabaseLockedError(error: unknown): boolean {
  return commandErrorText(error).includes('database is locked');
}

async function runMigrateDeploy(resolvedDbUrl: string, maxAttempts = 5): Promise<void> {
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const output = execSync('npx prisma migrate deploy', {
        env: { ...process.env, DATABASE_URL: resolvedDbUrl },
        encoding: 'utf8',
        stdio: ['inherit', 'pipe', 'pipe'],
      });
      if (output.trim().length > 0) {
        process.stdout.write(output);
      }
      return;
    } catch (error) {
      const stderr =
        error && typeof error === 'object' && 'stderr' in error
          ? String(error.stderr)
          : '';
      if (stderr.trim().length > 0) {
        process.stderr.write(stderr);
      }
      if (!isDatabaseLockedError(error) || attempt === maxAttempts) {
        throw error;
      }
      const delayMs = attempt * 1000;
      logger.warn({ attempt, delayMs }, 'database.locked.retrying migrate deploy');
      await sleep(delayMs);
    }
  }
}

export async function ensureDatabase(): Promise<void> {
  const dbUrl = resolveDatabaseUrl(
    process.env['DATABASE_URL'] ?? 'file:./output/analysis.db',
  );
  process.env['DATABASE_URL'] = dbUrl;
  const dbPath = dbUrl.replace(/^file:/, '').split('?')[0] ?? './output/analysis.db';
  const lastSlash = dbPath.lastIndexOf('/');
  const dir = lastSlash > 0 ? dbPath.substring(0, lastSlash) : undefined;
  if (dir && !existsSync(dir)) {
    mkdirSync(dir, { recursive: true });
  }

  await closePrisma();

  if (existsSync(dbPath) && isDatabaseUpToDate(dbUrl)) {
    logger.debug('Database schema is up to date — skipping migrate deploy');
    return;
  }

  try {
    await runMigrateDeploy(dbUrl);
  } catch (error) {
    if (isDatabaseLockedError(error)) {
      throw new IoError(
        'SQLite database is locked. Stop any other running `npm run analyze` processes ' +
          '(or DB viewers using output/analysis.db), then retry.',
      );
    }
    const message = error instanceof Error ? error.message : String(error);
    throw new IoError(`Database migration failed: ${message}`);
  }
}

export async function closePrisma(): Promise<void> {
  if (_prisma) {
    await _prisma.$disconnect();
    _prisma = undefined;
    _currentDbUrl = undefined;
  }
}

export function setDatabaseUrl(dbPath: string): void {
  const raw = dbPath.startsWith('file:') ? dbPath.slice('file:'.length) : dbPath;
  const absolutePath = raw.startsWith('/') ? raw : resolve(process.cwd(), raw);
  const url = `file:${absolutePath}`;
  process.env['DATABASE_URL'] = url.includes('?')
    ? url
    : `${url}?connection_limit=1`;
}
