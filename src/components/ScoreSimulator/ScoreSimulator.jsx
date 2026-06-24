import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { IMPACT_ORDER } from '../../utils/constants';
import { formatCurrency } from '../../utils/formatters';
import { canAccessLoanOffers } from '../../utils/scoreHelpers';
import { useCreditContext } from '../../context/useCreditContext';
import ScoreGauge from '../CreditDashboard/ScoreGauge';
import styles from './ScoreSimulator.module.css';

export default function ScoreSimulator() {
  const {
    customer,
    scoreFactors,
    simulatedGains,
    toggleSimulatedAction,
    resetSimulation,
    simulatedGainTotal,
    projectedScore,
  } = useCreditContext();

  const sortedFactors = [...scoreFactors].sort(
    (a, b) => IMPACT_ORDER[a.impact] - IMPACT_ORDER[b.impact]
  );

  const projectedDelta = projectedScore - customer.cibil_score;
  const targetScore = 650;
  const progressPercent = Math.min(100, (projectedScore / targetScore) * 100);
  const willUnlockOffers = canAccessLoanOffers(projectedScore);
  const wasLocked = !canAccessLoanOffers(customer.cibil_score);

  return (
    <div className={styles.simulator}>
      <header className={styles.header}>
        <div>
          <h2 className={styles.title}>Score Simulator</h2>
          <p className={styles.subtitle}>
            See how completing improvement actions could change your credit score
          </p>
        </div>
        {simulatedGainTotal > 0 && (
          <button type="button" className={styles.resetBtn} onClick={resetSimulation}>
            Reset simulation
          </button>
        )}
      </header>

      <div className={styles.scoreComparison}>
        <div className={styles.scoreBox}>
          <span className={styles.scoreLabel}>Current score</span>
          <ScoreGauge score={customer.cibil_score} />
        </div>
        <div className={styles.arrow} aria-hidden="true">
          →
        </div>
        <div className={styles.scoreBox}>
          <span className={styles.scoreLabel}>Projected score</span>
          <ScoreGauge score={projectedScore} label="Projected" />
          {simulatedGainTotal > 0 && (
            <span className={styles.gainBadge}>+{simulatedGainTotal} pts</span>
          )}
        </div>
      </div>

      <div className={styles.simulatorOverview}>
        <section className={styles.actions}>
          <h3>Select actions to simulate</h3>
          <motion.ul
            className={styles.actionList}
            initial="hidden"
            animate="show"
            variants={{ hidden: {}, show: { transition: { staggerChildren: 0.06 } } }}
          >
            {sortedFactors.map((factor) => {
              const isSelected = Boolean(simulatedGains[factor.factor]);
              return (
                <motion.li
                  key={factor.factor}
                  variants={{ hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0, transition: { duration: 0.45 } } }}
                >
                  <label className={`${styles.actionItem} ${isSelected ? styles.selected : ''}`}>
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => toggleSimulatedAction(factor.factor)}
                    />
                    <div className={styles.actionContent}>
                      <span className={styles.actionTitle}>{factor.factor}</span>
                      <span className={styles.actionDesc}>{factor.action}</span>
                      <span className={styles.actionGain}>+{factor.estimated_score_gain} points</span>
                    </div>
                  </label>
                </motion.li>
              );
            })}
          </motion.ul>
        </section>

        {willUnlockOffers && (
          <section className={styles.eligibility}>
            <h3>Estimated eligibility at {projectedScore}</h3>
            <p>
              At this score, you could qualify for loans up to{' '}
              <strong>{formatCurrency(500000)}</strong> at approximately{' '}
              <strong>11.5% interest</strong> (based on market averages).
            </p>
          </section>
        )}

      </div>
    </div>
  );
}
