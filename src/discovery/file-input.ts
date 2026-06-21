import { readFile } from 'fs/promises';
import { resolve, relative } from 'path';
import { access } from 'fs/promises';
import { IoError } from '../types/errors';

const REPO_NAME_PATTERN = /^[a-zA-Z0-9._-]+\/[a-zA-Z0-9._-]+$/;

function assertPathWithinCwd(filePath: string): string {
  const abs = resolve(process.cwd(), filePath);
  if (relative(process.cwd(), abs).startsWith('..')) {
    throw new IoError(`Path "${filePath}" resolves outside the current working directory`);
  }
  return abs;
}

export async function discoverFromFile(filePath: string): Promise<string[]> {
  const absPath = assertPathWithinCwd(filePath);

  try {
    await access(absPath);
  } catch {
    throw new IoError(`Input file not found: ${absPath}`);
  }

  const content = await readFile(absPath, 'utf-8');
  const seen = new Set<string>();
  const repos: string[] = [];

  for (const line of content.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) {
      continue;
    }

    if (!REPO_NAME_PATTERN.test(trimmed)) {
      continue;
    }

    if (!seen.has(trimmed)) {
      seen.add(trimmed);
      repos.push(trimmed);
    }
  }

  return repos;
}
