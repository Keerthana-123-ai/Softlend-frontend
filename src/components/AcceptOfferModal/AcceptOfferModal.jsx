import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { formatCurrency } from '../../utils/formatters';
import styles from './AcceptOfferModal.module.css';

export default function AcceptOfferModal({ offer, onClose, onConfirm }) {
  const dialogRef = useRef(null);
  const confirmRef = useRef(null);

  useEffect(() => {
    confirmRef.current?.focus();
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  return (
    <motion.div
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        className={styles.modal}
        ref={dialogRef}
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        transition={{ duration: 0.25, ease: 'easeOut' }}
      >
        <button
          type="button"
          className={styles.closeBtn}
          onClick={onClose}
          aria-label="Close modal"
        >
          ×
        </button>

        <h2 id="modal-title" className={styles.title}>
          Accept Loan Offer
        </h2>
        <p className={styles.subtitle}>
          Review the details before confirming your application with {offer.lender}.
        </p>

        <dl className={styles.summary}>
          <div>
            <dt>Lender</dt>
            <dd>{offer.lender}</dd>
          </div>
          <div>
            <dt>Loan amount</dt>
            <dd>{formatCurrency(offer.amount)}</dd>
          </div>
          <div>
            <dt>Interest rate</dt>
            <dd>{offer.interest_rate}% p.a.</dd>
          </div>
          <div>
            <dt>Tenure</dt>
            <dd>{offer.tenure_months} months</dd>
          </div>
          <div>
            <dt>Monthly EMI</dt>
            <dd>{formatCurrency(offer.emi)}</dd>
          </div>
          <div>
            <dt>Processing fee</dt>
            <dd>{formatCurrency(offer.processing_fee)}</dd>
          </div>
        </dl>

        <p className={styles.disclaimer}>
          By accepting, you agree to proceed with a soft credit inquiry. This is a demo
          application — no real loan will be processed.
        </p>

        <div className={styles.actions}>
          <motion.button type="button" className={styles.cancelBtn} onClick={onClose} whileTap={{ scale: 0.98 }}>
            Cancel
          </motion.button>
          <motion.button
            type="button"
            className={styles.confirmBtn}
            ref={confirmRef}
            onClick={onConfirm}
            whileTap={{ scale: 0.98 }}
          >
            Confirm & Accept
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
}
