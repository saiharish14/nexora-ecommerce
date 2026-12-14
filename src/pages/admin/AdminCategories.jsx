import { useState } from 'react';
import { createPortal } from 'react-dom';
import { AlertCircle, Edit3, Plus, Trash2, X } from 'lucide-react';
import { useCatalog } from '../../context/CatalogContext';
import { handleProductImageError } from '../../utils/productHelpers';

const EMPTY_CAT = {
  name: '',
  tagline: '',
  image: '',
  subcategoriesText: ''
};

export default function AdminCategories() {
  const {
    categories,
    products,
    createAdminCategory,
    updateAdminCategory,
    deleteAdminCategory
  } = useCatalog();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_CAT);
  const [error, setError] = useState('');
  const [deleteWarning, setDeleteWarning] = useState('');

  const openNew = () => {
    setEditingId(null);
    setForm(EMPTY_CAT);
    setError('');
    setModalOpen(true);
  };

  const openEdit = (cat) => {
    setEditingId(cat.id);
    setForm({
      name: cat.name,
      tagline: cat.tagline || '',
      image: cat.image || '',
      subcategoriesText: (cat.subcategories || []).join(', ')
    });
    setError('');
    setModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setError('Category name is required.');
      return;
    }
    const subcategories = form.subcategoriesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const res = editingId
      ? updateAdminCategory(editingId, { ...form, subcategories })
      : createAdminCategory({ ...form, subcategories });

    if (!res.ok) {
      setError(res.error);
      return;
    }
    setModalOpen(false);
  };

  const handleDelete = (cat) => {
    setDeleteWarning('');
    const res = deleteAdminCategory(cat.id);
    if (!res.ok) {
      setDeleteWarning(res.error);
    }
  };

  return (
    <div className="page-enter">
      <div className="admin-page-head">
        <div>
          <h1 className="admin-page-title">Category Management ({categories.length})</h1>
          <p className="admin-page-subtitle">
            Manage store departments, subcategories, descriptions, and imagery.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openNew}>
          <Plus size={16} />
          <span>Add Department</span>
        </button>
      </div>

      {deleteWarning && (
        <div
          className="order-status-note order-status-cancelled"
          style={{ marginBottom: 18, marginTop: 0 }}
        >
          <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 2 }} />
          <div style={{ flex: 1 }}>{deleteWarning}</div>
          <button
            type="button"
            onClick={() => setDeleteWarning('')}
            aria-label="Dismiss warning"
            style={{ color: 'inherit' }}
          >
            <X size={15} />
          </button>
        </div>
      )}

      <div className="admin-cat-grid">
        {categories.map((cat) => {
          const count = products.filter((p) => p.category === cat.name).length;
          return (
            <div key={cat.id} className="surface-card admin-cat-card">
              <div className="admin-cat-top">
                <img
                  src={cat.image}
                  alt={cat.name}
                  onError={handleProductImageError}
                  className="admin-cat-thumb"
                />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <h2 style={{ fontSize: '1.08rem' }}>{cat.name}</h2>
                    <span className="badge badge-purple">{count} products</span>
                  </div>
                  <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                    {cat.tagline}
                  </p>
                </div>
              </div>

              <div className="admin-subcat-chips">
                {(cat.subcategories || []).map((sub) => (
                  <span key={sub} className="badge badge-soft-neutral">
                    {sub}
                  </span>
                ))}
              </div>

              <div className="admin-cat-actions">
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => openEdit(cat)}
                >
                  <Edit3 size={14} />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  style={{ color: 'var(--danger)', borderColor: 'var(--border-color)' }}
                  onClick={() => handleDelete(cat)}
                >
                  <Trash2 size={14} />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {modalOpen &&
        createPortal(
          <div className="modal-backdrop" onClick={() => setModalOpen(false)} role="dialog" aria-modal="true">
            <div className="modal-card" style={{ maxWidth: 540, padding: 28 }} onClick={(e) => e.stopPropagation()}>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setModalOpen(false)}
                aria-label="Close category modal"
              >
                <X size={18} />
              </button>

              <h2 style={{ fontSize: '1.28rem', marginBottom: 16 }}>
                {editingId ? 'Edit Department' : 'Add New Department'}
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
                <div className="form-group">
                  <label className="form-label" htmlFor="adm-cat-name">
                    Department Name *
                  </label>
                  <input
                    id="adm-cat-name"
                    className="form-input"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Smart Travel"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="adm-cat-tagline">
                    Tagline / Description
                  </label>
                  <input
                    id="adm-cat-tagline"
                    className="form-input"
                    value={form.tagline}
                    onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                    placeholder="Luggage, Organizers & Travel Tech"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="adm-cat-img">
                    Image URL
                  </label>
                  <input
                    id="adm-cat-img"
                    className="form-input"
                    value={form.image}
                    onChange={(e) => setForm({ ...form, image: e.target.value })}
                    placeholder="https://... or /images/custom/..."
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="adm-cat-subs">
                    Subcategories (comma-separated)
                  </label>
                  <input
                    id="adm-cat-subs"
                    className="form-input"
                    value={form.subcategoriesText}
                    onChange={(e) => setForm({ ...form, subcategoriesText: e.target.value })}
                    placeholder="Carry-Ons, Packing Cubes, Adapters"
                  />
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 6 }}>
                  <button type="button" className="btn btn-ghost" onClick={() => setModalOpen(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    {editingId ? 'Save Changes' : 'Create Department'}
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
