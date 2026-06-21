import type { GitHubClient } from '../lib/github-client';
import { ApiError } from '../types/errors';
import { logger } from '../lib/logger';

export async function discoverFromGithubSearch(
  client: GitHubClient,
  query: string,
  limit: number,
): Promise<string[]> {
  try {
    return await client.searchRepositories(query, limit);
  } catch (error) {
    if (error instanceof ApiError && error.statusCode === 401) {
      logger.error({ statusCode: error.statusCode }, 'github-client: Search API auth failure');
      throw error;
    }
    if (
      error instanceof ApiError &&
      error.statusCode === 403 &&
      error.message.toLowerCase().includes('secondary rate limit')
    ) {
      logger.error(
        { statusCode: error.statusCode },
        'github-client: Search API secondary rate limit — wait a few minutes and retry, or use --discover file with a saved repo list',
      );
      throw error;
    }
    if (error instanceof ApiError && error.statusCode === 403) {
      logger.error({ statusCode: error.statusCode }, 'github-client: Search API forbidden');
      throw error;
    }
    throw error;
  }
}
