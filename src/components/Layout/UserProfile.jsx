import React, { useRef, useState, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import styles from './UserProfile.module.css';

export default function UserProfile({ userName = 'Keerthana', theme, toggleTheme }) {
  const [open, setOpen] = useState(false);
  const [dropdownStyles, setDropdownStyles] = useState({});
  const rootRef = useRef(null);
  const buttonRef = useRef(null);
  const portalRef = useRef(null);
  const navigate = useNavigate();

  const calculatePosition = useCallback(() => {
    const button = buttonRef.current;
    if (!button) return;

    const rect = button.getBoundingClientRect();
    const minWidth = 280;
    const viewportWidth = Math.max(window.innerWidth, document.documentElement.clientWidth);
    const left = Math.min(
      Math.max(12, rect.left + window.scrollX),
      viewportWidth - minWidth - 12 + window.scrollX
    );

    setDropdownStyles({
      position: 'absolute',
      top: `${rect.bottom + window.scrollY + 8}px`,
      left: `${left}px`,
      minWidth: `${minWidth}px`,
      width: 'auto',
      maxWidth: 'calc(100vw - 24px)',
    });
  }, []);

  useEffect(() => {
    if (!open) return;
    calculatePosition();

    function handleResize() {
      calculatePosition();
    }

    window.addEventListener('resize', handleResize);
    window.addEventListener('scroll', handleResize, true);
    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('scroll', handleResize, true);
    };
  }, [open, calculatePosition]);

  useEffect(() => {
    function handleClickOutside(e) {
      const root = rootRef.current;
      const portal = portalRef.current;
      if (
        root && !root.contains(e.target) &&
        portal && !portal.contains(e.target)
      ) {
        setOpen(false);
      }
    }

    if (open) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [open]);

  const handleLogout = () => {
    localStorage.removeItem('softlend-auth');
    navigate('/login', { replace: true });
    setOpen(false);
  };

  const handleNavigate = (path) => {
    navigate(path);
    setOpen(false);
  };

  const initials = userName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase();

  const dropdown = open ? createPortal(
    <div ref={portalRef} className={styles.portalDropdown} style={dropdownStyles}>
      <div className={styles.dropdownContent}>
        <div className={styles.dropdownHeader}>
          <div className={styles.avatarLarge}>{initials}</div>
          <div>
            <div className={styles.dropdownName}>{userName}</div>
            <div className={styles.dropdownMeta}>Credit Member</div>
          </div>
        </div>

        <hr className={styles.divider} />

        <button className={styles.menuItem} onClick={() => handleNavigate('/profile')}>
          <span className={styles.menuIcon}>👤</span>
          <span className={styles.menuLabel}>My Profile</span>
          <span className={styles.menuCue}>→</span>
        </button>
        <button className={styles.menuItem} onClick={() => handleNavigate('/')}>
          <span className={styles.menuIcon}>📊</span>
          <span className={styles.menuLabel}>Credit Report</span>
          <span className={styles.menuCue}>→</span>
        </button>
        <button className={styles.menuItem} onClick={() => handleNavigate('/settings')}>
          <span className={styles.menuIcon}>⚙️</span>
          <span className={styles.menuLabel}>Settings</span>
          <span className={styles.menuCue}>→</span>
        </button>
        <button className={styles.menuItem} onClick={() => handleNavigate('/support')}>
          <span className={styles.menuIcon}>❓</span>
          <span className={styles.menuLabel}>Help & Support</span>
          <span className={styles.menuCue}>→</span>
        </button>

        <div className={styles.themeToggle}>
          <span>🌙 Dark Mode</span>
          <button
            className={`${styles.toggleSwitch} ${theme === 'dark' ? styles.active : ''}`}
            onClick={toggleTheme}
            aria-label="Toggle dark mode"
          >
            <span className={styles.toggleSlider} />
          </button>
        </div>

        <hr className={styles.divider} />

        <button className={`${styles.menuItem} ${styles.logout}`} onClick={handleLogout}>
          <span>🚪</span> Logout
        </button>
      </div>
    </div>,
    document.body
  ) : null;

  return (
    <div ref={rootRef} className={styles.root}>
      <button
        className={styles.notificationBell}
        aria-label="Notifications"
        onClick={() => setOpen(false)}
      >
        🔔
      </button>

      <button
        ref={buttonRef}
        className={styles.profileButton}
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label="User menu"
      >
        <div className={styles.avatar}>{initials}</div>
        <span className={styles.userName}>{userName.split(' ')[0]}</span>
        <span className={`${styles.chevron} ${open ? styles.open : ''}`}>▼</span>
      </button>

      {dropdown}
    </div>
  );
}
