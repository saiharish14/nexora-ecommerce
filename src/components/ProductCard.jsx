import { Link } from 'react-router-dom';
import { Eye, GitCompareArrows, Heart, ShoppingBag } from 'lucide-react';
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

export default function ProductCard({ product, onQuickView }) {
  const { addToCart } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const { isCompared, toggleCompare } = useCompare();

  const wishlisted = isWishlisted(product.id);
  const compared = isCompared(product.id);
  const outOfStock = (Number(product.stock) || 0) <= 0;
  const lowStock = !outOfStock && Number(product.stock) <= 5;

  const title = getProductTitle(product);
  const sellingPrice = getSellingPrice(product);
  const originalPrice = getOriginalPrice(product);
  const discountPct = getDiscountPercent(product);

  return (
    <article className="product-card">
      <div className="product-media">
        <Link to={`/product/${product.id}`} aria-label={title}>
          <img
            src={product.thumbnail}
            alt={title}
            className="product-img"
            loading="lazy"
            onError={handleProductImageError}
          />
        </Link>

        <div className="product-badges">
          {discountPct > 0 && <span className="product-discount-tag">-{discountPct}%</span>}
          {outOfStock ? (
            <span className="badge badge-danger">Out of Stock</span>
          ) : lowStock ? (
            <span className="badge badge-warning">Low Stock</span>
          ) : product.isNewArrival ? (
            <span className="badge badge-accent">New</span>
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
          <button
            type="button"
            className={`product-quick-btn ${compared ? 'is-compared' : ''}`}
            onClick={() => toggleCompare(product)}
            aria-label={compared ? 'Remove from comparison' : 'Add to comparison'}
            title={compared ? 'In Compare' : 'Compare'}
          >
            <GitCompareArrows size={14} />
            <span>{compared ? 'Added' : 'Compare'}</span>
          </button>
        </div>
      </div>

      <div className="product-body">
        <div className="product-brand-row">
          <span>{product.brand}</span>
          <span>{outOfStock ? 'Unavailable' : `${product.stock} in stock`}</span>
        </div>

        <Link to={`/product/${product.id}`} className="product-title" title={title}>
          {title}
        </Link>

        <RatingStars rating={product.rating} count={product.reviewCount} size={13} />

        <div className="product-price-row">
          <span className="product-price">{formatPrice(sellingPrice)}</span>
          {originalPrice > sellingPrice && (
            <span className="product-original-price">{formatPrice(originalPrice)}</span>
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
