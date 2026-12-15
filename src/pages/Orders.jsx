import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  FastForward,
  Info,
  Package,
  RotateCcw,
  Truck,
  User,
  XCircle
} from 'lucide-react';
import { TRACKING_STAGES, useAuth } from '../context/AuthContext';
import { formatPrice } from '../utils/helpers';
import { handleProductImageError } from '../utils/productHelpers';
import Breadcrumbs from '../components/Breadcrumbs';

const CANCEL_REASONS = [
  'Changed my mind',
  'Ordered wrong size or configuration',
  'Need to update delivery address',
  'Found a different item on Nexora Collective'
];

const RETURN_REASONS = [
  'Size or fit not as expected',
  'Product arrived with minor damage',
  'Item did not match expectations',
  'No longer needed'
];

export default function Orders() {
  const {
    isAuthenticated,
    orders,
    advanceDemoOrderStatus,
    cancelDemoOrder,
    requestDemoReturn
  } = useAuth();

  const [cancellingOrderId, setCancellingOrderId] = useState(null);
  const [cancelReason, setCancelReason] = useState(CANCEL_REASONS[0]);

  const [returningOrderId, setReturningOrderId] = useState(null);
  const [returnReason, setReturnReason] = useState(RETURN_REASONS[0]);
  const [returnNotes, setReturnNotes] = useState('');

  if (!isAuthenticated) {
    return (
      <div className="container section-sm page-enter">
        <Breadcrumbs items={[{ label: 'Profile', to: '/profile' }, { label: 'My Orders' }]} />
        <div className="empty-state">
          <div className="empty-state-icon">
            <User size={28} />
          </div>
          <h3>Sign in to view your demo orders</h3>
          <p>
            Order history, simulated tracking timelines, cancellations, and returns are linked to
            your browser demo profile.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
            <Link to="/login" state={{ from: '/orders' }} className="btn btn-primary">
              Sign In
            </Link>
            <Link to="/register" state={{ from: '/orders' }} className="btn btn-outline">
              Create Demo Profile
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container section-sm page-enter">
      <Breadcrumbs items={[{ label: 'Profile', to: '/profile' }, { label: 'My Orders' }]} />

      <div className="section-header">
        <div>
          <h1 className="section-title">Order History &amp; Tracking ({orders.length})</h1>
          <p className="section-subtitle">
            Track simulated delivery milestones, cancel eligible orders, or request a demo return.
          </p>
        </div>
        <Link to="/products" className="btn btn-primary btn-sm">
          Continue Shopping
        </Link>
      </div>

      <div className="demo-info-strip" style={{ marginBottom: 22 }}>
        <Info size={16} color="var(--color-primary)" style={{ flexShrink: 0, marginTop: 2 }} />
        <span>
          <strong>Simulated Demo Order Tracking:</strong> Order statuses (Confirmed → Packed →
          Shipped → Delivered), cancellations, and returns are stored locally in your browser
          LocalStorage for demonstration and are not real carrier shipments.
        </span>
      </div>

      {orders.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">
            <Package size={28} />
          </div>
          <h3>No demo orders yet</h3>
          <p>When you place a demo order at checkout, it will appear here with live tracking.</p>
          <Link to="/products" className="btn btn-primary">
            Start Shopping
          </Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          {orders.map((order) => {
            const currentStage = order.trackingStage || 'Confirmed';
            const stageIndex = TRACKING_STAGES.indexOf(currentStage);
            const isCancelled = Boolean(order.cancellation) || currentStage === 'Cancelled';
            const isReturnRequested = Boolean(order.returnRequest);
            const canAdvance = !isCancelled && !isReturnRequested && currentStage !== 'Delivered';
            const canCancel =
              !isCancelled &&
              !isReturnRequested &&
              (currentStage === 'Confirmed' || currentStage === 'Packed');
            const canReturn = !isCancelled && !isReturnRequested && currentStage === 'Delivered';

            const historyMap = {};
            (order.trackingHistory || []).forEach((entry) => {
              historyMap[entry.stage] = entry.timestamp;
            });

            return (
              <div key={order.id} className="surface-card">
                {/* Order Header */}
                <div className="order-header-bar">
                  <div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>ORDER ID</div>
                    <strong style={{ fontSize: '1.05rem', color: 'var(--color-primary)' }}>
                      {order.id}
                    </strong>
                  </div>

                  <div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>PLACED ON</div>
                    <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>
                      {new Date(order.date).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric'
                      })}
                    </span>
                  </div>

                  <div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>PAYMENT</div>
                    <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{order.paymentMethod}</span>
                  </div>

                  <div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>TOTAL</div>
                    <strong style={{ fontSize: '1.02rem' }}>{formatPrice(order.total)}</strong>
                  </div>

                  <span
                    className={`badge ${
                      isCancelled
                        ? 'badge-danger'
                        : isReturnRequested
                        ? 'badge-warning'
                        : 'badge-success'
                    }`}
                  >
                    {order.status}
                  </span>
                </div>

                {/* Tracking Timeline */}
                {!isCancelled ? (
                  <div className="order-tracking-box">
                    <div className="order-tracking-top">
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <Truck size={16} color="var(--color-primary)" />
                        <strong style={{ fontSize: '0.9rem' }}>Demo Delivery Progress</strong>
                      </div>
                      {canAdvance && (
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => advanceDemoOrderStatus(order.id)}
                        >
                          <FastForward size={14} />
                          <span>Simulate Next Status</span>
                        </button>
                      )}
                    </div>

                    <div className="tracking-timeline">
                      {TRACKING_STAGES.map((stage, idx) => {
                        const isDone = stageIndex >= idx;
                        const isCurrent = stageIndex === idx;
                        const ts = historyMap[stage];
                        return (
                          <div
                            key={stage}
                            className={`tracking-step ${isDone ? 'is-done' : ''} ${
                              isCurrent ? 'is-current' : ''
                            }`}
                          >
                            <div className="tracking-dot">
                              {isDone ? <CheckCircle2 size={15} /> : <span>{idx + 1}</span>}
                            </div>
                            <div className="tracking-label">{stage}</div>
                            <div className="tracking-time">
                              {ts
                                ? new Date(ts).toLocaleTimeString([], {
                                    hour: '2-digit',
                                    minute: '2-digit'
                                  })
                                : 'Pending'}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <div className="order-status-note order-status-cancelled">
                    <XCircle size={17} style={{ flexShrink: 0, marginTop: 2 }} />
                    <div>
                      <strong>Order Cancelled (Demo)</strong>
                      <div style={{ fontSize: '0.84rem', marginTop: 2 }}>
                        Reason: {order.cancellation?.reason || 'Cancelled by customer'}
                      </div>
                    </div>
                  </div>
                )}

                {isReturnRequested && (
                  <div className="order-status-note order-status-return">
                    <RotateCcw size={17} style={{ flexShrink: 0, marginTop: 2 }} />
                    <div>
                      <strong>{order.returnRequest.status}</strong>
                      <div style={{ fontSize: '0.84rem', marginTop: 2 }}>
                        Reason: {order.returnRequest.reason}
                        {order.returnRequest.notes ? ` — "${order.returnRequest.notes}"` : ''}
                      </div>
                    </div>
                  </div>
                )}

                {/* Order Items */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 16 }}>
                  {order.items.map((item, idx) => (
                    <div
                      key={item.id + '-' + idx}
                      style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}
                    >
                      <img
                        src={item.thumbnail}
                        alt={item.title || item.name}
                        onError={handleProductImageError}
                        style={{
                          width: 60,
                          height: 60,
                          borderRadius: 'var(--radius-sm)',
                          objectFit: 'cover',
                          backgroundColor: 'var(--bg-secondary)'
                        }}
                      />
                      <div style={{ flex: 1, minWidth: 180 }}>
                        <Link to={`/product/${item.id}`} style={{ fontWeight: 700, fontSize: '0.95rem' }}>
                          {item.title || item.name}
                        </Link>
                        <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                          Qty: {item.quantity} · {formatPrice(item.price)} each
                          {item.selectedSize ? ` · Size: ${item.selectedSize}` : ''}
                          {item.selectedColor ? ` · ${item.selectedColor}` : ''}
                          {item.selectedStorage ? ` · ${item.selectedStorage}` : ''}
                        </div>
                      </div>
                      <Link to={`/product/${item.id}`} className="btn btn-outline btn-sm">
                        View Item
                      </Link>
                    </div>
                  ))}
                </div>

                {/* Shipping + Totals + Cancellation / Return Controls */}
                <div className="order-footer-bar">
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                    {order.shippingAddress?.street && (
                      <>
                        Delivering to: <strong>{order.shippingAddress.fullName}</strong>,{' '}
                        {order.shippingAddress.street}, {order.shippingAddress.city}
                      </>
                    )}
                    {order.discount > 0 && (
                      <span style={{ marginLeft: 10, color: 'var(--color-secondary)' }}>
                        (Saved {formatPrice(order.discount)} with {order.couponCode || 'coupon'})
                      </span>
                    )}
                  </div>

                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {canCancel && cancellingOrderId !== order.id && (
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        style={{ color: 'var(--danger)', borderColor: 'var(--danger)' }}
                        onClick={() => {
                          setCancellingOrderId(order.id);
                          setCancelReason(CANCEL_REASONS[0]);
                        }}
                      >
                        <XCircle size={14} />
                        <span>Cancel Order</span>
                      </button>
                    )}

                    {canReturn && returningOrderId !== order.id && (
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => {
                          setReturningOrderId(order.id);
                          setReturnReason(RETURN_REASONS[0]);
                          setReturnNotes('');
                        }}
                      >
                        <RotateCcw size={14} />
                        <span>Request Return</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Inline Cancel Form */}
                {cancellingOrderId === order.id && (
                  <div className="order-action-panel">
                    <strong style={{ fontSize: '0.9rem' }}>Cancel Demo Order {order.id}</strong>
                    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 10 }}>
                      <select
                        className="form-select"
                        style={{ flex: 1, minWidth: 220 }}
                        value={cancelReason}
                        onChange={(e) => setCancelReason(e.target.value)}
                        aria-label="Cancellation reason"
                      >
                        {CANCEL_REASONS.map((r) => (
                          <option key={r} value={r}>
                            {r}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => {
                          cancelDemoOrder(order.id, cancelReason);
                          setCancellingOrderId(null);
                        }}
                      >
                        Confirm Cancellation
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => setCancellingOrderId(null)}
                      >
                        Keep Order
                      </button>
                    </div>
                  </div>
                )}

                {/* Inline Return Form */}
                {returningOrderId === order.id && (
                  <form
                    className="order-action-panel"
                    onSubmit={(e) => {
                      e.preventDefault();
                      requestDemoReturn(order.id, { reason: returnReason, notes: returnNotes });
                      setReturningOrderId(null);
                    }}
                  >
                    <strong style={{ fontSize: '0.9rem' }}>Request Demo Return for {order.id}</strong>
                    <div style={{ display: 'grid', gap: 10, marginTop: 10 }}>
                      <select
                        className="form-select"
                        value={returnReason}
                        onChange={(e) => setReturnReason(e.target.value)}
                        aria-label="Return reason"
                      >
                        {RETURN_REASONS.map((r) => (
                          <option key={r} value={r}>
                            {r}
                          </option>
                        ))}
                      </select>
                      <input
                        className="form-input"
                        placeholder="Optional return notes (e.g., unopened packaging)"
                        value={returnNotes}
                        onChange={(e) => setReturnNotes(e.target.value)}
                      />
                      <div style={{ display: 'flex', gap: 10 }}>
                        <button type="submit" className="btn btn-primary btn-sm">
                          Submit Return Request
                        </button>
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={() => setReturningOrderId(null)}
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  </form>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
