import { useContext } from 'react';
import { CreditContext } from './creditContext';

export function useCreditContext() {
  const ctx = useContext(CreditContext);
  if (!ctx) {
    throw new Error('useCreditContext must be used within CreditProvider');
  }
  return ctx;
}
