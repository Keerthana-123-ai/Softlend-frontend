import { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import { getScoreBand } from '../../utils/scoreHelpers';
import styles from './ScoreGauge.module.css';

export default function ScoreGauge({ score, label = 'CIBIL Score' }) {
  const band = getScoreBand(score);
  const percentage = Math.min(100, Math.max(0, ((score - 300) / 600) * 100));

  // animate percent using motion value + spring for smooth 60fps animation
  const percentMV = useMotionValue(0);
  const spring = useSpring(percentMV, { stiffness: 90, damping: 16 });
  const [animatedScore, setAnimatedScore] = useState(0);
  const [animatedPercent, setAnimatedPercent] = useState(0);

  useEffect(() => {
    percentMV.set(0);
    percentMV.set(percentage);
  }, [percentage]);

  useEffect(() => {
    const unsub = spring.on('change', (v) => {
      setAnimatedPercent(Math.max(0, Math.min(100, Math.round(v * 100) / 100)));
      const currentScore = Math.round(300 + (v / 100) * 600);
      setAnimatedScore(currentScore);
    });
    return () => unsub();
  }, [spring]);

  return (
    <div className={styles.gauge}>
      <div
        className={styles.ring}
        style={{
          background: `conic-gradient(${band.color} ${animatedPercent * 3.6}deg, #e2e8f0 0deg)`,
        }}
      >
        <div className={styles.inner}>
          <motion.span className={styles.score} aria-live="polite">
            {animatedScore}
          </motion.span>
          <span className={styles.label}>{label}</span>
        </div>
      </div>
      <span className={styles.band} style={{ color: band.color }}>
        {band.label}
      </span>
    </div>
  );
}
