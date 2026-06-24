import styles from './EmptyState.module.css';

export default function EmptyState({
  title = 'No results found',
  message = 'Try adjusting your search or filters.',
  action,
}) {
  return (
    <div className={styles.container}>
      <div className={styles.icon} aria-hidden="true">
        ∅
      </div>
      <h3 className={styles.title}>{title}</h3>
      <p className={styles.message}>{message}</p>
      {action}
    </div>
  );
}
