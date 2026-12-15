import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, Info, KeyRound, ShieldCheck } from 'lucide-react';
import { DEMO_ADMIN_CREDENTIALS, useAdminAuth } from '../../context/AdminAuthContext';
import nexoraLogo from '../../assets/nexora-logo.png';

export default function AdminLogin() {
  const { isAdminAuthenticated, loginAdmin } = useAdminAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/admin';

  const [email, setEmail] = useState('');
  const [passcode, setPasscode] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isAdminAuthenticated) {
      navigate(redirectTo, { replace: true });
    }
  }, [isAdminAuthenticated, navigate, redirectTo]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !passcode.trim()) {
      setError('Please enter both demo admin email and passcode.');
      return;
    }
    const res = loginAdmin({ email, passcode });
    if (!res.ok) {
      setError(res.error);
      return;
    }
    navigate(redirectTo, { replace: true });
  };

  const handleQuickDemoFill = () => {
    setEmail(DEMO_ADMIN_CREDENTIALS.email);
    setPasscode(DEMO_ADMIN_CREDENTIALS.passcode);
    const res = loginAdmin({
      email: DEMO_ADMIN_CREDENTIALS.email,
      passcode: DEMO_ADMIN_CREDENTIALS.passcode
    });
    if (res.ok) {
      navigate(redirectTo, { replace: true });
    }
  };

  return (
    <div className="auth-wrapper page-enter" style={{ minHeight: '100vh' }}>
      <div className="auth-card" style={{ maxWidth: 480 }}>
        <div style={{ textAlign: 'center', marginBottom: 20 }}>
          <Link to="/" className="brand-logo" style={{ justifyContent: 'center', marginBottom: 12 }}>
            <img src={nexoraLogo} alt="Nexora Collective" className="brand-logo-img" />
            <span>Nexora Collective</span>
          </Link>
          <span className="badge badge-accent">
            <ShieldCheck size={13} />
            <span>Demo Admin Portal</span>
          </span>
          <h1 style={{ fontSize: '1.6rem', marginTop: 10 }}>Admin Access</h1>
          <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginTop: 4 }}>
            Manage products, categories, inventory, orders, customers, and coupons.
          </p>
        </div>

        <div className="demo-info-strip" style={{ marginBottom: 16 }}>
          <Info size={16} color="var(--color-primary)" style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <strong>Frontend-Only Demo Authorization:</strong> Separate from customer accounts for
            store management preview. Changes persist in this browser&apos;s LocalStorage only and
            do not provide production security or multi-device sync.
          </div>
        </div>

        <div className="admin-cred-box">
          <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--color-primary)' }}>
            DEMO ADMIN CREDENTIALS
          </div>
          <div style={{ fontSize: '0.84rem', marginTop: 4 }}>
            Email: <code>{DEMO_ADMIN_CREDENTIALS.email}</code>
          </div>
          <div style={{ fontSize: '0.84rem', marginTop: 2 }}>
            Passcode: <code>{DEMO_ADMIN_CREDENTIALS.passcode}</code>
          </div>
          <button
            type="button"
            className="btn btn-soft btn-sm"
            style={{ marginTop: 10 }}
            onClick={handleQuickDemoFill}
          >
            <KeyRound size={14} />
            <span>One-Click Demo Admin Sign-In</span>
          </button>
        </div>

        {error && (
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
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="form-group">
            <label className="form-label" htmlFor="admin-email">
              Admin Email
            </label>
            <input
              id="admin-email"
              type="email"
              className="form-input"
              placeholder="admin@nexora.demo"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="admin-passcode">
              Admin Passcode
            </label>
            <div className="password-wrap">
              <input
                id="admin-passcode"
                type={showPass ? 'text' : 'password'}
                className="form-input"
                placeholder="Enter demo passcode"
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                style={{ paddingRight: 40 }}
              />
              <button
                type="button"
                className="password-toggle-btn"
                onClick={() => setShowPass((v) => !v)}
                aria-label={showPass ? 'Hide passcode' : 'Show passcode'}
              >
                {showPass ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-lg btn-full">
            Enter Admin Dashboard
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: 18 }}>
          <Link
            to="/"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              fontSize: '0.86rem',
              fontWeight: 600,
              color: 'var(--color-primary)'
            }}
          >
            <ArrowLeft size={15} />
            <span>Return to Customer Storefront</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
