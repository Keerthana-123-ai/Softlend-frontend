import { useState } from 'react';
import { motion } from 'framer-motion';
import { Navigate, useNavigate } from 'react-router-dom';
import './Login.css';

const DEMO_USERNAME = 'ravi@softlend.com';
const DEMO_PASSWORD = 'password123';

export default function Login() {
  const navigate = useNavigate();
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState(DEMO_USERNAME);
  const [password, setPassword] = useState(DEMO_PASSWORD);
  const [name, setName] = useState('Keerthana');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isLoggedIn = typeof window !== 'undefined' && localStorage.getItem('softlend-auth') === 'true';

  if (isLoggedIn) {
    return <Navigate to="/" replace />;
  }

  const isRegister = mode === 'register';
  const title = isRegister ? 'Create your account' : 'Softlend Access';
  const buttonLabel = isRegister ? 'Register' : 'Enter Dashboard';
  const promptText = isRegister ? 'Already have an account?' : 'New to Softlend?';
  const promptAction = isRegister ? 'Sign in' : 'Register';

  const handleSubmit = (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    localStorage.setItem('softlend-auth', 'true');
    setTimeout(() => {
      navigate('/', { replace: true });
    }, 180);
  };

  return (
    <motion.div
      className="loginPage"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.55 }}
    >
      <div className="loginBackground">
        <div className="shape shape1" />
        <div className="shape shape2" />
        <div className="shape shape3" />
        <div className="shape shape4" />
      </div>

      <main className="loginShell">
        <motion.div
          className="loginHero"
          animate={{ y: [0, -12, 0] }}
          transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
        >
          <div className="brandIcon">S</div>
          <div className="brandMeta">
            <p className="brandLabel">Softlend</p>
          </div>
        </motion.div>

        <motion.section
          className="loginCard"
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: 'easeOut' }}
        >
          <div className="cardHeader">
            <div className="cardHeading">
              <h1>{title}</h1>
            </div>
            <div className="modeTabs">
              <button
                type="button"
                className={`modeTab ${!isRegister ? 'active' : ''}`}
                onClick={() => setMode('login')}
              >
                Sign in
              </button>
              <button
                type="button"
                className={`modeTab ${isRegister ? 'active' : ''}`}
                onClick={() => setMode('register')}
              >
                Register
              </button>
            </div>
          </div>

          <form className="loginForm" onSubmit={handleSubmit}>
            {isRegister && (
              <>
                <label className="inputLabel" htmlFor="name">
                  Full name
                </label>
                <input
                  id="name"
                  type="text"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  className="loginInput"
                  placeholder="Keerthana"
                  autoComplete="name"
                  required
                />
              </>
            )}

            <label className="inputLabel" htmlFor="email">
              Email address
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="loginInput"
              placeholder="ravi@softlend.com"
              autoComplete="username"
              required
            />

            <label className="inputLabel" htmlFor="password">
              Password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="loginInput"
              placeholder="password123"
              autoComplete={isRegister ? 'new-password' : 'current-password'}
              required
            />

            <motion.button
              type="submit"
              className="loginButton"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.15 }}
              disabled={isSubmitting}
            >
              {buttonLabel}
            </motion.button>
          </form>

          <div className="modeToggle">
            <p>{promptText}</p>
            <button
              type="button"
              className="modeToggleButton"
              onClick={() => setMode(isRegister ? 'login' : 'register')}
            >
              {promptAction}
            </button>
          </div>

          
        </motion.section>
      </main>
    </motion.div>
  );
}
