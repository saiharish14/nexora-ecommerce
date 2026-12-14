import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  CheckCircle2,
  Heart,
  Minus,
  Plus,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Truck,
  Zap
} from 'lucide-react';
import { products } from '../data/products';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import { formatPrice } from '../utils/helpers';
import Breadcrumbs from '../components/Breadcrumbs';
import RatingStars from '../components/RatingStars';
import ProductCard from '../components/ProductCard';
import QuickViewModal from '../components/QuickViewModal';

export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const { recentlyViewed, trackRecentlyViewed } = useAuth();

  const product = useMemo(
    () => products.find((p) => String(p.id) === String(id)),
    [id]
  );

  const [activeImg, setActiveImg] = useState(0);
  const [selectedSize, setSelectedSize] = useState(null);
  const [selectedColor, setSelectedColor] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  useEffect(() => {
    if (product) {
      setActiveImg(0);
      setSelectedSize(product.sizes ? product.sizes[0] : null);
      setSelectedColor(product.colors ? product.colors[0] : null);
      setQuantity(1);
      trackRecentlyViewed(product);
    }
    window.scrollTo(0, 0);
  }, [product?.id]);

  if (!product) {
    return (
      <div className="container section">
        <div className="empty-state">
          <h3>Product not found</h3>
          <p>The item you are looking for may have moved or is no longer listed.</p>
          <Link to="/products" className="btn btn-primary">
            Browse All Products
          </Link>
        </div>
      </div>
    );
  }

  const gallery = product.images?.length ? product.images : [product.thumbnail];
  const wishlisted = isWishlisted(product.id);
  const outOfStock = product.stock <= 0;

  const relatedProducts = products
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 4);

  const recentOthers = recentlyViewed.filter((p) => p.id !== product.id).slice(0, 4);

  const handleBuyNow = () => {
    addToCart(product, quantity, { size: selectedSize, color: selectedColor });
    navigate('/checkout');
  };

  return (
    <div className="container section-sm page-enter">
      <Breadcrumbs
        items={[
          { label: 'Products', to: '/products' },
          {
            label: product.category,
            to: `/products?category=${encodeURIComponent(product.category)}`
          },
          { label: product.name }
        ]}
      />

      <div className="pdp-grid">
        <div className="pdp-gallery">
          <div className="pdp-main-img-wrap">
            <img src={gallery[activeImg] || product.thumbnail} alt={product.name} />
          </div>

          {gallery.length > 1 && (
            <div className="pdp-thumbs">
              {gallery.slice(0, 4).map((imgUrl, idx) => (
                <button
                  key={imgUrl + idx}
                  type="button"
                  className={`pdp-thumb-btn ${activeImg === idx ? 'is-active' : ''}`}
                  onClick={() => setActiveImg(idx)}
                  aria-label={`View image ${idx + 1}`}
                >
                  <img src={imgUrl} alt={`${product.name} thumbnail ${idx + 1}`} />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="pdp-info">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
              <span className="badge badge-purple">{product.category}</span>
              {outOfStock ? (
                <span className="badge badge-danger">Out of Stock</span>
              ) : (
                <span className="badge badge-success">
                  <CheckCircle2 size={12} />
                  <span>In Stock ({product.stock} available)</span>
                </span>
              )}
            </div>

            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>
              {product.brand}
            </div>
            <h1 style={{ fontSize: 'clamp(1.6rem, 3vw, 2.15rem)', marginTop: 4 }}>
              {product.name}
            </h1>
          </div>

          <RatingStars rating={product.rating} count={product.reviewCount} size={16} />

          <div className="pdp-price-block">
            <span className="pdp-price">{formatPrice(product.price)}</span>
            {product.originalPrice > product.price && (
              <>
                <span className="pdp-original">{formatPrice(product.originalPrice)}</span>
                <span className="badge badge-dark">Save {product.discount}%</span>
              </>
            )}
          </div>

          <p style={{ color: 'var(--text-secondary)', fontSize: '0.96rem', lineHeight: 1.7 }}>
            {product.description}
          </p>

          {product.sizes && (
            <div>
              <div style={{ fontSize: '0.85rem', fontWeight: 700, marginBottom: 8 }}>
                Size: <span style={{ color: 'var(--accent-primary)' }}>{selectedSize}</span>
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
              <div style={{ fontSize: '0.85rem', fontWeight: 700, marginBottom: 8 }}>
                Color / Finish:{' '}
                <span style={{ color: 'var(--accent-primary)' }}>{selectedColor}</span>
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

          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <div className="qty-control">
              <button
                type="button"
                className="qty-btn"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                disabled={outOfStock}
                aria-label="Decrease quantity"
              >
                <Minus size={15} />
              </button>
              <span className="qty-value">{quantity}</span>
              <button
                type="button"
                className="qty-btn"
                onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                disabled={outOfStock}
                aria-label="Increase quantity"
              >
                <Plus size={15} />
              </button>
            </div>

            <button
              type="button"
              className="btn btn-primary btn-lg"
              style={{ flex: 1, minWidth: 160 }}
              disabled={outOfStock}
              onClick={() =>
                addToCart(product, quantity, { size: selectedSize, color: selectedColor })
              }
            >
              <ShoppingBag size={18} />
              <span>{outOfStock ? 'Out of Stock' : 'Add to Cart'}</span>
            </button>

            <button
              type="button"
              className="btn btn-accent btn-lg"
              disabled={outOfStock}
              onClick={handleBuyNow}
            >
              <Zap size={18} />
              <span>Buy Now</span>
            </button>

            <button
              type="button"
              className={`btn btn-outline btn-lg ${wishlisted ? 'btn-soft' : ''}`}
              onClick={() => toggleWishlist(product)}
              aria-label="Add to wishlist"
            >
              <Heart size={19} fill={wishlisted ? 'currentColor' : 'none'} />
            </button>
          </div>

          <div className="pdp-delivery-box">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Truck size={17} color="var(--accent-primary)" />
              <span>
                <strong>Free Express Delivery</strong> on orders over $100 · {product.specs?.Shipping}
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <RotateCcw size={17} color="var(--accent-primary)" />
              <span>{product.specs?.ReturnPolicy || '30-day hassle-free returns'}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <ShieldCheck size={17} color="var(--accent-primary)" />
              <span>{product.specs?.Warranty || '1 Year Nexora Store Protection'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Specifications & Reviews */}
      <div className="pdp-tabs">
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: 36
          }}
        >
          <div>
            <h2 style={{ fontSize: '1.25rem', marginBottom: 12 }}>Product Specifications</h2>
            <table className="specs-table">
              <tbody>
                {Object.entries(product.specs || {}).map(([key, val]) => (
                  <tr key={key}>
                    <th>{key}</th>
                    <td>{val}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div>
            <h2 style={{ fontSize: '1.25rem', marginBottom: 12 }}>Customer Reviews</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {(product.reviews || []).map((rev, i) => (
                <div
                  key={i}
                  style={{
                    padding: 16,
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-light)',
                    backgroundColor: 'var(--bg-subtle)'
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: 6
                    }}
                  >
                    <strong style={{ fontSize: '0.9rem' }}>{rev.reviewerName}</strong>
                    <RatingStars rating={rev.rating} size={13} />
                  </div>
                  <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                    {rev.comment}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="section" style={{ paddingBottom: 24 }}>
          <div className="section-header">
            <div>
              <div className="section-eyebrow">You May Also Like</div>
              <h2 className="section-title">Related Products</h2>
            </div>
          </div>
          <div className="products-grid">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} onQuickView={setQuickViewProduct} />
            ))}
          </div>
        </section>
      )}

      {/* Recently Viewed */}
      {recentOthers.length > 0 && (
        <section className="section-sm">
          <div className="section-header">
            <div>
              <div className="section-eyebrow">Your History</div>
              <h2 className="section-title">Recently Viewed</h2>
            </div>
          </div>
          <div className="products-grid">
            {recentOthers.map((p) => (
              <ProductCard key={p.id} product={p} onQuickView={setQuickViewProduct} />
            ))}
          </div>
        </section>
      )}

      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </div>
  );
}
