import { useEffect } from 'react';
import styles from './SplashScreen.module.css';

const videoSrc = new URL('../../../9809-221185519_medium.mp4', import.meta.url).href;

export default function SplashScreen({ onComplete }) {
  useEffect(() => {
    const timer = window.setTimeout(onComplete, 3200);
    return () => window.clearTimeout(timer);
  }, [onComplete]);

  return (
    <section className={styles.splashRoot} aria-label="Softlend welcome screen">
      <video
        className={styles.videoBg}
        src={videoSrc}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
      />
      <div className={styles.overlay} />
      <div className={styles.content}>
        <div className={styles.heroCard}>
          <div className={styles.branding}>
            <div className={styles.logoShell}>
              <img src="/favicon.svg" alt="Softlend logo" className={styles.logo} />
            </div>
            <div className={styles.textBlock}>
              <h1 className={styles.title}>Softlend</h1>
              <p className={styles.tagline}>A softer way to manage credit and borrow with confidence.</p>
            </div>
          </div>
          <div className={styles.inviteRow}>
            <p className={styles.inviteText}>Welcome to the future of lending — warm, effortless, and built for you.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
