import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Info, Lock, ShoppingBag } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { isAuthenticated, loginDemoUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/profile';
  const checkoutAuthRequired = Boolean(location.state?.checkoutAuthRequired);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [authError, setAuthError] = useState('');

  useEffect(() => {
    if (isAuthenticated) {
      navigate(redirectTo, { replace: true });
    }
  }, [isAuthenticated, navigate, redirectTo]);

  const validate = () => {
    const next = {};
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      next.email = 'Please enter a valid email address.';
    }
    if (!password || password.length < 6) {
      next.password = 'Password must be at least 6 characters.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setAuthError('');
    if (!validate()) return;
    const res = loginDemoUser({ email, password, rememberMe });
    if (!res.ok) {
      setAuthError(res.error);
      return;
    }
    navigate(redirectTo, { replace: true });
  };

  return (
    <div className="auth-wrapper page-enter">
      <div className="auth-card">
        <div style={{ textAlign: 'center', marginBottom: 22 }}>
          <span className="badge badge-purple">
            <Lock size={12} />
            <span>Demo Authentication Flow</span>
          </span>
          <h1 style={{ fontSize: '1.65rem', marginTop: 10 }}>Sign in to Nexora Collective</h1>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginTop: 4 }}>
            Access your saved addresses, checkout, and order tracking.
          </p>
        </div>

        {checkoutAuthRequired && (
          <div className="auth-checkout-banner">
            <ShoppingBag size={17} color="var(--color-primary)" style={{ flexShrink: 0, marginTop: 2 }} />
            <div>
              <strong>Sign in required before checkout:</strong> Your shopping cart is safely
              preserved. Sign in or{' '}
              <Link
                to="/register"
                state={location.state}
                style={{ color: 'var(--color-primary)', fontWeight: 700, textDecoration: 'underline' }}
              >
                create a new demo profile
              </Link>{' '}
              to continue to checkout.
            </div>
          </div>
        )}

        <div
          style={{
            padding: '12px 14px',
            borderRadius: 'var(--radius-sm)',
            backgroundColor: 'var(--bg-secondary)',
            border: '1px solid var(--border-color)',
            fontSize: '0.8rem',
            color: 'var(--text-primary)',
            marginBottom: 20,
            display: 'flex',
            gap: 10,
            alignItems: 'flex-start'
          }}
        >
          <Info size={16} color="var(--color-primary)" style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <strong>Frontend Demo Auth Only:</strong> Profiles and sessions are browser-specific
            (LocalStorage) for demonstration purposes and are not connected to a backend server.
            Passwords are never stored in LocalStorage.
          </div>
        </div>

        {authError && (
          <div
            style={{
              padding: '10px 12px',
              borderRadius: 'var(--radius-sm)',
              backgroundColor: 'var(--danger-soft)',
              color: 'var(--danger)',
              fontSize: '0.84rem',
              fontWeight: 600,
              marginBottom: 16
            }}
          >
            {authError}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="form-group">
            <label className="form-label" htmlFor="login-email">
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              className={`form-input ${errors.email ? 'is-error' : ''}`}
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            {errors.email && <span className="form-error">{errors.email}</span>}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="login-password">
              Password
            </label>
            <div className="password-wrap">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                className={`form-input ${errors.password ? 'is-error' : ''}`}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{ paddingRight: 40 }}
              />
              <button
                type="button"
                className="password-toggle-btn"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
            {errors.password && <span className="form-error">{errors.password}</span>}
          </div>

          <label className="filter-check-label">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
            />
            <span>Remember my demo session on this browser</span>
          </label>

          <button type="submit" className="btn btn-primary btn-lg btn-full">
            Sign In
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: 20, fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
          New to Nexora Collective?{' '}
          <Link
            to="/register"
            state={location.state}
            style={{ color: 'var(--color-primary)', fontWeight: 700 }}
          >
            Create a new profile
          </Link>
        </p>
      </div>
    </div>
  );
}
