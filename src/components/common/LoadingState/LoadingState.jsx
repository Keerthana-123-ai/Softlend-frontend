import styles from './LoadingState.module.css';

export default function LoadingState({ message = 'Loading your credit report…' }) {
  return (
    <div className={styles.container} role="status" aria-live="polite">
      <div className={styles.skeletonCard}>
        <div className={styles.skeletonHeading} />
        <div className={styles.skeletonLine} />
        <div className={styles.skeletonLineShort} />
        <div className={styles.skeletonSection}>
          <div className={styles.skeletonBlock} />
          <div className={styles.skeletonBlock} />
          <div className={styles.skeletonBlock} />
        </div>
      </div>
      <p className={styles.message}>{message}</p>
    </div>
  );
}
