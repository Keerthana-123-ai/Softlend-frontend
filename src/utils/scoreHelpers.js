import { SCORE_BANDS } from './constants';

export function getScoreBand(score) {
  const band = Object.values(SCORE_BANDS).find(
    (b) => score >= b.min && score <= b.max
  );
  return band ?? SCORE_BANDS.poor;
}

export function canAccessLoanOffers(score) {
  return score >= 650;
}

export function getPointsToUnlock(score) {
  return Math.max(0, 650 - score);
}
