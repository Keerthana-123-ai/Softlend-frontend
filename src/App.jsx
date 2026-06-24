import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { CreditProvider } from './context/CreditProvider';
import { useCreditData } from './hooks/useCreditData';
import Layout from './components/Layout/Layout';
import CreditDashboard from './components/CreditDashboard/CreditDashboard';
import LoanOffers from './components/LoanOffers/LoanOffers';
import ScoreSimulator from './components/ScoreSimulator/ScoreSimulator';
import EmiCalculator from './components/EmiCalculator/EmiCalculator';
import Profile from './components/Profile/Profile';
import Settings from './components/Settings/Settings';
import Support from './components/Support/Support';
import LoadingState from './components/common/LoadingState/LoadingState';
import ErrorState from './components/common/ErrorState/ErrorState';
import Login from './components/Login/Login';
import ProtectedRoute from './components/Login/ProtectedRoute';
import SplashScreen from './components/SplashScreen/SplashScreen';
import styles from './App.module.css';

function ProtectedRoutes({ theme, toggleTheme, data, loading, error, retry }) {
  if (loading) {
    return (
      <div className={styles.appShell}>
        <LoadingState message="Fetching your credit report…" />
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.appShell}>
        <ErrorState message={error} onRetry={retry} />
      </div>
    );
  }

  if (!data) {
    return (
      <div className={styles.appShell}>
        <ErrorState message="No credit data available." onRetry={retry} />
      </div>
    );
  }

  return (
    <CreditProvider customer={data.customer} scoreFactors={data.score_factors}>
      <Routes>
        <Route element={<ProtectedRoute />}>
          <Route element={<Layout theme={theme} toggleTheme={toggleTheme} />}>
            <Route index element={<CreditDashboard />} />
            <Route path="offers" element={<LoanOffers offers={data.loan_offers} />} />
            <Route path="simulator" element={<ScoreSimulator />} />
            <Route path="emi-calculator" element={<EmiCalculator />} />
            <Route path="profile" element={<Profile />} />
            <Route path="settings" element={<Settings />} />
            <Route path="support" element={<Support />} />
          </Route>
        </Route>
      </Routes>
    </CreditProvider>
  );
}

function AppContent({ theme, toggleTheme }) {
  const { data, loading, error, retry } = useCreditData();

  return (
    <Routes>
      <Route path="login" element={<Login />} />
      <Route path="*" element={
        <ProtectedRoutes
          theme={theme}
          toggleTheme={toggleTheme}
          data={data}
          loading={loading}
          error={error}
          retry={retry}
        />
      } />
    </Routes>
  );
}

export default function App() {
  const [theme, setTheme] = useState(() => {
    if (typeof window === 'undefined') return 'light';
    return localStorage.getItem('theme') || 'light';
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((current) => (current === 'dark' ? 'light' : 'dark'));
  };

  const [showSplash, setShowSplash] = useState(true);

  const handleSplashComplete = () => {
    setShowSplash(false);
  };

  return (
    <BrowserRouter>
      {showSplash ? (
        <SplashScreen onComplete={handleSplashComplete} />
      ) : (
        <AppContent theme={theme} toggleTheme={toggleTheme} />
      )}
    </BrowserRouter>
  );
}
