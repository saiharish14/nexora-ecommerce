import { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { Eye, Search, X, XCircle } from 'lucide-react';
import { TRACKING_STAGES, useAuth } from '../../context/AuthContext';
import { formatPrice } from '../../utils/helpers';
import { handleProductImageError } from '../../utils/productHelpers';

export default function AdminOrders() {
  const {
    allOrders,
    adminUpdateOrderStatus,
    adminCancelOrder,
    adminResolveReturn
  } = useAuth();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedOrderKey, setSelectedOrderKey] = useState(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allOrders.filter((o) => {
      const stage = o.trackingStage || 'Confirmed';
      if (statusFilter === 'Cancelled' && !o.cancellation && stage !== 'Cancelled') return false;
      if (statusFilter === 'Return Requested' && !o.returnRequest) return false;
      if (
        ['Confirmed', 'Packed', 'Shipped', 'Delivered'].includes(statusFilter) &&
        (o.cancellation || o.returnRequest || stage !== statusFilter)
      ) {
        return false;
      }

      if (q) {
        const hay = `${o.id} ${o.customerName} ${o.customerEmail} ${o.shippingAddress?.city || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allOrders, search, statusFilter]);

  const activeOrder = useMemo(() => {
    if (!selectedOrderKey) return null;
    return allOrders.find((o) => `${o.userId}::${o.id}` === selectedOrderKey) || null;
  }, [allOrders, selectedOrderKey]);

  return (
    <div className="page-enter">
      <div className="admin-page-head">
        <div>
          <h1 className="admin-page-title">Order Management ({filtered.length})</h1>
          <p className="admin-page-subtitle">
            Inspect customer orders, update fulfillment stages, and resolve cancellations or returns.
          </p>
        </div>
      </div>

      <div className="admin-toolbar">
        <div className="admin-search-wrap">
          <Search size={16} color="var(--text-muted)" />
          <input
            type="search"
            className="admin-search-input"
            placeholder="Search by Order ID, customer name, email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search admin orders"
          />
        </div>

        <select
          className="form-select admin-filter-select"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter orders by status"
        >
          <option value="All">All Statuses</option>
          <option value="Confirmed">Confirmed</option>
          <option value="Packed">Packed</option>
          <option value="Shipped">Shipped</option>
          <option value="Delivered">Delivered</option>
          <option value="Return Requested">Return Requests</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <h3>No matching demo orders</h3>
          <p style={{ marginBottom: 0 }}>
            Orders placed by customers at checkout appear here for fulfillment management.
          </p>
        </div>
      ) : (
        <div className="admin-table-card">
          <div className="admin-table-scroll">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Items &amp; Total</th>
                  <th>Fulfillment Stage</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((order) => {
                  const isCancelled = Boolean(order.cancellation) || order.trackingStage === 'Cancelled';
                  const hasReturn = Boolean(order.returnRequest);
                  return (
                    <tr key={`${order.userId}::${order.id}`}>
                      <td>
                        <strong style={{ color: 'var(--color-primary)' }}>{order.id}</strong>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          {new Date(order.date).toLocaleDateString()}
                        </div>
                      </td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{order.customerName}</div>
                        <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                          {order.customerEmail}
                        </div>
                      </td>
                      <td>
                        <strong>{formatPrice(order.total)}</strong>
                        <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                          {order.items?.length || 0} item(s)
                        </div>
                      </td>
                      <td>
                        {!isCancelled && !hasReturn ? (
                          <select
                            className="form-select"
                            style={{ padding: '6px 10px', fontSize: '0.82rem', minWidth: 130 }}
                            value={order.trackingStage || 'Confirmed'}
                            onChange={(e) =>
                              adminUpdateOrderStatus(order.userId, order.id, e.target.value)
                            }
                            aria-label={`Update stage for ${order.id}`}
                          >
                            {TRACKING_STAGES.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                            {isCancelled ? 'Closed (Cancelled)' : 'Return Workflow'}
                          </span>
                        )}
                      </td>
                      <td>
                        <span
                          className={`badge ${
                            isCancelled
                              ? 'badge-danger'
                              : hasReturn
                              ? 'badge-warning'
                              : 'badge-success'
                          }`}
                        >
                          {order.status}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() => setSelectedOrderKey(`${order.userId}::${order.id}`)}
                          >
                            <Eye size={14} />
                            <span>Details</span>
                          </button>
                          {!isCancelled && !hasReturn && order.trackingStage !== 'Delivered' && (
                            <button
                              type="button"
                              className="btn btn-ghost btn-sm"
                              style={{ color: 'var(--danger)' }}
                              onClick={() =>
                                adminCancelOrder(
                                  order.userId,
                                  order.id,
                                  'Cancelled by store administrator'
                                )
                              }
                              title="Cancel order"
                              aria-label={`Cancel ${order.id}`}
                            >
                              <XCircle size={15} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Order Details & Return Management Modal */}
      {activeOrder &&
        createPortal(
          <div
            className="modal-backdrop"
            onClick={() => setSelectedOrderKey(null)}
            role="dialog"
            aria-modal="true"
          >
            <div
              className="modal-card"
              style={{ maxWidth: 680, padding: 28 }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setSelectedOrderKey(null)}
                aria-label="Close order details"
              >
                <X size={18} />
              </button>

              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 14 }}>
                <h2 style={{ fontSize: '1.3rem' }}>Order {activeOrder.id}</h2>
                <span className="badge badge-accent">{activeOrder.status}</span>
              </div>

              <div className="admin-order-meta-grid">
                <div>
                  <div className="admin-meta-label">Customer</div>
                  <strong>{activeOrder.customerName}</strong>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                    {activeOrder.customerEmail}
                  </div>
                </div>
                <div>
                  <div className="admin-meta-label">Shipping Address</div>
                  <div style={{ fontSize: '0.84rem' }}>
                    {activeOrder.shippingAddress?.fullName}
                    <br />
                    {activeOrder.shippingAddress?.street}, {activeOrder.shippingAddress?.city}{' '}
                    {activeOrder.shippingAddress?.state} {activeOrder.shippingAddress?.postalCode}
                  </div>
                </div>
                <div>
                  <div className="admin-meta-label">Payment &amp; Promo</div>
                  <div style={{ fontSize: '0.84rem' }}>
                    {activeOrder.paymentMethod}
                    {activeOrder.couponCode ? ` · Coupon: ${activeOrder.couponCode}` : ''}
                  </div>
                </div>
              </div>

              {activeOrder.returnRequest && (
                <div className="order-status-note order-status-return" style={{ marginBottom: 16 }}>
                  <div style={{ flex: 1 }}>
                    <strong>Return Request: {activeOrder.returnRequest.status}</strong>
                    <div style={{ fontSize: '0.83rem', marginTop: 4 }}>
                      Reason: {activeOrder.returnRequest.reason}
                      {activeOrder.returnRequest.notes
                        ? ` — "${activeOrder.returnRequest.notes}"`
                        : ''}
                    </div>
                    <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() =>
                          adminResolveReturn(
                            activeOrder.userId,
                            activeOrder.id,
                            'Return Approved (Demo)'
                          )
                        }
                      >
                        Approve Return
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() =>
                          adminResolveReturn(
                            activeOrder.userId,
                            activeOrder.id,
                            'Return Completed (Demo)'
                          )
                        }
                      >
                        Mark Refunded
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        style={{ color: 'var(--danger)' }}
                        onClick={() =>
                          adminResolveReturn(
                            activeOrder.userId,
                            activeOrder.id,
                            'Return Declined (Demo)'
                          )
                        }
                      >
                        Decline
                      </button>
                    </div>
                  </div>
                </div>
              )}

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 14 }}>
                {(activeOrder.items || []).map((item, idx) => (
                  <div
                    key={`${item.id}-${idx}`}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12,
                      paddingBottom: 10,
                      borderBottom: '1px solid var(--border-color)'
                    }}
                  >
                    <img
                      src={item.thumbnail}
                      alt={item.title || item.name}
                      onError={handleProductImageError}
                      className="admin-table-thumb"
                    />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>
                        {item.title || item.name}
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        Qty {item.quantity} × {formatPrice(item.price)}
                        {item.selectedSize ? ` · Size: ${item.selectedSize}` : ''}
                        {item.selectedColor ? ` · ${item.selectedColor}` : ''}
                        {item.selectedStorage ? ` · ${item.selectedStorage}` : ''}
                      </div>
                    </div>
                    <strong>{formatPrice(item.price * item.quantity)}</strong>
                  </div>
                ))}
              </div>

              <div style={{ marginTop: 14, textAlign: 'right', fontSize: '1.05rem' }}>
                Order Total: <strong style={{ color: 'var(--color-primary)' }}>{formatPrice(activeOrder.total)}</strong>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
