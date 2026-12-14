import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Heart, Minus, Plus, ShoppingBag, X } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { formatPrice } from '../utils/helpers';
import RatingStars from './RatingStars';

export default function QuickViewModal({ product, onClose }) {
  const { addToCart } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();

  const [selectedSize, setSelectedSize] = useState(null);
  const [selectedColor, setSelectedColor] = useState(null);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (product) {
      setSelectedSize(product.sizes ? product.sizes[0] : null);
      setSelectedColor(product.colors ? product.colors[0] : null);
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

  const wishlisted = isWishlisted(product.id);
  const outOfStock = product.stock <= 0;

  return (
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
            <img src={product.images?.[0] || product.thumbnail} alt={product.name} />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <span className="badge badge-purple">{product.category}</span>
              <h2 style={{ fontSize: '1.4rem', marginTop: 8 }}>{product.name}</h2>
              <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: 4 }}>
                Brand: <strong>{product.brand}</strong>
              </div>
            </div>

            <RatingStars rating={product.rating} count={product.reviewCount} />

            <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
              <span style={{ fontSize: '1.5rem', fontWeight: 800 }}>
                {formatPrice(product.price)}
              </span>
              {product.originalPrice > product.price && (
                <>
                  <span style={{ textDecoration: 'line-through', color: 'var(--text-muted)' }}>
                    {formatPrice(product.originalPrice)}
                  </span>
                  <span className="badge badge-dark">{product.discount}% OFF</span>
                </>
              )}
            </div>

            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
              {product.description}
            </p>

            {product.sizes && (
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

            {product.colors && (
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

            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 6 }}>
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
                    color: selectedColor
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
                color: 'var(--accent-primary)',
                marginTop: 4
              }}
            >
              <span>View Full Specifications &amp; Reviews</span>
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
