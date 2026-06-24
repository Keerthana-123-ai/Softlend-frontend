export const MIN_SCORE_FOR_LOAN_OFFERS = 650;
export const SCORE_FETCH_DELAY_MS = 800;
export const SEARCH_DEBOUNCE_MS = 300;

export const SCORE_BANDS = {
  poor: { min: 0, max: 549, label: 'Poor', color: '#dc2626' },
  fair: { min: 550, max: 649, label: 'Fair', color: '#ea580c' },
  good: { min: 650, max: 749, label: 'Good', color: '#ca8a04' },
  excellent: { min: 750, max: 900, label: 'Excellent', color: '#16a34a' },
};

export const IMPACT_ORDER = { high: 0, medium: 1, low: 2 };
