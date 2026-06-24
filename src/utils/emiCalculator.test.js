import { describe, it, expect } from 'vitest';
import {
  calculateEmi,
  calculateTotalInterest,
  calculateTotalPayment,
} from '../utils/emiCalculator';

describe('calculateEmi', () => {
  it('returns 0 for invalid principal', () => {
    expect(calculateEmi(0, 10, 36)).toBe(0);
  });

  it('returns 0 for invalid tenure', () => {
    expect(calculateEmi(100000, 10, 0)).toBe(0);
  });

  it('calculates EMI without interest as simple division', () => {
    expect(calculateEmi(120000, 0, 12)).toBe(10000);
  });

  it('calculates EMI with interest correctly', () => {
    const emi = calculateEmi(500000, 10.5, 36);
    expect(emi).toBeGreaterThan(16000);
    expect(emi).toBeLessThan(16500);
  });
});

describe('calculateTotalPayment', () => {
  it('multiplies EMI by tenure', () => {
    expect(calculateTotalPayment(10000, 12)).toBe(120000);
  });
});

describe('calculateTotalInterest', () => {
  it('returns difference between total payment and principal', () => {
    expect(calculateTotalInterest(10000, 12, 100000)).toBe(20000);
  });

  it('never returns negative interest', () => {
    expect(calculateTotalInterest(5000, 12, 100000)).toBe(0);
  });
});
