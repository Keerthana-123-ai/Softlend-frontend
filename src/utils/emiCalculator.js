/**
 * Calculate monthly EMI using standard reducing-balance formula.
 * EMI = P × r × (1 + r)^n / ((1 + r)^n − 1)
 */
export function calculateEmi(principal, annualRate, tenureMonths) {
  if (principal <= 0 || tenureMonths <= 0) return 0;
  if (annualRate <= 0) return Math.round(principal / tenureMonths);

  const monthlyRate = annualRate / 12 / 100;
  const factor = Math.pow(1 + monthlyRate, tenureMonths);
  const emi = (principal * monthlyRate * factor) / (factor - 1);

  return Math.round(emi);
}

export function calculateTotalPayment(emi, tenureMonths) {
  return emi * tenureMonths;
}

export function calculateTotalInterest(emi, tenureMonths, principal) {
  return Math.max(0, calculateTotalPayment(emi, tenureMonths) - principal);
}
