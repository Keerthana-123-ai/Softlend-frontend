import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useMemo, useState, useEffect, useRef } from 'react';
import { IMPACT_ORDER } from '../../utils/constants';
import { formatDate } from '../../utils/formatters';
import { canAccessLoanOffers, getPointsToUnlock } from '../../utils/scoreHelpers';
import { useCreditContext } from '../../context/useCreditContext';
import ScoreGauge from './ScoreGauge';
import styles from './CreditDashboard.module.css';
import SearchBar from '../common/CSSModuleSearch/SearchBar';

export default function CreditDashboard() {
  const { customer, scoreFactors, effectiveScore } = useCreditContext();
  const [appliedQuery, setAppliedQuery] = useState('');
  // appliedQuery stores the active filter string
  const hasLoanAccess = canAccessLoanOffers(effectiveScore);
  const pointsNeeded = getPointsToUnlock(effectiveScore);
  const scoreTrend = 15;
  const targetScore = 650;
  const progressPercent = Math.min(100, (effectiveScore / targetScore) * 100);

  const sortedFactors = useMemo(
    () => [...scoreFactors].sort((a, b) => IMPACT_ORDER[a.impact] - IMPACT_ORDER[b.impact]),
    [scoreFactors]
  );

  const filteredFactors = useMemo(() => {
    const q = String((appliedQuery || '')).trim().toLowerCase();
    if (!q) return sortedFactors;
    return sortedFactors.filter((f) => {
      return (
        (f.factor && f.factor.toLowerCase().includes(q)) ||
        (f.action && f.action.toLowerCase().includes(q)) ||
        String(f.current_value || '').toLowerCase().includes(q) ||
        String(f.ideal_value || '').toLowerCase().includes(q)
      );
    });
  }, [sortedFactors, appliedQuery]);

  const totalPotentialGain = scoreFactors.reduce(
    (sum, f) => sum + f.estimated_score_gain,
    0
  );

  const [chatOpen, setChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState([
    {
      id: 'bot-1',
      sender: 'bot',
      text: 'Hi there! I’m CreditBot — your personal credit assistant. Ask about score insights, EMI help, or loan eligibility.',
    },
  ]);
  const messagesEndRef = useRef(null);

  const quickActions = [
    'Check Credit Score',
    'Loan Eligibility',
    'EMI Help',
    'Credit Tips',
  ];

  useEffect(() => {
    if (!chatOpen) return;
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, chatOpen]);

  const sendMessage = () => {
    const trimmed = chatInput.trim();
    if (!trimmed) return;
    setChatMessages((prev) => [
      ...prev,
      { id: `user-${Date.now()}`, sender: 'user', text: trimmed },
    ]);
    setChatInput('');
    window.setTimeout(() => {
      setChatMessages((prev) => [
        ...prev,
        {
          id: `bot-${Date.now()}`,
          sender: 'bot',
          text: 'Great question! I’m checking that now. In the meantime, you can use one of the quick actions below.',
        },
      ]);
    }, 450);
  };

  const handleQuickAction = (action) => {
    setChatMessages((prev) => [
      ...prev,
      { id: `user-${Date.now()}`, sender: 'user', text: action },
    ]);
    setChatOpen(true);
    window.setTimeout(() => {
      setChatMessages((prev) => [
        ...prev,
        {
          id: `bot-${Date.now()}`,
          sender: 'bot',
          text:
            action === 'Check Credit Score'
              ? 'Your score is already highlighted in the dashboard. Aim for 650+ to unlock the best offers.'
              : action === 'Loan Eligibility'
              ? 'Loan eligibility is tied to your score and payment history. I can help you understand your next steps.'
              : action === 'EMI Help'
              ? 'EMI help includes options to lower monthly payments and choose the right tenor for your budget.'
              : 'Credit tips help you build a strong score with timely payments and lower credit utilization.',
        },
      ]);
    }, 400);
  };

  const container = {
    hidden: {},
    show: { transition: { staggerChildren: 0.12 } },
  };

  const item = {
    hidden: { opacity: 0, y: 10 },
    show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: 'easeOut' } },
  };

  return (
    <div className={styles.dashboard}>
      <motion.section className={styles.hero} initial="hidden" animate="show" variants={container}>
        <div className={styles.heroContent}>
          <div className={styles.heroHeader}>
            <div>
              <p className={styles.greeting}>Welcome back, {customer.name}</p>
              <h2 className={styles.title}>Your Credit Health Summary</h2>
            </div>
            <span className={styles.updatedBadge}>Last updated {formatDate(customer.score_updated_at)}</span>
          </div>

          <div className={styles.heroScoreRow}>
            <div>
              <p className={styles.heroScoreValue}>{effectiveScore}</p>
              <p className={styles.heroScoreLabel}>CIBIL Score</p>
            </div>
            <div className={styles.heroTrend}>
              <span>+{scoreTrend} this month</span>
            </div>
          </div>

          <div className={styles.progressBar} aria-hidden="true">
            <div
              className={styles.progressFill}
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <p className={styles.progressText}>
            {pointsNeeded > 0
              ? `${pointsNeeded} points away from unlocking offers`
              : 'You’ve unlocked loan offers'}
          </p>
        </div>
        <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5 }}>
          <ScoreGauge score={effectiveScore} />
        </motion.div>
      </motion.section>

      {!hasLoanAccess && (
        <div className={styles.alert} role="status">
          <strong>Loan offers locked.</strong> You need {pointsNeeded} more points to reach
          650 and unlock personalized loan offers.{' '}
          <Link to="/simulator" className={styles.alertLink}>
            Try the Score Simulator →
          </Link>
        </div>
      )}

      {hasLoanAccess && (
        <div className={styles.successBanner} role="status">
          <strong>Congratulations!</strong> Your score qualifies you for loan offers.{' '}
          <Link to="/offers" className={styles.alertLink}>
            Browse offers →
          </Link>
        </div>
      )}

      <motion.section className={styles.summaryGrid} variants={container} initial="hidden" animate="show">
        <motion.article className={styles.summaryCard} variants={item} whileHover={{ y: -4, scale: 1.02 }} whileTap={{ scale: 0.995 }} transition={{ duration: 0.28 }}>
          <span className={styles.summaryLabel}>Issues found</span>
          <span className={styles.summaryValue}>{scoreFactors.length}</span>
        </motion.article>
        <motion.article className={styles.summaryCard} variants={item} whileHover={{ y: -4, scale: 1.02 }} whileTap={{ scale: 0.995 }} transition={{ duration: 0.28 }}>
          <span className={styles.summaryLabel}>Potential gain</span>
          <span className={styles.summaryValue}>+{totalPotentialGain} pts</span>
        </motion.article>
        <motion.article className={styles.summaryCard} variants={item} whileHover={{ y: -4, scale: 1.02 }} whileTap={{ scale: 0.995 }} transition={{ duration: 0.28 }}>
          <span className={styles.summaryLabel}>Target score</span>
          <span className={styles.summaryValue}>650+</span>
        </motion.article>
      </motion.section>

      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <h3>Score Factors</h3>
          <p>What&apos;s affecting your credit score today</p>
        </div>
          <div className="" style={{ marginBottom: '1rem' }}>
            <SearchBar
              items={sortedFactors}
              onSelect={(item) => setAppliedQuery(String(item.factor || ''))}
              onQueryChange={(q) => setAppliedQuery(String(q || ''))}
              placeholder="Search factors or actions"
            />
          </div>
          <motion.div className={styles.factorList} variants={container} initial="hidden" animate="show">
          {filteredFactors.map((factor) => (
            <motion.article key={factor.factor} className={styles.factorCard} variants={item} whileHover={{ y: -4, scale: 1.02 }} whileTap={{ scale: 0.995 }} transition={{ duration: 0.28 }}>
              <div className={styles.factorHeader}>
                <h4>{factor.factor}</h4>
                <span className={`${styles.impact} ${styles[factor.impact]}`}>
                  {factor.impact} impact
                </span>
              </div>
              <div className={styles.factorValues}>
                <div>
                  <span className={styles.valueLabel}>Current</span>
                  <span className={styles.valueCurrent}>{factor.current_value}</span>
                </div>
                <div>
                  <span className={styles.valueLabel}>Ideal</span>
                  <span className={styles.valueIdeal}>{factor.ideal_value}</span>
                </div>
                <div>
                  <span className={styles.valueLabel}>Potential gain</span>
                  <span className={styles.valueGain}>+{factor.estimated_score_gain} pts</span>
                </div>
              </div>
            </motion.article>
          ))}
        </motion.div>
      </section>

      <div className={styles.chatbotShell}>
        <button
          className={styles.chatbotButton}
          type="button"
          aria-label="Open chatbot"
          onClick={() => setChatOpen((v) => !v)}
        >
          <span className={styles.chatbotPulse} />
          <span className={styles.chatbotIcon}>💬</span>
        </button>

        <motion.div
          className={styles.chatbotPanel}
          initial={{ opacity: 0, y: 30, scale: 0.96 }}
          animate={chatOpen ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 30, scale: 0.96 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          style={{ pointerEvents: chatOpen ? 'auto' : 'none' }}
        >
          <div className={styles.chatHeader}>
            <div className={styles.chatAvatar}>🤖</div>
            <div>
              <p className={styles.chatTitle}>CreditBot</p>
              <p className={styles.chatSubtitle}>Ask anything about your score</p>
            </div>
          </div>

          <div className={styles.chatMessages}>
            {chatMessages.map((message) => (
              <div
                key={message.id}
                className={
                  message.sender === 'bot'
                    ? `${styles.chatMessage} ${styles.botMessage}`
                    : `${styles.chatMessage} ${styles.userMessage}`
                }
              >
                {message.text}
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          <div className={styles.quickActions}>
            {quickActions.map((action) => (
              <button
                key={action}
                type="button"
                className={styles.quickAction}
                onClick={() => handleQuickAction(action)}
              >
                {action}
              </button>
            ))}
          </div>

          <div className={styles.chatInputRow}>
            <input
              className={styles.chatInput}
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') sendMessage();
              }}
              placeholder="Send a message..."
              aria-label="Chat input"
            />
            <button
              type="button"
              className={styles.chatSendButton}
              onClick={sendMessage}
            >
              Send
            </button>
          </div>
        </motion.div>
      </div>

      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <h3>Improvement Plan</h3>
          <p>Prioritized actions to boost your score</p>
        </div>
        <motion.ol className={styles.planList} variants={container} initial="hidden" animate="show">
          {sortedFactors.map((factor, index) => (
            <motion.li key={factor.factor} className={styles.planItem} variants={item} whileHover={{ y: -4, scale: 1.02 }} whileTap={{ scale: 0.995 }} transition={{ duration: 0.28 }}>
              <span className={styles.planStep}>{index + 1}</span>
              <div className={styles.planContent}>
                <p className={styles.planAction}>{factor.action}</p>
                <span className={styles.planGain}>
                  Estimated improvement: +{factor.estimated_score_gain} points
                </span>
              </div>
            </motion.li>
          ))}
        </motion.ol>
      </section>
    </div>
  );
}
