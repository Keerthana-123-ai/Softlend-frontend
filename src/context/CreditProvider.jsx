import { useCallback, useMemo, useState } from 'react';
import { CreditContext } from './creditContext';

export function CreditProvider({ customer, scoreFactors, children }) {
  const [simulatedGains, setSimulatedGains] = useState({});

  const toggleSimulatedAction = useCallback(
    (factorName) => {
      setSimulatedGains((prev) => {
        const next = { ...prev };
        if (next[factorName]) {
          delete next[factorName];
        } else {
          const factor = scoreFactors.find((f) => f.factor === factorName);
          if (factor) next[factorName] = factor.estimated_score_gain;
        }
        return next;
      });
    },
    [scoreFactors]
  );

  const resetSimulation = useCallback(() => setSimulatedGains({}), []);

  const simulatedGainTotal = useMemo(
    () => Object.values(simulatedGains).reduce((sum, gain) => sum + gain, 0),
    [simulatedGains]
  );

  const projectedScore = Math.min(900, customer.cibil_score + simulatedGainTotal);
  const effectiveScore = projectedScore;

  const value = useMemo(
    () => ({
      customer,
      scoreFactors,
      simulatedGains,
      toggleSimulatedAction,
      resetSimulation,
      simulatedGainTotal,
      projectedScore,
      effectiveScore,
    }),
    [
      customer,
      scoreFactors,
      simulatedGains,
      toggleSimulatedAction,
      resetSimulation,
      simulatedGainTotal,
      projectedScore,
      effectiveScore,
    ]
  );

  return <CreditContext.Provider value={value}>{children}</CreditContext.Provider>;
}
