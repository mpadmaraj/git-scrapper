import { setTimeout as sleep } from 'timers/promises';
import { logger } from './logger';

const MAX_REQUESTS_PER_HOUR = 4900;
const WINDOW_MS = 3600 * 1000;
const HEARTBEAT_MS = 5 * 60 * 1000;

export class RateLimiter {
  private requestCount = 0;
  private windowStart: Date = new Date();
  private pausedUntil: Date | null = null;
  private waitingForReset = false;
  private waiters: Array<() => void> = [];

  get requestsUsed(): number {
    return this.requestCount;
  }

  get windowResetAt(): Date {
    return new Date(this.windowStart.getTime() + WINDOW_MS);
  }

  private rollWindowIfNeeded(now: Date): void {
    if (now.getTime() - this.windowStart.getTime() >= WINDOW_MS) {
      this.requestCount = 0;
      this.windowStart = now;
      this.pausedUntil = null;
    }
  }

  private resolveWaiters(): void {
    const waiters = this.waiters;
    this.waiters = [];
    for (const resolve of waiters) {
      resolve();
    }
  }

  private async waitForRateLimitReset(resetAt: Date): Promise<void> {
    const delayMs = resetAt.getTime() - Date.now();
    if (delayMs <= 0) {
      return;
    }

    const minutes = Math.ceil(delayMs / 60_000);
    if (!this.waitingForReset) {
      this.waitingForReset = true;
      logger.warn(
        {
          resetAt: resetAt.toISOString(),
          waitMinutes: minutes,
          requestsUsed: this.requestCount,
        },
        'github.rate_limit.waiting — process is paused until the GitHub API quota resets',
      );
    }

    const deadline = Date.now() + delayMs;
    while (Date.now() < deadline) {
      const remainingMs = deadline - Date.now();
      const chunkMs = Math.min(remainingMs, HEARTBEAT_MS);
      await sleep(chunkMs);
      if (Date.now() < deadline) {
        const remainingMinutes = Math.ceil((deadline - Date.now()) / 60_000);
        logger.info(
          { resetAt: resetAt.toISOString(), waitMinutes: remainingMinutes },
          'github.rate_limit.still_waiting',
        );
      }
    }

    this.waitingForReset = false;
    logger.info(
      { resetAt: resetAt.toISOString() },
      'github.rate_limit.resumed',
    );
  }

  private resetQuota(): void {
    this.requestCount = 0;
    this.windowStart = new Date();
    this.pausedUntil = null;
  }

  async acquire(): Promise<void> {
    while (true) {
      const now = new Date();
      this.rollWindowIfNeeded(now);

      if (this.pausedUntil && now < this.pausedUntil) {
        await this.waitForRateLimitReset(this.pausedUntil);
        this.resetQuota();
        continue;
      }

      if (this.requestCount >= MAX_REQUESTS_PER_HOUR) {
        await this.waitForRateLimitReset(this.windowResetAt);
        this.resetQuota();
        continue;
      }

      return;
    }
  }

  recordRequest(): void {
    this.requestCount++;
  }

  pause(resetAt: Date): void {
    if (!this.pausedUntil || resetAt > this.pausedUntil) {
      this.pausedUntil = resetAt;
    }
  }

  reset(): void {
    this.resetQuota();
    this.waitingForReset = false;
    this.resolveWaiters();
  }
}
