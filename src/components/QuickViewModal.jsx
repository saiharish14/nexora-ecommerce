import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { ArrowRight, GitCompareArrows, Heart, Minus, Plus, ShoppingBag, X } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useCompare } from '../context/CompareContext';
import { formatPrice } from '../utils/helpers';
import {
  getDiscountPercent,
  getOriginalPrice,
  getProductTitle,
  getSellingPrice,
  handleProductImageError
} from '../utils/productHelpers';
import RatingStars from './RatingStars';

export default function QuickViewModal({ product, onClose }) {
  const { addToCart } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const { isCompared, toggleCompare } = useCompare();

  const [selectedSize, setSelectedSize] = useState(null);
  const [selectedColor, setSelectedColor] = useState(null);
  const [selectedStorage, setSelectedStorage] = useState(null);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (product) {
      setSelectedSize(product.sizes?.length ? product.sizes[0] : null);
      setSelectedColor(product.colors?.length ? product.colors[0] : null);
      const firstStorage = product.storageOptions?.length ? product.storageOptions[0] : null;
      setSelectedStorage(firstStorage ? firstStorage.label || firstStorage : null);
      setQuantity(1);
    }
  }, [product]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  if (!product) return null;

  const title = getProductTitle(product);
  const baseSelling = getSellingPrice(product);
  const baseOriginal = getOriginalPrice(product);
  const matchedStorage = product.storageOptions?.find(
    (opt) => (opt.label || opt) === selectedStorage
  );
  const storageDelta = Number(matchedStorage?.priceDelta) || 0;
  const sellingPrice = Math.max(1, Number((baseSelling + storageDelta).toFixed(2)));
  const originalPrice = Math.max(sellingPrice, Number((baseOriginal + storageDelta).toFixed(2)));
  const discountPct = getDiscountPercent(product);
  const wishlisted = isWishlisted(product.id);
  const compared = isCompared(product.id);
  const outOfStock = (Number(product.stock) || 0) <= 0;

  return createPortal(
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="modal-close-btn"
          onClick={onClose}
          aria-label="Close quick view"
        >
          <X size={18} />
        </button>

        <div className="quickview-grid">
          <div className="quickview-img-wrap">
            <img
              src={product.images?.[0] || product.thumbnail}
              alt={title}
              onError={handleProductImageError}
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <span className="badge badge-purple">{product.category}</span>
                {product.subcategory && (
                  <span className="badge badge-soft-neutral">{product.subcategory}</span>
                )}
              </div>
              <h2 style={{ fontSize: '1.4rem', marginTop: 8 }}>{title}</h2>
              <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: 4 }}>
                Brand: <strong>{product.brand}</strong>
              </div>
            </div>

            <RatingStars rating={product.rating} count={product.reviewCount} />

            <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
              <span style={{ fontSize: '1.5rem', fontWeight: 800 }}>
                {formatPrice(sellingPrice)}
              </span>
              {originalPrice > sellingPrice && (
                <>
                  <span style={{ textDecoration: 'line-through', color: 'var(--text-muted)' }}>
                    {formatPrice(originalPrice)}
                  </span>
                  <span className="badge badge-dark">{discountPct}% OFF</span>
                </>
              )}
            </div>

            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
              {product.description}
            </p>

            {Array.isArray(product.sizes) && product.sizes.length > 1 && (
              <div>
                <div style={{ fontSize: '0.82rem', fontWeight: 700, marginBottom: 6 }}>
                  Select Size
                </div>
                <div className="variant-chips">
                  {product.sizes.map((size) => (
                    <button
                      key={size}
                      type="button"
                      className={`variant-chip ${selectedSize === size ? 'is-active' : ''}`}
                      onClick={() => setSelectedSize(size)}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {Array.isArray(product.storageOptions) && product.storageOptions.length > 1 && (
              <div>
                <div style={{ fontSize: '0.82rem', fontWeight: 700, marginBottom: 6 }}>
                  Configuration / Storage
                </div>
                <div className="variant-chips">
                  {product.storageOptions.map((opt) => {
                    const label = opt.label || opt;
                    return (
                      <button
                        key={label}
                        type="button"
                        className={`variant-chip ${selectedStorage === label ? 'is-active' : ''}`}
                        onClick={() => setSelectedStorage(label)}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {Array.isArray(product.colors) && product.colors.length > 1 && (
              <div>
                <div style={{ fontSize: '0.82rem', fontWeight: 700, marginBottom: 6 }}>
                  Finish / Color
                </div>
                <div className="variant-chips">
                  {product.colors.map((color) => (
                    <button
                      key={color}
                      type="button"
                      className={`variant-chip ${selectedColor === color ? 'is-active' : ''}`}
                      onClick={() => setSelectedColor(color)}
                    >
                      {color}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 6, flexWrap: 'wrap' }}>
              <div className="qty-control">
                <button
                  type="button"
                  className="qty-btn"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={outOfStock}
                  aria-label="Decrease quantity"
                >
                  <Minus size={14} />
                </button>
                <span className="qty-value">{quantity}</span>
                <button
                  type="button"
                  className="qty-btn"
                  onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                  disabled={outOfStock}
                  aria-label="Increase quantity"
                >
                  <Plus size={14} />
                </button>
              </div>

              <button
                type="button"
                className="btn btn-primary"
                style={{ flex: 1 }}
                disabled={outOfStock}
                onClick={() => {
                  addToCart(product, quantity, {
                    size: selectedSize,
                    color: selectedColor,
                    storage: selectedStorage
                  });
                  onClose();
                }}
              >
                <ShoppingBag size={17} />
                <span>{outOfStock ? 'Out of Stock' : 'Add to Cart'}</span>
              </button>

              <button
                type="button"
                className={`btn btn-outline ${wishlisted ? 'btn-soft' : ''}`}
                onClick={() => toggleWishlist(product)}
                aria-label="Toggle wishlist"
              >
                <Heart size={18} fill={wishlisted ? 'currentColor' : 'none'} />
              </button>

              <button
                type="button"
                className={`btn btn-outline ${compared ? 'btn-soft' : ''}`}
                onClick={() => toggleCompare(product)}
                aria-label="Toggle product comparison"
                title={compared ? 'Remove from comparison' : 'Compare'}
              >
                <GitCompareArrows size={18} />
              </button>
            </div>

            <Link
              to={`/product/${product.id}`}
              onClick={onClose}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                fontSize: '0.88rem',
                fontWeight: 600,
                color: 'var(--color-primary)',
                marginTop: 4
              }}
            >
              <span>View Full Specifications &amp; Reviews</span>
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
