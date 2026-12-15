import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Info, ShoppingBag, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCatalog } from '../context/CatalogContext';

export default function Register() {
  const { isAuthenticated, registerDemoUser } = useAuth();
  const { categories } = useCatalog();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/profile';
  const checkoutAuthRequired = Boolean(location.state?.checkoutAuthRequired);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [preferredCategory, setPreferredCategory] = useState('All');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState({});
  const [authError, setAuthError] = useState('');

  useEffect(() => {
    if (isAuthenticated) {
      navigate(redirectTo, { replace: true });
    }
  }, [isAuthenticated, navigate, redirectTo]);

  const validate = () => {
    const next = {};
    if (!fullName.trim() || fullName.trim().length < 2) {
      next.fullName = 'Please enter your full name (at least 2 characters).';
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      next.email = 'Please enter a valid email address.';
    }
    if (phone.trim() && phone.trim().replace(/\D/g, '').length < 7) {
      next.phone = 'Please enter a valid phone number or leave blank.';
    }
    if (!password || password.length < 6) {
      next.password = 'Password must be at least 6 characters.';
    }
    if (confirmPassword !== password) {
      next.confirmPassword = 'Passwords do not match.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setAuthError('');
    if (!validate()) return;

    const res = registerDemoUser({ fullName, email, phone, preferredCategory, password });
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
            <UserPlus size={12} />
            <span>Demo Account Registration</span>
          </span>
          <h1 style={{ fontSize: '1.65rem', marginTop: 10 }}>Create your Nexora Collective profile</h1>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginTop: 4 }}>
            Set up a local demo profile for delivery addresses, checkout, and order tracking.
          </p>
        </div>

        {checkoutAuthRequired && (
          <div className="auth-checkout-banner">
            <ShoppingBag size={17} color="var(--color-primary)" style={{ flexShrink: 0, marginTop: 2 }} />
            <div>
              <strong>Complete your checkout:</strong> Create your demo profile below and you&apos;ll
              be returned straight to checkout with your cart preserved.
            </div>
          </div>
        )}

        <div
          style={{
            padding: '10px 12px',
            borderRadius: 'var(--radius-sm)',
            backgroundColor: 'var(--bg-secondary)',
            border: '1px solid var(--border-color)',
            fontSize: '0.79rem',
            marginBottom: 18,
            display: 'flex',
            gap: 8,
            alignItems: 'flex-start'
          }}
        >
          <Info size={15} color="var(--color-primary)" style={{ flexShrink: 0, marginTop: 2 }} />
          <span>
            <strong>Demo Account Only:</strong> Profile data is saved locally in this browser via
            LocalStorage (not a secure production backend). Raw passwords are never stored.
          </span>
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

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 15 }}>
          <div className="form-group">
            <label className="form-label" htmlFor="reg-name">
              Full Name
            </label>
            <input
              id="reg-name"
              type="text"
              className={`form-input ${errors.fullName ? 'is-error' : ''}`}
              placeholder="Enter your full name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
            {errors.fullName && <span className="form-error">{errors.fullName}</span>}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="reg-email">
              Email Address
            </label>
            <input
              id="reg-email"
              type="email"
              className={`form-input ${errors.email ? 'is-error' : ''}`}
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            {errors.email && <span className="form-error">{errors.email}</span>}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="reg-phone">
              Phone Number (Optional)
            </label>
            <input
              id="reg-phone"
              type="tel"
              className={`form-input ${errors.phone ? 'is-error' : ''}`}
              placeholder="+1 (555) 000-0000"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
            {errors.phone && <span className="form-error">{errors.phone}</span>}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="reg-pref">
              Favorite Shopping Department
            </label>
            <select
              id="reg-pref"
              className="form-select"
              value={preferredCategory}
              onChange={(e) => setPreferredCategory(e.target.value)}
            >
              <option value="All">All Departments</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.name}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="reg-password">
              Password
            </label>
            <div className="password-wrap">
              <input
                id="reg-password"
                type={showPassword ? 'text' : 'password'}
                className={`form-input ${errors.password ? 'is-error' : ''}`}
                placeholder="At least 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{ paddingRight: 40 }}
              />
              <button
                type="button"
                className="password-toggle-btn"
                onClick={() => setShowPassword((v) => !v)}
                aria-label="Toggle password visibility"
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
            {errors.password && <span className="form-error">{errors.password}</span>}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="reg-confirm">
              Confirm Password
            </label>
            <div className="password-wrap">
              <input
                id="reg-confirm"
                type={showConfirm ? 'text' : 'password'}
                className={`form-input ${errors.confirmPassword ? 'is-error' : ''}`}
                placeholder="Re-enter password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                style={{ paddingRight: 40 }}
              />
              <button
                type="button"
                className="password-toggle-btn"
                onClick={() => setShowConfirm((v) => !v)}
                aria-label="Toggle confirm password visibility"
              >
                {showConfirm ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
            {errors.confirmPassword && <span className="form-error">{errors.confirmPassword}</span>}
          </div>

          <button type="submit" className="btn btn-primary btn-lg btn-full">
            Create Demo Profile
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: 20, fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
          Already have an account?{' '}
          <Link
            to="/login"
            state={location.state}
            style={{ color: 'var(--color-primary)', fontWeight: 700 }}
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
