import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  GitCompareArrows,
  Heart,
  ShoppingBag,
  Trash2,
  X
} from 'lucide-react';
import { useCompare } from '../context/CompareContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { formatPrice } from '../utils/helpers';
import {
  getDiscountPercent,
  getOriginalPrice,
  getProductTitle,
  getSellingPrice,
  handleProductImageError
} from '../utils/productHelpers';
import Breadcrumbs from '../components/Breadcrumbs';
import RatingStars from '../components/RatingStars';

export default function Compare() {
  const { compareItems, maxCompare, removeFromCompare, clearCompare } = useCompare();
  const { addToCart } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();

  const lowestPrice = useMemo(() => {
    if (compareItems.length < 2) return null;
    return Math.min(...compareItems.map((p) => getSellingPrice(p)));
  }, [compareItems]);

  const highestRating = useMemo(() => {
    if (compareItems.length < 2) return null;
    return Math.max(...compareItems.map((p) => Number(p.rating) || 0));
  }, [compareItems]);

  const specKeys = useMemo(() => {
    const keys = new Set();
    compareItems.forEach((p) => {
      Object.keys(p.specifications || p.specs || {}).forEach((k) => {
        if (k !== 'Brand' && k !== 'Department') {
          keys.add(k);
        }
      });
    });
    return Array.from(keys);
  }, [compareItems]);

  const formatSpecLabel = (key) => key.replace(/([a-z])([A-Z])/g, '$1 $2');

  return (
    <div className="container section-sm page-enter">
      <Breadcrumbs items={[{ label: 'Compare Products' }]} />

      <div className="section-header">
        <div>
          <div className="section-eyebrow">Side-by-Side Comparison</div>
          <h1 className="section-title">
            Compare Products ({compareItems.length}/{maxCompare})
          </h1>
          <p className="section-subtitle">
            Evaluate pricing, ratings, features, variants, and specifications side by side.
          </p>
        </div>

        {compareItems.length > 0 && (
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <Link to="/products" className="btn btn-outline btn-sm">
              Add More Products
            </Link>
            <button type="button" className="btn btn-ghost btn-sm" onClick={clearCompare}>
              <Trash2 size={14} />
              <span>Clear All</span>
            </button>
          </div>
        )}
      </div>

      {compareItems.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">
            <GitCompareArrows size={28} />
          </div>
          <h3>No products selected for comparison</h3>
          <p>
            Tap the compare icon on any product card or product details page to compare up to{' '}
            {maxCompare} items side by side.
          </p>
          <Link to="/products" className="btn btn-primary">
            Explore Products
          </Link>
        </div>
      ) : (
        <div className="compare-table-wrap">
          <table className="compare-table">
            <thead>
              <tr>
                <th className="compare-feature-col">Product</th>
                {compareItems.map((product) => {
                  const title = getProductTitle(product);
                  const outOfStock = (Number(product.stock) || 0) <= 0;
                  const wishlisted = isWishlisted(product.id);
                  return (
                    <th key={product.id} className="compare-product-col">
                      <div className="compare-head-card">
                        <button
                          type="button"
                          className="compare-remove-btn"
                          onClick={() => removeFromCompare(product.id)}
                          aria-label={`Remove ${title} from compare`}
                          title="Remove from compare"
                        >
                          <X size={15} />
                        </button>
                        <Link to={`/product/${product.id}`} className="compare-head-img-link">
                          <img
                            src={product.thumbnail}
                            alt={title}
                            className="compare-head-img"
                            onError={handleProductImageError}
                          />
                        </Link>
                        <Link to={`/product/${product.id}`} className="compare-head-title">
                          {title}
                        </Link>
                        <div className="compare-head-actions">
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            style={{ flex: 1 }}
                            disabled={outOfStock}
                            onClick={() => addToCart(product, 1)}
                          >
                            <ShoppingBag size={14} />
                            <span>{outOfStock ? 'Unavailable' : 'Add to Cart'}</span>
                          </button>
                          <button
                            type="button"
                            className={`btn btn-outline btn-sm ${wishlisted ? 'btn-soft' : ''}`}
                            onClick={() => toggleWishlist(product)}
                            aria-label="Toggle wishlist"
                          >
                            <Heart size={14} fill={wishlisted ? 'currentColor' : 'none'} />
                          </button>
                        </div>
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>

            <tbody>
              <tr>
                <th>Price</th>
                {compareItems.map((p) => {
                  const selling = getSellingPrice(p);
                  const orig = getOriginalPrice(p);
                  const pct = getDiscountPercent(p);
                  const isBestPrice = lowestPrice !== null && selling === lowestPrice;
                  return (
                    <td key={p.id}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                        <strong style={{ fontSize: '1.05rem', color: 'var(--color-primary)' }}>
                          {formatPrice(selling)}
                        </strong>
                        {orig > selling && (
                          <span
                            style={{
                              textDecoration: 'line-through',
                              color: 'var(--text-muted)',
                              fontSize: '0.84rem'
                            }}
                          >
                            {formatPrice(orig)}
                          </span>
                        )}
                        {pct > 0 && <span className="badge badge-dark">-{pct}%</span>}
                        {isBestPrice && <span className="badge badge-accent">Best Price</span>}
                      </div>
                    </td>
                  );
                })}
              </tr>

              <tr>
                <th>Brand</th>
                {compareItems.map((p) => (
                  <td key={p.id}>{p.brand || '—'}</td>
                ))}
              </tr>

              <tr>
                <th>Department</th>
                {compareItems.map((p) => (
                  <td key={p.id}>
                    {p.category}
                    {p.subcategory ? ` · ${p.subcategory}` : ''}
                  </td>
                ))}
              </tr>

              <tr>
                <th>Customer Rating</th>
                {compareItems.map((p) => {
                  const isTopRated =
                    highestRating !== null && (Number(p.rating) || 0) === highestRating;
                  return (
                    <td key={p.id}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                        <RatingStars rating={p.rating} count={p.reviewCount} size={14} />
                        {isTopRated && <span className="badge badge-accent">Top Rated</span>}
                      </div>
                    </td>
                  );
                })}
              </tr>

              <tr>
                <th>Availability</th>
                {compareItems.map((p) => {
                  const stock = Number(p.stock) || 0;
                  return (
                    <td key={p.id}>
                      {stock > 0 ? (
                        <span className="badge badge-success">
                          {p.availability || 'In Stock'} ({stock})
                        </span>
                      ) : (
                        <span className="badge badge-danger">Out of Stock</span>
                      )}
                    </td>
                  );
                })}
              </tr>

              <tr>
                <th>Variants</th>
                {compareItems.map((p) => {
                  const parts = [];
                  if (p.sizes?.length) parts.push(`Sizes: ${p.sizes.join(', ')}`);
                  if (p.colors?.length) parts.push(`Colors: ${p.colors.join(', ')}`);
                  if (p.storageOptions?.length) {
                    parts.push(`Options: ${p.storageOptions.map((o) => o.label || o).join(', ')}`);
                  }
                  return (
                    <td key={p.id}>
                      {parts.length > 0 ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: '0.84rem' }}>
                          {parts.map((line) => (
                            <span key={line}>{line}</span>
                          ))}
                        </div>
                      ) : (
                        <span style={{ color: 'var(--text-muted)' }}>Standard configuration</span>
                      )}
                    </td>
                  );
                })}
              </tr>

              <tr>
                <th>Key Features</th>
                {compareItems.map((p) => (
                  <td key={p.id} style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                    {p.description || '—'}
                  </td>
                ))}
              </tr>

              {specKeys.map((key) => (
                <tr key={key}>
                  <th>{formatSpecLabel(key)}</th>
                  {compareItems.map((p) => {
                    const specs = p.specifications || p.specs || {};
                    return <td key={p.id}>{specs[key] || '—'}</td>;
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
