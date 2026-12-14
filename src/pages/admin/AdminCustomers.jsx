import { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { Eye, Search, ShieldAlert, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCatalog } from '../../context/CatalogContext';
import { formatPrice } from '../../utils/helpers';

export default function AdminCustomers() {
  const { allCustomers } = useAuth();
  const { categories } = useCatalog();

  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('All');
  const [activityFilter, setActivityFilter] = useState('All');
  const [selectedCustomerId, setSelectedCustomerId] = useState(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allCustomers.filter((c) => {
      if (deptFilter !== 'All' && c.preferredCategory !== deptFilter) return false;
      if (activityFilter === 'With Orders' && c.orderCount === 0) return false;
      if (activityFilter === 'No Orders' && c.orderCount > 0) return false;
      if (q) {
        const hay = `${c.fullName} ${c.email} ${c.phone}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allCustomers, search, deptFilter, activityFilter]);

  const activeCustomer = useMemo(
    () => allCustomers.find((c) => c.id === selectedCustomerId) || null,
    [allCustomers, selectedCustomerId]
  );

  return (
    <div className="page-enter">
      <div className="admin-page-head">
        <div>
          <h1 className="admin-page-title">Customer Management ({filtered.length})</h1>
          <p className="admin-page-subtitle">
            View registered local demo customer profiles and order summaries.
          </p>
        </div>
      </div>

      <div className="demo-info-strip" style={{ marginBottom: 18 }}>
        <ShieldAlert size={16} color="var(--color-primary)" style={{ flexShrink: 0, marginTop: 2 }} />
        <span>
          <strong>Privacy Guard:</strong> Passwords, verifiers, and sensitive payment fields are
          never exposed or stored in readable form.
        </span>
      </div>

      <div className="admin-toolbar">
        <div className="admin-search-wrap">
          <Search size={16} color="var(--text-muted)" />
          <input
            type="search"
            className="admin-search-input"
            placeholder="Search customers by name, email, or phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search customers"
          />
        </div>

        <select
          className="form-select admin-filter-select"
          value={deptFilter}
          onChange={(e) => setDeptFilter(e.target.value)}
          aria-label="Filter by preferred department"
        >
          <option value="All">All Preferred Departments</option>
          {categories.map((c) => (
            <option key={c.id} value={c.name}>
              {c.name}
            </option>
          ))}
        </select>

        <select
          className="form-select admin-filter-select"
          value={activityFilter}
          onChange={(e) => setActivityFilter(e.target.value)}
          aria-label="Filter by order activity"
        >
          <option value="All">All Customers</option>
          <option value="With Orders">With Demo Orders</option>
          <option value="No Orders">No Orders Yet</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <h3>No registered demo customers match</h3>
          <p style={{ marginBottom: 0 }}>
            Customer profiles created via the storefront registration page appear here.
          </p>
        </div>
      ) : (
        <div className="admin-table-card">
          <div className="admin-table-scroll">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Phone</th>
                  <th>Preferred Department</th>
                  <th>Joined</th>
                  <th>Orders</th>
                  <th>Total Spend</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <div style={{ fontWeight: 700 }}>{c.fullName}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{c.email}</div>
                    </td>
                    <td>{c.phone || '—'}</td>
                    <td>
                      <span className="badge badge-soft-neutral">{c.preferredCategory}</span>
                    </td>
                    <td>{c.joinedAt ? new Date(c.joinedAt).toLocaleDateString() : '—'}</td>
                    <td>
                      <strong>{c.orderCount}</strong>
                    </td>
                    <td>
                      <strong style={{ color: 'var(--color-primary)' }}>
                        {formatPrice(c.totalSpent)}
                      </strong>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => setSelectedCustomerId(c.id)}
                      >
                        <Eye size={14} />
                        <span>View History</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeCustomer &&
        createPortal(
          <div
            className="modal-backdrop"
            onClick={() => setSelectedCustomerId(null)}
            role="dialog"
            aria-modal="true"
          >
            <div
              className="modal-card"
              style={{ maxWidth: 620, padding: 28 }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setSelectedCustomerId(null)}
                aria-label="Close customer details"
              >
                <X size={18} />
              </button>

              <h2 style={{ fontSize: '1.3rem', marginBottom: 4 }}>{activeCustomer.fullName}</h2>
              <div style={{ fontSize: '0.86rem', color: 'var(--text-muted)', marginBottom: 18 }}>
                {activeCustomer.email}
                {activeCustomer.phone ? ` · ${activeCustomer.phone}` : ''} · Preferred:{' '}
                {activeCustomer.preferredCategory}
              </div>

              <h3 style={{ fontSize: '1rem', marginBottom: 12 }}>
                Demo Order History ({activeCustomer.orders.length})
              </h3>

              {activeCustomer.orders.length === 0 ? (
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
                  This demo customer has not placed any orders yet.
                </p>
              ) : (
                <div style={{ display: 'grid', gap: 10 }}>
                  {activeCustomer.orders.map((order) => (
                    <div
                      key={order.id}
                      style={{
                        padding: 14,
                        borderRadius: 'var(--radius-sm)',
                        border: '1px solid var(--border-color)',
                        backgroundColor: 'var(--bg-secondary)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 12,
                        flexWrap: 'wrap'
                      }}
                    >
                      <div>
                        <strong style={{ color: 'var(--color-primary)' }}>{order.id}</strong>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                          {new Date(order.date).toLocaleDateString()} · {order.items?.length || 0}{' '}
                          item(s)
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <strong>{formatPrice(order.total)}</strong>
                        <div>
                          <span className="badge badge-success">{order.status}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
