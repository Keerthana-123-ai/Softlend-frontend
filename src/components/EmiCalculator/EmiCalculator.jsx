import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  calculateEmi,
  calculateTotalInterest,
  calculateTotalPayment,
} from '../../utils/emiCalculator';
import { formatCurrency } from '../../utils/formatters';
import styles from './EmiCalculator.module.css';

const DEFAULTS = {
  principal: 500000,
  rate: 10.5,
  tenure: 36,
};

export default function EmiCalculator() {
  const [principal, setPrincipal] = useState(DEFAULTS.principal);
  const [annualRate, setAnnualRate] = useState(DEFAULTS.rate);
  const [tenureMonths, setTenureMonths] = useState(DEFAULTS.tenure);

  const results = useMemo(() => {
    const emi = calculateEmi(principal, annualRate, tenureMonths);
    const totalPayment = calculateTotalPayment(emi, tenureMonths);
    const totalInterest = calculateTotalInterest(emi, tenureMonths, principal);
    return { emi, totalPayment, totalInterest };
  }, [principal, annualRate, tenureMonths]);

  const principalShare = Math.round((principal / results.totalPayment) * 100);
  const interestShare = 100 - principalShare;

  const downloadSchedule = () => {
    const monthlyRate = annualRate / 12 / 100;
    let balance = principal;
    const rows = ['Month,Payment,Principal,Interest,Balance'];

    for (let month = 1; month <= tenureMonths; month += 1) {
      const interest = balance * monthlyRate;
      const principalPaid = results.emi - interest;
      balance = Math.max(0, balance - principalPaid);
      rows.push(
        `${month},${results.emi.toFixed(2)},${principalPaid.toFixed(2)},${interest.toFixed(2)},${balance.toFixed(2)}`
      );
    }

    const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'emi-schedule.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const hasValidInput = principal > 0 && tenureMonths > 0 && annualRate >= 0;

  return (
    <div className={styles.calculator}>
      <header className={styles.header}>
        <h2 className={styles.title}>EMI Calculator</h2>
        <p className={styles.subtitle}>
          Estimate your monthly loan payments before accepting an offer
        </p>
      </header>

      <div className={styles.layout}>
        <section className={styles.inputs}>
          <div className={styles.field}>
            <label htmlFor="principal">
              Loan amount
              <span className={styles.value}>{formatCurrency(principal)}</span>
            </label>
            <input
              id="principal"
              type="range"
              min="50000"
              max="2000000"
              step="10000"
              value={principal}
              onChange={(e) => setPrincipal(Number(e.target.value))}
            />
            <input
              type="number"
              min="1000"
              max="10000000"
              value={principal}
              onChange={(e) => setPrincipal(Math.max(0, Number(e.target.value)))}
              className={styles.numberInput}
              aria-label="Loan amount in rupees"
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="rate">
              Interest rate (p.a.)
              <span className={styles.value}>{annualRate}%</span>
            </label>
            <input
              id="rate"
              type="range"
              min="5"
              max="24"
              step="0.1"
              value={annualRate}
              onChange={(e) => setAnnualRate(Number(e.target.value))}
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="tenure">
              Tenure
              <span className={styles.value}>{tenureMonths} months</span>
            </label>
            <input
              id="tenure"
              type="range"
              min="6"
              max="84"
              step="6"
              value={tenureMonths}
              onChange={(e) => setTenureMonths(Number(e.target.value))}
            />
          </div>
        </section>

        <section className={styles.results} aria-live="polite">
          {!hasValidInput ? (
            <p className={styles.error}>Please enter valid loan parameters.</p>
          ) : (
            <>
              <div className={styles.emiHighlight}>
                <span className={styles.emiLabel}>Monthly EMI</span>
                <span className={styles.emiValue}>{formatCurrency(results.emi)}</span>
              </div>
              <div className={styles.summaryCard}>
                <div className={styles.chartSection}>
                  <div
                    className={styles.pieChart}
                    style={{
                      background: `conic-gradient(var(--color-primary) 0 ${principalShare}%, #c7d2fe ${principalShare}% 100%)`,
                    }}
                  >
                    <div className={styles.pieLabel}>
                      <span>{principalShare}%</span>
                      <small>Principal</small>
                    </div>
                  </div>
                  <div className={styles.chartLegend}>
                    <span>Principal {principalShare}%</span>
                    <span>Interest {interestShare}%</span>
                  </div>
                </div>
                <button
                  type="button"
                  className={styles.downloadBtn}
                  onClick={downloadSchedule}
                >
                  Download EMI schedule
                </button>
              </div>
              <dl className={styles.breakdown}>
                <div>
                  <dt>Principal</dt>
                  <dd>{formatCurrency(principal)}</dd>
                </div>
                <div>
                  <dt>Total interest</dt>
                  <dd>{formatCurrency(results.totalInterest)}</dd>
                </div>
                <div>
                  <dt>Total payment</dt>
                  <dd>{formatCurrency(results.totalPayment)}</dd>
                </div>
              </dl>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
