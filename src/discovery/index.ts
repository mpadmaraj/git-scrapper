import type { AnalysisOptions } from '../types';
import type { GitHubClient } from '../lib/github-client';
import { discoverFromGhArchive } from './gharchive';
import { discoverFromGithubSearch } from './github-search';
import { discoverFromFile } from './file-input';

export async function discoverRepos(
  options: AnalysisOptions,
  client: GitHubClient,
): Promise<string[]> {
  let repos: string[];

  switch (options.discover) {
    case 'gharchive':
      if (!options.dateRange) {
        throw new Error('--date-range is required for gharchive discovery');
      }
      repos = await discoverFromGhArchive(options.dateRange, options.limit);
      break;
    case 'github-search':
      if (!options.query) {
        throw new Error('--query is required for github-search discovery');
      }
      repos = await discoverFromGithubSearch(client, options.query, options.limit);
      break;
    case 'file':
      if (!options.input) {
        throw new Error('--input is required for file discovery');
      }
      repos = await discoverFromFile(options.input);
      break;
    default: {
      const _exhaustive: never = options.discover;
      throw new Error(`Unknown discovery method: ${String(_exhaustive)}`);
    }
  }

  const deduped = Array.from(new Set(repos));
  return deduped.slice(0, options.limit);
}
