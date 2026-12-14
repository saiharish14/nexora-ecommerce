import { useMemo, useState } from 'react';
import { Minus, Plus, Search } from 'lucide-react';
import { useCatalog } from '../../context/CatalogContext';
import { getProductTitle, handleProductImageError } from '../../utils/productHelpers';

export default function AdminInventory() {
  const { products, updateProductStock } = useCatalog();
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState('all'); // 'all' | 'low' | 'out' | 'healthy'
  const [draftStocks, setDraftStocks] = useState({});

  const summary = useMemo(() => {
    const out = products.filter((p) => (Number(p.stock) || 0) <= 0).length;
    const low = products.filter((p) => p.stock > 0 && p.stock <= 5).length;
    const healthy = products.filter((p) => p.stock > 5).length;
    return { total: products.length, out, low, healthy };
  }, [products]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products
      .filter((p) => {
        const s = Number(p.stock) || 0;
        if (tab === 'out' && s > 0) return false;
        if (tab === 'low' && (s <= 0 || s > 5)) return false;
        if (tab === 'healthy' && s <= 5) return false;
        if (q) {
          const hay = `${getProductTitle(p)} ${p.brand} ${p.category}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => (Number(a.stock) || 0) - (Number(b.stock) || 0));
  }, [products, search, tab]);

  return (
    <div className="page-enter">
      <div className="admin-page-head">
        <div>
          <h1 className="admin-page-title">Inventory Management</h1>
          <p className="admin-page-subtitle">
            Monitor stock levels and update product availability in real time.
          </p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="subcategory-pills" style={{ marginBottom: 16 }}>
        {[
          { key: 'all', label: `All Items (${summary.total})` },
          { key: 'out', label: `Out of Stock (${summary.out})` },
          { key: 'low', label: `Low Stock (${summary.low})` },
          { key: 'healthy', label: `Healthy (${summary.healthy})` }
        ].map((t) => (
          <button
            key={t.key}
            type="button"
            className={`subcategory-pill ${tab === t.key ? 'is-active' : ''}`}
            onClick={() => setTab(t.key)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="admin-toolbar">
        <div className="admin-search-wrap">
          <Search size={16} color="var(--text-muted)" />
          <input
            type="search"
            className="admin-search-input"
            placeholder="Search product or SKU..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search inventory"
          />
        </div>
      </div>

      <div className="admin-table-card">
        <div className="admin-table-scroll">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Department</th>
                <th>Availability</th>
                <th>Stock Level</th>
                <th>Quick Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.slice(0, 60).map((p) => {
                const title = getProductTitle(p);
                const currentStock = Number(p.stock) || 0;
                const draftVal =
                  draftStocks[p.id] !== undefined ? draftStocks[p.id] : String(currentStock);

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
                            {p.brand}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>{p.category}</td>
                    <td>
                      <span
                        className={`badge ${
                          currentStock <= 0
                            ? 'badge-danger'
                            : currentStock <= 5
                            ? 'badge-warning'
                            : 'badge-success'
                        }`}
                      >
                        {p.availability || (currentStock <= 0 ? 'Out of Stock' : currentStock <= 5 ? 'Low Stock' : 'In Stock')}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        <button
                          type="button"
                          className="qty-btn"
                          style={{ border: '1px solid var(--border-color)', borderRadius: 6 }}
                          onClick={() => updateProductStock(p.id, Math.max(0, currentStock - 1))}
                          aria-label={`Decrease stock for ${title}`}
                        >
                          <Minus size={13} />
                        </button>
                        <input
                          type="number"
                          min="0"
                          className="form-input"
                          style={{ width: 76, padding: '6px 8px', textAlign: 'center' }}
                          value={draftVal}
                          onChange={(e) =>
                            setDraftStocks((prev) => ({ ...prev, [p.id]: e.target.value }))
                          }
                          aria-label={`Stock input for ${title}`}
                        />
                        <button
                          type="button"
                          className="qty-btn"
                          style={{ border: '1px solid var(--border-color)', borderRadius: 6 }}
                          onClick={() => updateProductStock(p.id, currentStock + 1)}
                          aria-label={`Increase stock for ${title}`}
                        >
                          <Plus size={13} />
                        </button>
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => {
                            updateProductStock(p.id, Number(draftVal) || 0);
                            setDraftStocks((prev) => {
                              const next = { ...prev };
                              delete next[p.id];
                              return next;
                            });
                          }}
                        >
                          Save
                        </button>
                        {currentStock <= 5 && (
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() => updateProductStock(p.id, currentStock + 15)}
                          >
                            +15 Restock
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
    </div>
  );
}
