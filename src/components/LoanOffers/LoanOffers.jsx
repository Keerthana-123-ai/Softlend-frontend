import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useDebounce } from '../../hooks/useDebounce';
import { SEARCH_DEBOUNCE_MS } from '../../utils/constants';
import { formatCurrency } from '../../utils/formatters';
import { canAccessLoanOffers } from '../../utils/scoreHelpers';
import { useCreditContext } from '../../context/useCreditContext';
import EmptyState from '../common/EmptyState/EmptyState';
import AcceptOfferModal from '../AcceptOfferModal/AcceptOfferModal';
import styles from './LoanOffers.module.css';

const getInitials = (lender) =>
  lender
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

const STATUS_OPTIONS = ['all', 'active', 'inactive'];
const AMOUNT_RANGES = [
  { label: 'All amounts', min: 0, max: Infinity },
  { label: 'Up to ₹3L', min: 0, max: 300000 },
  { label: '₹3L – ₹5L', min: 300000, max: 500000 },
  { label: 'Above ₹5L', min: 500000, max: Infinity },
];

export default function LoanOffers({ offers }) {
  const { effectiveScore } = useCreditContext();
  const hasAccess = canAccessLoanOffers(effectiveScore);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('active');
  const [amountRangeIndex, setAmountRangeIndex] = useState(0);
  const [selectedOffer, setSelectedOffer] = useState(null);
  const [acceptedOffers, setAcceptedOffers] = useState([]);
  const [chatOpen, setChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState([
    {
      sender: 'bot',
      text: 'Hi! I am Softlend Support. Ask me about loan offers, eligibility, or how to improve your score.'
    }
  ]);

  const debouncedSearch = useDebounce(search, SEARCH_DEBOUNCE_MS);
  const isSearching = search !== debouncedSearch;

  const filteredOffers = useMemo(() => {
    const range = AMOUNT_RANGES[amountRangeIndex];
    const query = debouncedSearch.trim().toLowerCase();

    return offers.filter((offer) => {
      const matchesSearch =
        !query ||
        offer.lender.toLowerCase().includes(query) ||
        offer.id.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === 'all' || offer.status === statusFilter;

      const matchesAmount =
        offer.amount >= range.min && offer.amount < range.max;

      const meetsScore = effectiveScore >= offer.min_score_required;

      return matchesSearch && matchesStatus && matchesAmount && meetsScore;
    });
  }, [offers, debouncedSearch, statusFilter, amountRangeIndex, effectiveScore]);

  const handleAccept = (offer) => {
    setAcceptedOffers((prev) =>
      prev.some((o) => o.id === offer.id) ? prev : [...prev, offer]
    );
    setSelectedOffer(null);
  };

  const clearFilters = () => {
    setSearch('');
    setStatusFilter('active');
    setAmountRangeIndex(0);
  };

  if (!hasAccess) {
    return (
      <div className={styles.locked}>
        <div className={styles.lockIcon} aria-hidden="true">
          🔒
        </div>
        <h2>Loan Offers Locked</h2>
        <p>
          Your current score is <strong>{effectiveScore}</strong>. You need a minimum
          score of <strong>650</strong> to view loan offers.
        </p>
        <p className={styles.lockedHint}>
          Complete the improvement plan or use the Score Simulator to see how you can
          qualify.
        </p>
        <div className={styles.lockedActions}>
          <Link to="/" className={styles.primaryBtn}>
            View Improvement Plan
          </Link>
          <Link to="/simulator" className={styles.secondaryBtn}>
            Open Score Simulator
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.offers}>
      <header className={styles.header}>
        <div>
          <h2 className={styles.title}>Loan Offers</h2>
          <p className={styles.subtitle}>
            Personalized offers based on your score of {effectiveScore}
          </p>
        </div>
        {acceptedOffers.length > 0 && (
          <span className={styles.acceptedBadge}>
            {acceptedOffers.length} offer{acceptedOffers.length > 1 ? 's' : ''} accepted
          </span>
        )}
      </header>

      <div className={styles.filters}>
        <form className={styles.searchForm} onSubmit={(e) => e.preventDefault()}>
          <div className={styles.searchWrapper}>
            <input
              type="search"
              placeholder="Search by lender or offer ID…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className={styles.searchInput}
              aria-label="Search loan offers"
            />
            <button type="button" className={styles.searchButton} onClick={() => setSearch(search.trim())}>
              Search
            </button>
            {isSearching && <span className={styles.searchingHint}>Searching…</span>}
          </div>
        </form>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className={styles.select}
          aria-label="Filter by status"
        >
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {s === 'all' ? 'All statuses' : s.charAt(0).toUpperCase() + s.slice(1)}
            </option>
          ))}
        </select>

        <select
          value={amountRangeIndex}
          onChange={(e) => setAmountRangeIndex(Number(e.target.value))}
          className={styles.select}
          aria-label="Filter by amount"
        >
          {AMOUNT_RANGES.map((range, i) => (
            <option key={range.label} value={i}>
              {range.label}
            </option>
          ))}
        </select>
      </div>

      {filteredOffers.length === 0 ? (
        <EmptyState
          title="No matching offers"
          message="No loan offers match your current search and filters, or your score may not meet lender requirements."
          action={
            <button type="button" className={styles.clearBtn} onClick={clearFilters}>
              Clear filters
            </button>
          }
        />
      ) : (
        <div className={styles.grid}>
          {filteredOffers.map((offer) => {
            const isAccepted = acceptedOffers.some((o) => o.id === offer.id);
            return (
              <motion.article
                key={offer.id}
                className={styles.card}
                whileHover={{ y: -4 }}
                transition={{ type: 'spring', stiffness: 220, damping: 18 }}
              >
                <div className={styles.cardTop}>
                  <div className={styles.logoMark}>{getInitials(offer.lender)}</div>
                  <div>
                    <h3>{offer.lender}</h3>
                    <span className={styles.offerMeta}>{offer.id}</span>
                  </div>
                </div>

                <div className={styles.offerSummary}>
                  <div>
                    <p className={styles.offerAmount}>{formatCurrency(offer.amount)}</p>
                    <p className={styles.offerLabel}>Loan amount</p>
                  </div>
                  <div className={styles.badges}>
                    <span className={styles.interestBadge}>{offer.interest_rate}% p.a.</span>
                    <span className={styles.eligibilityBadge}>
                      Min {offer.min_score_required}
                    </span>
                  </div>
                </div>

                <dl className={styles.details}>
                  <div>
                    <dt>Tenure</dt>
                    <dd>{offer.tenure_months} months</dd>
                  </div>
                  <div>
                    <dt>EMI</dt>
                    <dd>{formatCurrency(offer.emi)}/mo</dd>
                  </div>
                  <div>
                    <dt>Processing fee</dt>
                    <dd>{formatCurrency(offer.processing_fee)}</dd>
                  </div>
                </dl>

                <div className={styles.cardActions}>
                  <button
                    type="button"
                    className={styles.detailsBtn}
                    onClick={() => setSelectedOffer(offer)}
                  >
                    View details
                  </button>
                  {isAccepted ? (
                    <span className={styles.acceptedLabel}>✓ Accepted</span>
                  ) : (
                    <button
                      type="button"
                      className={styles.acceptBtn}
                      onClick={() => setSelectedOffer(offer)}
                    >
                      Accept
                    </button>
                  )}
                </div>
              </motion.article>
            );
          })}
        </div>
      )}

      {selectedOffer && (
        <AcceptOfferModal
          offer={selectedOffer}
          onClose={() => setSelectedOffer(null)}
          onConfirm={() => handleAccept(selectedOffer)}
        />
      )}
    </div>
  );
}
