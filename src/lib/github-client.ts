import { setTimeout as sleep } from 'timers/promises';
import { Octokit } from '@octokit/core';
import { restEndpointMethods } from '@octokit/plugin-rest-endpoint-methods';
import { RequestError } from '@octokit/request-error';

const GitHubOctokit = Octokit.plugin(restEndpointMethods);
import {
  githubCommitSchema,
  githubRepoSchema,
  githubSearchResponseSchema,
  githubTreeResponseSchema,
} from '../schemas/github-api.schema';
import type { FileCommitHistory, RepoMetadata } from '../types';
import { ApiError, RateLimitError, RetryableError } from '../types/errors';
import { logger } from './logger';
import { RateLimiter } from './rate-limiter';

export interface GitHubClientOptions {
  token: string;
  rateLimiter?: RateLimiter;
}

const RETRY_DELAYS_MS = [2000, 4000, 8000];
const MAX_RETRIES = 3;
/** GitHub Search API allows 30 requests/minute — stay under that when paginating. */
const SEARCH_PAGE_DELAY_MS = 2100;
const SECONDARY_RATE_LIMIT_DEFAULT_WAIT_MS = 60_000;

export class GitHubClient {
  private readonly octokit: InstanceType<typeof GitHubOctokit>;
  private readonly rateLimiter: RateLimiter;
  private _apiCallCount = 0;

  constructor(options: GitHubClientOptions) {
    this.octokit = new GitHubOctokit({ auth: options.token });
    this.rateLimiter = options.rateLimiter ?? new RateLimiter();
  }

  get apiCallCount(): number {
    return this._apiCallCount;
  }

  private parseRateLimitReset(headers: Record<string, unknown>): Date {
    const resetHeader = headers['x-ratelimit-reset'];
    if (typeof resetHeader === 'string' || typeof resetHeader === 'number') {
      const resetSeconds = Number(resetHeader);
      if (!Number.isNaN(resetSeconds)) {
        return new Date(resetSeconds * 1000);
      }
    }
    return new Date(Date.now() + 3600 * 1000);
  }

  private isRateLimited(error: RequestError): boolean {
    if (error.status === 429) {
      return true;
    }
    if (error.status === 403) {
      if (this.isSecondaryRateLimit(error)) {
        return false;
      }
      const remaining = error.response?.headers['x-ratelimit-remaining'];
      return String(remaining) === '0';
    }
    return false;
  }

  private isSecondaryRateLimit(error: RequestError): boolean {
    return (
      error.status === 403 &&
      error.message.toLowerCase().includes('secondary rate limit')
    );
  }

  private parseRetryAfterMs(headers: Record<string, unknown>): number {
    const retryAfter = headers['retry-after'];
    if (typeof retryAfter === 'string' || typeof retryAfter === 'number') {
      const seconds = Number(retryAfter);
      if (!Number.isNaN(seconds) && seconds > 0) {
        return seconds * 1000;
      }
    }
    return SECONDARY_RATE_LIMIT_DEFAULT_WAIT_MS;
  }

  private async executeWithRetry<T>(fn: () => Promise<T>): Promise<T> {
    let lastError: unknown;

    for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
      await this.rateLimiter.acquire();

      try {
        const result = await fn();
        this.rateLimiter.recordRequest();
        this._apiCallCount++;
        return result;
      } catch (error) {
        lastError = error;

        if (!(error instanceof RequestError)) {
          throw error;
        }

        if (this.isRateLimited(error)) {
          const resetAt = this.parseRateLimitReset(
            (error.response?.headers ?? {}) as Record<string, unknown>,
          );
          this.rateLimiter.pause(resetAt);
          if (attempt < MAX_RETRIES) {
            await this.rateLimiter.acquire();
            continue;
          }
          throw new RateLimitError(resetAt);
        }

        if (this.isSecondaryRateLimit(error) && attempt < MAX_RETRIES) {
          const delayMs = this.parseRetryAfterMs(
            (error.response?.headers ?? {}) as Record<string, unknown>,
          );
          logger.warn(
            { attempt: attempt + 1, delayMs, message: error.message },
            'github.secondary_rate_limit.retry',
          );
          await sleep(delayMs);
          continue;
        }

        if (
          error.status !== undefined &&
          error.status >= 500 &&
          error.status < 600 &&
          attempt < MAX_RETRIES
        ) {
          const delay = RETRY_DELAYS_MS[attempt] ?? 8000;
          logger.warn(
            { status: error.status, attempt: attempt + 1, delay },
            'github.api.retry',
          );
          await new Promise((resolve) => setTimeout(resolve, delay));
          continue;
        }

        const status = error.status;
        const message = error.message;

        // 403 on file content is common (LFS, size limits) — caller skips the file
        if (status === 403) {
          throw new ApiError(message, status);
        }

        if (status === 401 || status === 404) {
          throw new ApiError(message, status);
        }

        if (status !== undefined && status >= 500 && status < 600) {
          throw new RetryableError(message, status);
        }

        throw new ApiError(message, status);
      }
    }

    throw lastError;
  }

  private computeRepoAgeMonths(createdAt: Date): number {
    const now = new Date();
    const months =
      (now.getFullYear() - createdAt.getFullYear()) * 12 +
      (now.getMonth() - createdAt.getMonth());
    return Math.max(months, 1);
  }

  async getRepo(owner: string, repo: string): Promise<RepoMetadata> {
    const response = await this.executeWithRetry(() =>
      this.octokit.rest.repos.get({ owner, repo }),
    );

    const parsed = githubRepoSchema.parse(response.data);
    const createdAt = new Date(parsed.created_at);

    return {
      githubId: String(parsed.id),
      fullName: parsed.full_name,
      stars: parsed.stargazers_count,
      forks: parsed.forks_count,
      isFork: parsed.fork ?? false,
      parentFullName: parsed.parent?.full_name ?? null,
      primaryLanguage: parsed.language,
      lastCommitAt: parsed.pushed_at ? new Date(parsed.pushed_at) : null,
      sizeKb: parsed.size,
      repoAgeMonths: this.computeRepoAgeMonths(createdAt),
      createdAt,
      defaultBranch: parsed.default_branch,
    };
  }

  async getFileTree(
    owner: string,
    repo: string,
    branch: string,
  ): Promise<string[]> {
    const refResponse = await this.executeWithRetry(() =>
      this.octokit.rest.git.getRef({ owner, repo, ref: `heads/${branch}` }),
    );

    const treeResponse = await this.executeWithRetry(() =>
      this.octokit.rest.git.getTree({
        owner,
        repo,
        tree_sha: refResponse.data.object.sha,
        recursive: '1',
      }),
    );

    const parsed = githubTreeResponseSchema.parse(treeResponse.data);
    return parsed.tree
      .filter((item) => item.type === 'blob')
      .map((item) => item.path);
  }

  async getFileCommits(
    owner: string,
    repo: string,
    filePath: string,
  ): Promise<FileCommitHistory> {
    const allCommits: Array<{ date: Date | null }> = [];
    let page = 1;

    while (true) {
      const response = await this.executeWithRetry(() =>
        this.octokit.rest.repos.listCommits({
          owner,
          repo,
          path: filePath,
          per_page: 100,
          page,
        }),
      );

      if (response.data.length === 0) {
        break;
      }

      for (const raw of response.data) {
        const commit = githubCommitSchema.parse(raw);
        const dateStr =
          commit.commit.committer?.date ?? commit.commit.author?.date ?? null;
        allCommits.push({ date: dateStr ? new Date(dateStr) : null });
      }

      if (response.data.length < 100) {
        break;
      }
      page++;
    }

    const dates = allCommits
      .map((c) => c.date)
      .filter((d): d is Date => d !== null);

    const lastModifiedAt =
      dates.length > 0
        ? new Date(Math.max(...dates.map((d) => d.getTime())))
        : null;

    const fileCreatedAt =
      dates.length > 0
        ? new Date(Math.min(...dates.map((d) => d.getTime())))
        : null;

    return {
      filePath,
      commitCount: allCommits.length,
      fileCreatedAt,
      lastModifiedAt,
    };
  }

  async searchRepositories(query: string, limit: number): Promise<string[]> {
    const results: string[] = [];
    let page = 1;

    while (results.length < limit) {
      const perPage = Math.min(30, limit - results.length);
      const response = await this.executeWithRetry(() =>
        this.octokit.rest.search.repos({
          q: query,
          per_page: perPage,
          page,
        }),
      );

      const parsed = githubSearchResponseSchema.parse(response.data);
      for (const item of parsed.items) {
        if (results.length >= limit) {
          break;
        }
        results.push(item.full_name);
      }

      if (parsed.items.length < perPage) {
        break;
      }
      page++;
      if (results.length < limit) {
        await sleep(SEARCH_PAGE_DELAY_MS);
      }
    }

    return results;
  }

  async getFileContent(
    owner: string,
    repo: string,
    filePath: string,
  ): Promise<string> {
    const response = await this.executeWithRetry(() =>
      this.octokit.rest.repos.getContent({ owner, repo, path: filePath }),
    );

    const data = response.data;
    if (Array.isArray(data) || data.type !== 'file' || !('content' in data)) {
      throw new ApiError(`Path is not a file: ${filePath}`, 404);
    }

    if (data.encoding === 'base64' && typeof data.content === 'string') {
      return Buffer.from(data.content, 'base64').toString('utf-8');
    }

    throw new ApiError(`Unsupported content encoding for ${filePath}`, 422);
  }
}
