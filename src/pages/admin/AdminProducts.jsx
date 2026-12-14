import { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { Edit3, Plus, Search, Trash2, X } from 'lucide-react';
import { useCatalog } from '../../context/CatalogContext';
import { formatPrice } from '../../utils/helpers';
import {
  getProductTitle,
  getSellingPrice,
  handleProductImageError
} from '../../utils/productHelpers';

const EMPTY_FORM = {
  title: '',
  brand: '',
  category: '',
  subcategory: '',
  originalPrice: '',
  discountPercentage: '0',
  stock: '15',
  thumbnail: '',
  description: '',
  isFeatured: false,
  isBestSeller: false,
  isNewArrival: true
};

export default function AdminProducts() {
  const {
    products,
    categories,
    createAdminProduct,
    updateAdminProduct,
    deleteAdminProduct
  } = useCatalog();

  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('All');
  const [stockFilter, setStockFilter] = useState('All');
  const [sortBy, setSortBy] = useState('newest');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = products.filter((p) => {
      if (deptFilter !== 'All' && p.category !== deptFilter) return false;
      const stock = Number(p.stock) || 0;
      if (stockFilter === 'In Stock' && stock <= 5) return false;
      if (stockFilter === 'Low Stock' && (stock <= 0 || stock > 5)) return false;
      if (stockFilter === 'Out of Stock' && stock > 0) return false;
      if (q) {
        const hay = `${getProductTitle(p)} ${p.brand} ${p.category} ${p.subcategory || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...list];
    if (sortBy === 'price-asc') sorted.sort((a, b) => getSellingPrice(a) - getSellingPrice(b));
    else if (sortBy === 'price-desc') sorted.sort((a, b) => getSellingPrice(b) - getSellingPrice(a));
    else if (sortBy === 'stock-asc') sorted.sort((a, b) => (a.stock || 0) - (b.stock || 0));
    else if (sortBy === 'name') sorted.sort((a, b) => getProductTitle(a).localeCompare(getProductTitle(b)));
    return sorted;
  }, [products, search, deptFilter, stockFilter, sortBy]);

  const activeDeptObj = categories.find((c) => c.name === form.category) || categories[0];

  const openAddModal = () => {
    const firstDept = categories[0];
    setEditingId(null);
    setFormError('');
    setForm({
      ...EMPTY_FORM,
      category: firstDept?.name || 'Electronics',
      subcategory: firstDept?.subcategories?.[0] || ''
    });
    setModalOpen(true);
  };

  const openEditModal = (p) => {
    setEditingId(p.id);
    setFormError('');
    setForm({
      title: getProductTitle(p),
      brand: p.brand || '',
      category: p.category || categories[0]?.name || '',
      subcategory: p.subcategory || '',
      originalPrice: String(p.originalPrice || getSellingPrice(p)),
      discountPercentage: String(p.discountPercentage || 0),
      stock: String(p.stock ?? 0),
      thumbnail: p.thumbnail || '',
      description: p.description || '',
      isFeatured: Boolean(p.isFeatured),
      isBestSeller: Boolean(p.isBestSeller),
      isNewArrival: Boolean(p.isNewArrival)
    });
    setModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setFormError('Product title is required.');
      return;
    }
    if (!form.originalPrice || Number(form.originalPrice) <= 0) {
      setFormError('Please enter a valid positive price.');
      return;
    }
    setFormError('');

    const payload = {
      title: form.title.trim(),
      brand: form.brand.trim() || 'Nexora Studio',
      category: form.category,
      subcategory: form.subcategory || activeDeptObj?.subcategories?.[0] || form.category,
      originalPrice: Number(form.originalPrice),
      discountPercentage: Number(form.discountPercentage) || 0,
      stock: Number(form.stock) || 0,
      thumbnail: form.thumbnail.trim() || '/images/fallback-product.svg',
      description: form.description.trim() || 'Curated Nexora Store product.',
      isFeatured: form.isFeatured,
      isBestSeller: form.isBestSeller,
      isNewArrival: form.isNewArrival
    };

    if (editingId) {
      updateAdminProduct(editingId, payload);
    } else {
      createAdminProduct(payload);
    }
    setModalOpen(false);
  };

  return (
    <div className="page-enter">
      <div className="admin-page-head">
        <div>
          <h1 className="admin-page-title">Product Management ({filtered.length})</h1>
          <p className="admin-page-subtitle">
            Add, edit, or delete products — updates reflect immediately on the storefront.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openAddModal}>
          <Plus size={16} />
          <span>Add Product</span>
        </button>
      </div>

      {/* Filters Toolbar */}
      <div className="admin-toolbar">
        <div className="admin-search-wrap">
          <Search size={16} color="var(--text-muted)" />
          <input
            type="search"
            className="admin-search-input"
            placeholder="Search products, brands, subcategories..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search admin products"
          />
        </div>

        <select
          className="form-select admin-filter-select"
          value={deptFilter}
          onChange={(e) => setDeptFilter(e.target.value)}
          aria-label="Filter by department"
        >
          <option value="All">All Departments</option>
          {categories.map((c) => (
            <option key={c.id} value={c.name}>
              {c.name}
            </option>
          ))}
        </select>

        <select
          className="form-select admin-filter-select"
          value={stockFilter}
          onChange={(e) => setStockFilter(e.target.value)}
          aria-label="Filter by stock status"
        >
          <option value="All">All Availability</option>
          <option value="In Stock">In Stock (&gt; 5)</option>
          <option value="Low Stock">Low Stock (1–5)</option>
          <option value="Out of Stock">Out of Stock (0)</option>
        </select>

        <select
          className="form-select admin-filter-select"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          aria-label="Sort products"
        >
          <option value="newest">Default Order</option>
          <option value="name">Name (A–Z)</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
          <option value="stock-asc">Lowest Stock First</option>
        </select>
      </div>

      {/* Products Table */}
      <div className="admin-table-card">
        <div className="admin-table-scroll">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Department</th>
                <th>Price</th>
                <th>Stock &amp; Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.slice(0, 60).map((p) => {
                const title = getProductTitle(p);
                const selling = getSellingPrice(p);
                const stock = Number(p.stock) || 0;
                return (
                  <tr key={p.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <img
                          src={p.thumbnail}
                          alt={title}
                          onError={handleProductImageError}
                          className="admin-table-thumb"
                        />
                        <div>
                          <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{title}</div>
                          <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                            {p.brand} · ID: {p.id}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600, fontSize: '0.86rem' }}>{p.category}</div>
                      <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                        {p.subcategory}
                      </div>
                    </td>
                    <td>
                      <strong>{formatPrice(selling)}</strong>
                      {p.discountPercentage > 0 && (
                        <div style={{ fontSize: '0.75rem', color: 'var(--color-secondary)' }}>
                          -{p.discountPercentage}% (List {formatPrice(p.originalPrice)})
                        </div>
                      )}
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          stock <= 0
                            ? 'badge-danger'
                            : stock <= 5
                            ? 'badge-warning'
                            : 'badge-success'
                        }`}
                      >
                        {stock <= 0 ? 'Out of Stock' : stock <= 5 ? `Low Stock (${stock})` : `In Stock (${stock})`}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => openEditModal(p)}
                          aria-label={`Edit ${title}`}
                        >
                          <Edit3 size={14} />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          style={{ color: 'var(--danger)' }}
                          onClick={() => deleteAdminProduct(p.id)}
                          aria-label={`Delete ${title}`}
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
        {filtered.length > 60 && (
          <div style={{ padding: '12px 18px', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            Showing first 60 of {filtered.length} matching products. Use search or department filters
            to narrow results.
          </div>
        )}
      </div>

      {/* Add / Edit Product Modal */}
      {modalOpen &&
        createPortal(
          <div className="modal-backdrop" onClick={() => setModalOpen(false)} role="dialog" aria-modal="true">
            <div className="modal-card" style={{ maxWidth: 660, padding: 28 }} onClick={(e) => e.stopPropagation()}>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setModalOpen(false)}
                aria-label="Close product modal"
              >
                <X size={18} />
              </button>

              <h2 style={{ fontSize: '1.3rem', marginBottom: 16 }}>
                {editingId ? 'Edit Product' : 'Add New Product'}
              </h2>

              {formError && (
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
                  {formError}
                </div>
              )}

              <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 14 }}>
                <div className="checkout-addr-grid">
                  <div className="form-group">
                    <label className="form-label" htmlFor="adm-prod-title">
                      Product Title *
                    </label>
                    <input
                      id="adm-prod-title"
                      className="form-input"
                      value={form.title}
                      onChange={(e) => setForm({ ...form, title: e.target.value })}
                      placeholder="e.g. Emerald Ceramic Pour-Over Set"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="adm-prod-brand">
                      Brand
                    </label>
                    <input
                      id="adm-prod-brand"
                      className="form-input"
                      value={form.brand}
                      onChange={(e) => setForm({ ...form, brand: e.target.value })}
                      placeholder="Nexora Studio"
                    />
                  </div>
                </div>

                <div className="checkout-addr-grid">
                  <div className="form-group">
                    <label className="form-label" htmlFor="adm-prod-cat">
                      Department
                    </label>
                    <select
                      id="adm-prod-cat"
                      className="form-select"
                      value={form.category}
                      onChange={(e) => {
                        const nextDept = categories.find((c) => c.name === e.target.value);
                        setForm({
                          ...form,
                          category: e.target.value,
                          subcategory: nextDept?.subcategories?.[0] || ''
                        });
                      }}
                    >
                      {categories.map((c) => (
                        <option key={c.id} value={c.name}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="adm-prod-sub">
                      Subcategory
                    </label>
                    <select
                      id="adm-prod-sub"
                      className="form-select"
                      value={form.subcategory}
                      onChange={(e) => setForm({ ...form, subcategory: e.target.value })}
                    >
                      {(activeDeptObj?.subcategories || []).map((sub) => (
                        <option key={sub} value={sub}>
                          {sub}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
                  <div className="form-group">
                    <label className="form-label" htmlFor="adm-prod-price">
                      List Price ($) *
                    </label>
                    <input
                      id="adm-prod-price"
                      type="number"
                      step="0.01"
                      min="0"
                      className="form-input"
                      value={form.originalPrice}
                      onChange={(e) => setForm({ ...form, originalPrice: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="adm-prod-disc">
                      Discount (%)
                    </label>
                    <input
                      id="adm-prod-disc"
                      type="number"
                      min="0"
                      max="90"
                      className="form-input"
                      value={form.discountPercentage}
                      onChange={(e) => setForm({ ...form, discountPercentage: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="adm-prod-stock">
                      Stock Qty
                    </label>
                    <input
                      id="adm-prod-stock"
                      type="number"
                      min="0"
                      className="form-input"
                      value={form.stock}
                      onChange={(e) => setForm({ ...form, stock: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="adm-prod-img">
                    Product Image URL
                  </label>
                  <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                    <input
                      id="adm-prod-img"
                      className="form-input"
                      value={form.thumbnail}
                      onChange={(e) => setForm({ ...form, thumbnail: e.target.value })}
                      placeholder="https://... or /images/custom/..."
                    />
                    <img
                      src={form.thumbnail || '/images/fallback-product.svg'}
                      alt="Preview"
                      onError={handleProductImageError}
                      className="admin-table-thumb"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="adm-prod-desc">
                    Description
                  </label>
                  <textarea
                    id="adm-prod-desc"
                    rows={3}
                    className="form-textarea"
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                  />
                </div>

                <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap' }}>
                  <label className="filter-check-label">
                    <input
                      type="checkbox"
                      checked={form.isFeatured}
                      onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                    />
                    <span>Featured</span>
                  </label>
                  <label className="filter-check-label">
                    <input
                      type="checkbox"
                      checked={form.isBestSeller}
                      onChange={(e) => setForm({ ...form, isBestSeller: e.target.checked })}
                    />
                    <span>Best Seller</span>
                  </label>
                  <label className="filter-check-label">
                    <input
                      type="checkbox"
                      checked={form.isNewArrival}
                      onChange={(e) => setForm({ ...form, isNewArrival: e.target.checked })}
                    />
                    <span>New Arrival</span>
                  </label>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 6 }}>
                  <button type="button" className="btn btn-ghost" onClick={() => setModalOpen(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    {editingId ? 'Save Changes' : 'Create Product'}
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
