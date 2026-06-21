import {
  computeCommitsPerMonth,
  computeFileAgeMonths,
  computeMaintenanceRatio,
  monthsBetween,
} from '../maintenance';

describe('file-age rate helpers', () => {
  it('computes months between dates', () => {
    const earlier = new Date('2024-01-15T00:00:00.000Z');
    const later = new Date('2024-07-15T00:00:00.000Z');
    expect(monthsBetween(earlier, later)).toBe(6);
  });

  it('uses minimum 1 month for file age', () => {
    const created = new Date('2026-06-01T00:00:00.000Z');
    const now = new Date('2026-06-10T00:00:00.000Z');
    expect(computeFileAgeMonths(created, now)).toBe(1);
  });

  it('computes commits per month from file age', () => {
    expect(computeCommitsPerMonth(6, 12)).toBe(0.5);
    expect(computeMaintenanceRatio(3, 3)).toBe(1);
  });
});
