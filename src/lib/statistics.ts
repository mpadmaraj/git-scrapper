import type { StatBucket } from '../schemas/report.schema';

/**
 * Calculates the Wilson score interval for a proportion at 95% confidence.
 *
 * @param successes  Number of observations matching the criterion (integer ≥ 0)
 * @param total      Total number of observations (integer ≥ 0)
 * @returns          { lower, upper } as fractions in [0, 1]
 */
export function calculateWilsonCI(
  successes: number,
  total: number,
): { lower: number; upper: number } {
  if (total === 0) {
    return { lower: 0, upper: 1 };
  }

  const z = 1.96;
  const zSq = z * z;
  const pHat = successes / total;

  const denominator = 1 + zSq / total;
  const center = (pHat + zSq / (2 * total)) / denominator;
  const halfWidth =
    (z / denominator) *
    Math.sqrt((pHat * (1 - pHat)) / total + zSq / (4 * total * total));

  return {
    lower: Math.max(0, center - halfWidth),
    upper: Math.min(1, center + halfWidth),
  };
}

/**
 * Convenience wrapper: returns percentage-rounded CI bounds for report.json output.
 */
export function computeStatBucket(
  successes: number,
  total: number,
  decimals = 2,
): { pct: number; ci95Lower: number; ci95Upper: number } {
  const pct = total === 0 ? 0 : (successes / total) * 100;
  const { lower, upper } = calculateWilsonCI(successes, total);
  const factor = Math.pow(10, decimals);

  return {
    pct: Math.round(pct * factor) / factor,
    ci95Lower: Math.round(lower * 100 * factor) / factor,
    ci95Upper: Math.round(upper * 100 * factor) / factor,
  };
}

/**
 * Build a full StatBucket for a given category count.
 */
export function buildStatBucket(count: number, total: number): StatBucket {
  return {
    count,
    ...computeStatBucket(count, total),
  };
}
