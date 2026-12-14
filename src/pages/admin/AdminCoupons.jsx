import { useState } from 'react';
import { createPortal } from 'react-dom';
import { Edit3, Plus, Power, Trash2, X } from 'lucide-react';
import { useCatalog } from '../../context/CatalogContext';
import { formatPrice, isCouponExpired } from '../../utils/helpers';

const EMPTY_COUPON = {
  code: '',
  discountType: 'percent',
  discountValue: '15',
  label: '',
  minOrder: '0',
  expiryDate: '2027-12-31',
  usageLimit: '100',
  isActive: true
};

export default function AdminCoupons() {
  const { coupons, createCoupon, updateCoupon, toggleCouponActive, deleteCoupon } = useCatalog();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCode, setEditingCode] = useState(null);
  const [form, setForm] = useState(EMPTY_COUPON);
  const [error, setError] = useState('');

  const openNew = () => {
    setEditingCode(null);
    setForm(EMPTY_COUPON);
    setError('');
    setModalOpen(true);
  };

  const openEdit = (c) => {
    setEditingCode(c.code);
    setForm({
      code: c.code,
      discountType: c.discountType || 'percent',
      discountValue: String(c.discountValue ?? c.discountPercent ?? 10),
      label: c.label || '',
      minOrder: String(c.minOrder ?? 0),
      expiryDate: c.expiryDate || '2027-12-31',
      usageLimit: String(c.usageLimit ?? 0),
      isActive: c.isActive !== false
    });
    setError('');
    setModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.code.trim()) {
      setError('Coupon code is required.');
      return;
    }
    if (!form.discountValue || Number(form.discountValue) <= 0) {
      setError('Discount value must be greater than 0.');
      return;
    }

    const payload = {
      code: form.code.trim().toUpperCase(),
      discountType: form.discountType,
      discountValue: Number(form.discountValue),
      label: form.label.trim(),
      minOrder: Number(form.minOrder) || 0,
      expiryDate: form.expiryDate,
      usageLimit: Number(form.usageLimit) || 0,
      isActive: Boolean(form.isActive)
    };

    const res = editingCode ? updateCoupon(editingCode, payload) : createCoupon(payload);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setModalOpen(false);
  };

  return (
    <div className="page-enter">
      <div className="admin-page-head">
        <div>
          <h1 className="admin-page-title">Coupon Management ({coupons.length})</h1>
          <p className="admin-page-subtitle">
            Create, edit, and deactivate promo codes validated live at Cart &amp; Checkout.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openNew}>
          <Plus size={16} />
          <span>Create Coupon</span>
        </button>
      </div>

      <div className="admin-table-card">
        <div className="admin-table-scroll">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Discount</th>
                <th>Min Order</th>
                <th>Expiry</th>
                <th>Usage</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {coupons.map((c) => {
                const expired = isCouponExpired(c.expiryDate);
                const limitReached =
                  Number(c.usageLimit) > 0 && Number(c.usedCount || 0) >= Number(c.usageLimit);
                const statusLabel =
                  c.isActive === false
                    ? 'Inactive'
                    : expired
                    ? 'Expired'
                    : limitReached
                    ? 'Limit Reached'
                    : 'Active';

                return (
                  <tr key={c.code}>
                    <td>
                      <strong style={{ color: 'var(--color-primary)', letterSpacing: '0.04em' }}>
                        {c.code}
                      </strong>
                      <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>{c.label}</div>
                    </td>
                    <td>
                      <strong>
                        {c.discountType === 'fixed'
                          ? `${formatPrice(c.discountValue)} off`
                          : `${c.discountValue ?? c.discountPercent}% off`}
                      </strong>
                    </td>
                    <td>{Number(c.minOrder) > 0 ? formatPrice(c.minOrder) : 'None'}</td>
                    <td>{c.expiryDate || 'No expiry'}</td>
                    <td>
                      {c.usedCount || 0} / {Number(c.usageLimit) > 0 ? c.usageLimit : '∞'}
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          statusLabel === 'Active'
                            ? 'badge-success'
                            : statusLabel === 'Inactive'
                            ? 'badge-soft-neutral'
                            : 'badge-danger'
                        }`}
                      >
                        {statusLabel}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => openEdit(c)}
                        >
                          <Edit3 size={14} />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => toggleCouponActive(c.code)}
                          title={c.isActive !== false ? 'Deactivate' : 'Activate'}
                        >
                          <Power size={14} />
                          <span>{c.isActive !== false ? 'Deactivate' : 'Activate'}</span>
                        </button>
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          style={{ color: 'var(--danger)' }}
                          onClick={() => deleteCoupon(c.code)}
                          aria-label={`Delete coupon ${c.code}`}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen &&
        createPortal(
          <div className="modal-backdrop" onClick={() => setModalOpen(false)} role="dialog" aria-modal="true">
            <div className="modal-card" style={{ maxWidth: 540, padding: 28 }} onClick={(e) => e.stopPropagation()}>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setModalOpen(false)}
                aria-label="Close coupon modal"
              >
                <X size={18} />
              </button>

              <h2 style={{ fontSize: '1.28rem', marginBottom: 16 }}>
                {editingCode ? `Edit Coupon ${editingCode}` : 'Create Promo Coupon'}
              </h2>

              {error && (
                <div
                  style={{
                    padding: '10px 12px',
                    borderRadius: 'var(--radius-sm)',
                    backgroundColor: 'var(--danger-soft)',
                    color: 'var(--danger)',
                    fontSize: '0.84rem',
                    fontWeight: 600,
                    marginBottom: 14
                  }}
                >
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 14 }}>
                <div className="checkout-addr-grid">
                  <div className="form-group">
                    <label className="form-label" htmlFor="adm-cpn-code">
                      Coupon Code *
                    </label>
                    <input
                      id="adm-cpn-code"
                      className="form-input"
                      value={form.code}
                      onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                      placeholder="EMERALD20"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="adm-cpn-type">
                      Discount Type
                    </label>
                    <select
                      id="adm-cpn-type"
                      className="form-select"
                      value={form.discountType}
                      onChange={(e) => setForm({ ...form, discountType: e.target.value })}
                    >
                      <option value="percent">Percentage (%)</option>
                      <option value="fixed">Fixed Amount ($)</option>
                    </select>
                  </div>
                </div>

                <div className="checkout-addr-grid">
                  <div className="form-group">
                    <label className="form-label" htmlFor="adm-cpn-val">
                      Discount Value *
                    </label>
                    <input
                      id="adm-cpn-val"
                      type="number"
                      min="1"
                      className="form-input"
                      value={form.discountValue}
                      onChange={(e) => setForm({ ...form, discountValue: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="adm-cpn-min">
                      Minimum Order ($)
                    </label>
                    <input
                      id="adm-cpn-min"
                      type="number"
                      min="0"
                      className="form-input"
                      value={form.minOrder}
                      onChange={(e) => setForm({ ...form, minOrder: e.target.value })}
                    />
                  </div>
                </div>

                <div className="checkout-addr-grid">
                  <div className="form-group">
                    <label className="form-label" htmlFor="adm-cpn-exp">
                      Expiry Date
                    </label>
                    <input
                      id="adm-cpn-exp"
                      type="date"
                      className="form-input"
                      value={form.expiryDate}
                      onChange={(e) => setForm({ ...form, expiryDate: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="adm-cpn-limit">
                      Usage Limit (0 = unlimited)
                    </label>
                    <input
                      id="adm-cpn-limit"
                      type="number"
                      min="0"
                      className="form-input"
                      value={form.usageLimit}
                      onChange={(e) => setForm({ ...form, usageLimit: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="adm-cpn-label">
                    Description Label
                  </label>
                  <input
                    id="adm-cpn-label"
                    className="form-input"
                    value={form.label}
                    onChange={(e) => setForm({ ...form, label: e.target.value })}
                    placeholder="20% off Emerald Event"
                  />
                </div>

                <label className="filter-check-label">
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                  />
                  <span>Active (eligible at Cart &amp; Checkout)</span>
                </label>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 6 }}>
                  <button type="button" className="btn btn-ghost" onClick={() => setModalOpen(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    {editingCode ? 'Update Coupon' : 'Create Coupon'}
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
