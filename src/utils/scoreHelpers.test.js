import { describe, it, expect } from 'vitest';
import { canAccessLoanOffers, getPointsToUnlock, getScoreBand } from '../utils/scoreHelpers';

describe('canAccessLoanOffers', () => {
  it('returns false for score below 650', () => {
    expect(canAccessLoanOffers(620)).toBe(false);
    expect(canAccessLoanOffers(649)).toBe(false);
  });

  it('returns true for score 650 and above', () => {
    expect(canAccessLoanOffers(650)).toBe(true);
    expect(canAccessLoanOffers(750)).toBe(true);
  });
});

describe('getPointsToUnlock', () => {
  it('returns points needed to reach 650', () => {
    expect(getPointsToUnlock(620)).toBe(30);
    expect(getPointsToUnlock(650)).toBe(0);
    expect(getPointsToUnlock(700)).toBe(0);
  });
});

describe('getScoreBand', () => {
  it('returns correct band for score ranges', () => {
    expect(getScoreBand(620).label).toBe('Fair');
    expect(getScoreBand(700).label).toBe('Good');
    expect(getScoreBand(800).label).toBe('Excellent');
  });
});
