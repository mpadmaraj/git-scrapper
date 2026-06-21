import type { MaintenanceCategory } from '@prisma/client';

export interface ClassifyInput {
  commitCount: number;
  lastModifiedAt: Date | null;
  now: Date;
}

const DORMANT_MONTHS = 18;

export function monthsBetween(earlier: Date, later: Date): number {
  return (
    (later.getFullYear() - earlier.getFullYear()) * 12 +
    (later.getMonth() - earlier.getMonth())
  );
}

/** Months since first commit; minimum 1 to avoid divide-by-zero in rate metrics. */
export function computeFileAgeMonths(fileCreatedAt: Date, now: Date): number {
  return Math.max(1, monthsBetween(fileCreatedAt, now));
}

export function computeCommitsPerMonth(
  commitCount: number,
  fileAgeMonths: number,
): number {
  return commitCount / Math.max(fileAgeMonths, 1);
}

function isDormant(lastModifiedAt: Date | null, now: Date): boolean {
  if (!lastModifiedAt) {
    return true;
  }
  return monthsBetween(lastModifiedAt, now) >= DORMANT_MONTHS;
}

export function classifyMaintenance(input: ClassifyInput): MaintenanceCategory {
  if (isDormant(input.lastModifiedAt, input.now)) {
    return 'DORMANT';
  }

  if (input.commitCount >= 6) {
    return 'ACTIVELY_MAINTAINED';
  }

  if (input.commitCount >= 1) {
    return 'LIGHTLY_MAINTAINED';
  }

  return 'DORMANT';
}

/** Commits per month of file existence (not repository age). */
export function computeMaintenanceRatio(
  commitCount: number,
  fileAgeMonths: number,
): number {
  return computeCommitsPerMonth(commitCount, fileAgeMonths);
}
