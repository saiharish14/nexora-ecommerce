import { Link } from 'react-router-dom';
import { Eye, Heart, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { formatPrice } from '../utils/helpers';
import RatingStars from './RatingStars';

export default function ProductCard({ product, onQuickView }) {
  const { addToCart } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const wishlisted = isWishlisted(product.id);
  const outOfStock = product.stock <= 0;

  return (
    <article className="product-card">
      <div className="product-media">
        <Link to={`/product/${product.id}`} aria-label={product.name}>
          <img
            src={product.thumbnail}
            alt={product.name}
            className="product-img"
            loading="lazy"
          />
        </Link>

        <div className="product-badges">
          {product.discount > 0 && (
            <span className="product-discount-tag">-{product.discount}%</span>
          )}
          {outOfStock ? (
            <span className="badge badge-danger">Out of Stock</span>
          ) : product.isNewArrival ? (
            <span className="badge badge-purple">New</span>
          ) : null}
        </div>

        <button
          type="button"
          className={`product-wishlist-btn ${wishlisted ? 'is-active' : ''}`}
          onClick={() => toggleWishlist(product)}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          title={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
        >
          <Heart size={16} fill={wishlisted ? 'currentColor' : 'none'} />
        </button>

        <div className="product-hover-actions">
          {onQuickView && (
            <button
              type="button"
              className="product-quick-btn"
              onClick={() => onQuickView(product)}
            >
              <Eye size={14} />
              <span>Quick View</span>
            </button>
          )}
        </div>
      </div>

      <div className="product-body">
        <div className="product-brand-row">
          <span>{product.brand}</span>
          <span>{outOfStock ? 'Unavailable' : `${product.stock} left`}</span>
        </div>

        <Link to={`/product/${product.id}`} className="product-title">
          {product.name}
        </Link>

        <RatingStars rating={product.rating} count={product.reviewCount} size={13} />

        <div className="product-price-row">
          <span className="product-price">{formatPrice(product.price)}</span>
          {product.originalPrice > product.price && (
            <span className="product-original-price">
              {formatPrice(product.originalPrice)}
            </span>
          )}
        </div>

        <button
          type="button"
          className="product-add-btn"
          disabled={outOfStock}
          onClick={() => addToCart(product, 1)}
        >
          <ShoppingBag size={15} />
          <span>{outOfStock ? 'Out of Stock' : 'Add to Cart'}</span>
        </button>
      </div>
    </article>
  );
}
