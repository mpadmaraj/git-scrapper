export class PipelineError extends Error {
  constructor(
    message: string,
    public readonly cause?: unknown,
  ) {
    super(message);
    this.name = 'PipelineError';
  }
}

export class GitHubApiError extends PipelineError {
  constructor(
    message: string,
    public readonly statusCode?: number,
  ) {
    super(message);
    this.name = 'GitHubApiError';
  }
}

export class RateLimitError extends GitHubApiError {
  constructor(public readonly resetAt: Date) {
    super('GitHub API rate limit reached', 429);
    this.name = 'RateLimitError';
  }
}

export class DiscoveryError extends PipelineError {
  constructor(message: string) {
    super(message);
    this.name = 'DiscoveryError';
  }
}

export class ConfigError extends PipelineError {
  constructor(message: string) {
    super(message);
    this.name = 'ConfigError';
  }
}

export class ValidationError extends PipelineError {
  constructor(message: string) {
    super(message);
    this.name = 'ValidationError';
  }
}

export class ApiError extends PipelineError {
  constructor(
    message: string,
    public readonly statusCode?: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export class IoError extends PipelineError {
  constructor(message: string) {
    super(message);
    this.name = 'IoError';
  }
}

export class SkippedRepoError extends PipelineError {
  constructor(message: string) {
    super(message);
    this.name = 'SkippedRepoError';
  }
}

export class RetryableError extends PipelineError {
  constructor(
    message: string,
    public readonly statusCode?: number,
  ) {
    super(message);
    this.name = 'RetryableError';
  }
}
