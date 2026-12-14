import { Link } from 'react-router-dom';
import { Package } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { formatPrice } from '../utils/helpers';
import Breadcrumbs from '../components/Breadcrumbs';

export default function Orders() {
  const { orders } = useAuth();

  return (
    <div className="container section-sm page-enter">
      <Breadcrumbs items={[{ label: 'Profile', to: '/profile' }, { label: 'My Orders' }]} />

      <div className="section-header">
        <div>
          <h1 className="section-title">Order History ({orders.length})</h1>
          <p className="section-subtitle">
            Track your recent Nexora Store demo purchases and delivery status.
          </p>
        </div>
        <Link to="/products" className="btn btn-primary btn-sm">
          Continue Shopping
        </Link>
      </div>

      {orders.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">
            <Package size={28} />
          </div>
          <h3>No orders yet</h3>
          <p>When you place a demo order at checkout, it will appear right here.</p>
          <Link to="/products" className="btn btn-primary">
            Start Shopping
          </Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {orders.map((order) => (
            <div key={order.id} className="surface-card">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 12,
                  paddingBottom: 14,
                  marginBottom: 14,
                  borderBottom: '1px solid var(--border-light)'
                }}
              >
                <div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>ORDER ID</div>
                  <strong style={{ fontSize: '1.05rem', color: 'var(--accent-primary)' }}>
                    {order.id}
                  </strong>
                </div>

                <div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>PLACED ON</div>
                  <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>
                    {new Date(order.date).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric'
                    })}
                  </span>
                </div>

                <div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>PAYMENT</div>
                  <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{order.paymentMethod}</span>
                </div>

                <div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>TOTAL</div>
                  <strong style={{ fontSize: '1.02rem' }}>{formatPrice(order.total)}</strong>
                </div>

                <span className="badge badge-success">{order.status}</span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {order.items.map((item, idx) => (
                  <div
                    key={item.id + '-' + idx}
                    style={{ display: 'flex', alignItems: 'center', gap: 14 }}
                  >
                    <img
                      src={item.thumbnail}
                      alt={item.name}
                      style={{
                        width: 60,
                        height: 60,
                        borderRadius: 'var(--radius-sm)',
                        objectFit: 'cover',
                        backgroundColor: 'var(--bg-subtle)'
                      }}
                    />
                    <div style={{ flex: 1 }}>
                      <Link to={`/product/${item.id}`} style={{ fontWeight: 700, fontSize: '0.95rem' }}>
                        {item.name}
                      </Link>
                      <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                        Qty: {item.quantity} · {formatPrice(item.price)} each
                      </div>
                    </div>
                    <Link to={`/product/${item.id}`} className="btn btn-outline btn-sm">
                      View Item
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
