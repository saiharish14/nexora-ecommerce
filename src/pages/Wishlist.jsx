import { Link } from 'react-router-dom';
import { GitCompareArrows, Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import { useCompare } from '../context/CompareContext';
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

export default function Wishlist() {
  const { wishlistItems, removeFromWishlist } = useWishlist();
  const { addToCart } = useCart();
  const { isCompared, toggleCompare } = useCompare();

  const handleMoveToCart = (product) => {
    addToCart(product, 1);
    removeFromWishlist(product.id);
  };

  const handleMoveAllToCart = () => {
    wishlistItems.forEach((product) => {
      if ((Number(product.stock) || 0) > 0) {
        addToCart(product, 1);
        removeFromWishlist(product.id);
      }
    });
  };

  return (
    <div className="container section-sm page-enter">
      <Breadcrumbs items={[{ label: 'Wishlist' }]} />

      <div className="section-header">
        <div>
          <h1 className="section-title">Saved Wishlist ({wishlistItems.length})</h1>
          <p className="section-subtitle">
            Keep track of the products you love and move them to your cart anytime.
          </p>
        </div>

        {wishlistItems.length > 0 && (
          <button type="button" className="btn btn-primary" onClick={handleMoveAllToCart}>
            <ShoppingBag size={16} />
            <span>Move All to Cart</span>
          </button>
        )}
      </div>

      {wishlistItems.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">
            <Heart size={28} />
          </div>
          <h3>Your wishlist is empty</h3>
          <p>
            Tap the heart icon on any product while browsing to save it here for later.
          </p>
          <Link to="/products" className="btn btn-primary">
            Discover Products
          </Link>
        </div>
      ) : (
        <div className="products-grid">
          {wishlistItems.map((product) => {
            const title = getProductTitle(product);
            const sellingPrice = getSellingPrice(product);
            const originalPrice = getOriginalPrice(product);
            const discountPct = getDiscountPercent(product);
            return (
              <article key={product.id} className="product-card">
                <div className="product-media">
                  <Link to={`/product/${product.id}`}>
                    <img
                      src={product.thumbnail}
                      alt={title}
                      className="product-img"
                      onError={handleProductImageError}
                    />
                  </Link>
                  {discountPct > 0 && (
                    <div className="product-badges">
                      <span className="product-discount-tag">-{discountPct}%</span>
                    </div>
                  )}
                </div>

                <div className="product-body">
                  <div className="product-brand-row">
                    <span>{product.brand}</span>
                    <span>{(Number(product.stock) || 0) > 0 ? 'In Stock' : 'Out of Stock'}</span>
                  </div>
                  <Link to={`/product/${product.id}`} className="product-title">
                    {title}
                  </Link>
                  <RatingStars rating={product.rating} count={product.reviewCount} size={13} />
                  <div className="product-price-row">
                    <span className="product-price">{formatPrice(sellingPrice)}</span>
                    {originalPrice > sellingPrice && (
                      <span className="product-original-price">
                        {formatPrice(originalPrice)}
                      </span>
                    )}
                  </div>

                  <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      style={{ flex: 1 }}
                      disabled={(Number(product.stock) || 0) <= 0}
                      onClick={() => handleMoveToCart(product)}
                    >
                      <ShoppingBag size={14} />
                      <span>Move to Cart</span>
                    </button>
                    <button
                      type="button"
                      className={`btn btn-outline btn-sm ${isCompared(product.id) ? 'btn-soft' : ''}`}
                      onClick={() => toggleCompare(product)}
                      aria-label="Compare product"
                      title={isCompared(product.id) ? 'Remove from comparison' : 'Compare'}
                    >
                      <GitCompareArrows size={14} />
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => removeFromWishlist(product.id)}
                      aria-label="Remove from wishlist"
                      title="Remove from wishlist"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
