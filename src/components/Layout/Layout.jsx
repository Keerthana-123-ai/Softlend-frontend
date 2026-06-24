import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { canAccessLoanOffers } from '../../utils/scoreHelpers';
import { useCreditContext } from '../../context/useCreditContext';
import styles from './Layout.module.css';
import UserProfile from './UserProfile';

export default function Layout({ theme, toggleTheme }) {
  const { customer, effectiveScore } = useCreditContext();
  const location = useLocation();
  const hasLoanAccess = canAccessLoanOffers(effectiveScore);

  return (
    <div className={styles.layout}>
      <header className={styles.header}>
        <div className={styles.brandBlock}>
          <div className={styles.logo} aria-hidden="true">
            <span>S</span>
          </div>
          <div className={styles.brandText}>
            <h1 className={styles.brandName}>Softlend</h1>
            <p className={styles.tagline}>Credit health built for modern borrowers</p>
          </div>
        </div>

        <div className={styles.headerActions}>
          <UserProfile userName={customer.name} theme={theme} toggleTheme={toggleTheme} />
        </div>
      </header>

      <nav className={styles.nav} aria-label="Main navigation">
        <NavLink
          to="/"
          end
          className={({ isActive }) => (isActive ? styles.navLinkActive : styles.navLink)}
        >
          Credit Dashboard
        </NavLink>
        <NavLink
          to="/offers"
          className={({ isActive }) =>
            isActive ? styles.navLinkActive : styles.navLink
          }
        >
          Loan Offers
          {!hasLoanAccess && <span className={styles.lockBadge}>Locked</span>}
        </NavLink>
        <NavLink
          to="/simulator"
          className={({ isActive }) => (isActive ? styles.navLinkActive : styles.navLink)}
        >
          Score Simulator
        </NavLink>
        <NavLink
          to="/emi-calculator"
          className={({ isActive }) => (isActive ? styles.navLinkActive : styles.navLink)}
        >
          EMI Calculator
        </NavLink>
      </nav>

      <main className={styles.main}>
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            style={{ minHeight: '360px' }}
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>

      <footer className={styles.footer}>
        <p>© 2026 Softlend · Frontend Assessment Project</p>
      </footer>
    </div>
  );
}
