import { Link } from 'react-router-dom';
import { ArrowLeft, SearchX } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="container section page-enter">
      <div className="empty-state" style={{ maxWidth: 600, margin: '0 auto' }}>
        <div className="empty-state-icon">
          <SearchX size={30} />
        </div>
        <div style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--accent-primary)' }}>
          404 ERROR
        </div>
        <h1 style={{ fontSize: '2rem', margin: '8px 0 12px' }}>Page Not Found</h1>
        <p>
          The page you&apos;re looking for doesn&apos;t exist or may have been moved. Return to
          Nexora Collective&apos;s storefront to continue exploring.
        </p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
          <Link to="/" className="btn btn-primary">
            <ArrowLeft size={16} />
            <span>Back to Home</span>
          </Link>
          <Link to="/products" className="btn btn-outline">
            Browse Products
          </Link>
        </div>
      </div>
    </div>
  );
}
