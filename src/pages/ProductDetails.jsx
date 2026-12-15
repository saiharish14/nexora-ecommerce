import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  GitCompareArrows,
  Heart,
  Minus,
  Plus,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Truck,
  X,
  Zap,
  ZoomIn
} from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useCompare } from '../context/CompareContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { fetchProductById } from '../services/productApi';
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
import ProductCard from '../components/ProductCard';
import QuickViewModal from '../components/QuickViewModal';
import ProductReviews from '../components/ProductReviews';
import { getSimilarAndAlternativeProducts } from '../utils/recommendationEngine';

export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { products, categories } = useCatalog();
  const { addToCart } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const { isCompared, toggleCompare } = useCompare();
  const { isAuthenticated, recentlyViewed, trackRecentlyViewed } = useAuth();
  const { showToast } = useToast();

  const catalogMatch = useMemo(
    () => products.find((p) => String(p.id) === String(id)) || null,
    [products, id]
  );

  const [fetchedProduct, setFetchedProduct] = useState(null);
  const [fetching, setFetching] = useState(false);

  useEffect(() => {
    if (catalogMatch) {
      setFetchedProduct(null);
      setFetching(false);
      return;
    }

    const controller = new AbortController();
    setFetching(true);
    fetchProductById(id, controller.signal)
      .then((item) => {
        setFetchedProduct(item);
      })
      .catch(() => {
        setFetchedProduct(null);
      })
      .finally(() => {
        setFetching(false);
      });

    return () => controller.abort();
  }, [id, catalogMatch]);

  const product = catalogMatch || fetchedProduct;

  const [activeImg, setActiveImg] = useState(0);
  const [zoomOrigin, setZoomOrigin] = useState('50% 50%');
  const [isZooming, setIsZooming] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [selectedSize, setSelectedSize] = useState(null);
  const [selectedColor, setSelectedColor] = useState(null);
  const [selectedStorage, setSelectedStorage] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [bundleCheckedIds, setBundleCheckedIds] = useState([]);

  const gallery = useMemo(() => {
    if (!product) return [];
    return product.images?.length ? product.images : [product.thumbnail];
  }, [product]);

  useEffect(() => {
    if (product) {
      setActiveImg(0);
      setQuantity(1);
      trackRecentlyViewed(product);
    }
    window.scrollTo(0, 0);
  }, [product?.id]);

  useEffect(() => {
    if (!product) return;
    setSelectedSize((prev) =>
      product.sizes?.length
        ? product.sizes.includes(prev)
          ? prev
          : product.sizes[0]
        : null
    );
    setSelectedColor((prev) =>
      product.colors?.length
        ? product.colors.includes(prev)
          ? prev
          : product.colors[0]
        : null
    );
    const storageLabels = (product.storageOptions || []).map((o) => o.label || o);
    setSelectedStorage((prev) =>
      storageLabels.length > 0
        ? storageLabels.includes(prev)
          ? prev
          : storageLabels[0]
        : null
    );
  }, [product?.id, product?.sizes, product?.colors, product?.storageOptions]);

  useEffect(() => {
    if (!lightboxOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setLightboxOpen(false);
      } else if (e.key === 'ArrowRight' && gallery.length > 1) {
        setActiveImg((idx) => (idx + 1) % gallery.length);
      } else if (e.key === 'ArrowLeft' && gallery.length > 1) {
        setActiveImg((idx) => (idx - 1 + gallery.length) % gallery.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxOpen, gallery.length]);

  const bundleItems = useMemo(() => {
    if (!product) return [];
    const sameDeptOther = products.filter(
      (p) =>
        String(p.id) !== String(product.id) &&
        p.category === product.category &&
        (Number(p.stock) || 0) > 0
    );
    const crossDept = products.filter(
      (p) =>
        String(p.id) !== String(product.id) &&
        p.category !== product.category &&
        p.isBestSeller &&
        (Number(p.stock) || 0) > 0
    );
    const combined = [...sameDeptOther.slice(0, 1), ...crossDept.slice(0, 2)].slice(0, 2);
    return [product, ...combined];
  }, [product, products]);

  useEffect(() => {
    setBundleCheckedIds(bundleItems.map((b) => String(b.id)));
  }, [product?.id, bundleItems.length]);

  const similarAlternatives = useMemo(
    () => getSimilarAndAlternativeProducts(product, products, 4),
    [product, products]
  );

  if (fetching && !product) {
    return (
      <div className="container section-sm page-enter">
        <div className="pdp-grid">
          <div className="skeleton" style={{ aspectRatio: '1 / 1', borderRadius: 16 }} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="skeleton" style={{ height: 24, width: '40%' }} />
            <div className="skeleton" style={{ height: 42, width: '85%' }} />
            <div className="skeleton" style={{ height: 28, width: '35%' }} />
            <div className="skeleton" style={{ height: 100, width: '100%' }} />
            <div className="skeleton" style={{ height: 50, width: '75%' }} />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container section">
        <div className="empty-state">
          <h3>Product not found</h3>
          <p>The item you are looking for may have moved or is currently unavailable.</p>
          <Link to="/products" className="btn btn-primary">
            Browse All Products
          </Link>
        </div>
      </div>
    );
  }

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
  const deptObj = categories.find((c) => c.name === product.category);

  const relatedProducts = (() => {
    const sameSub = products.filter(
      (p) =>
        p.category === product.category &&
        p.subcategory === product.subcategory &&
        String(p.id) !== String(product.id)
    );
    const sameDept = products.filter(
      (p) =>
        p.category === product.category &&
        p.subcategory !== product.subcategory &&
        String(p.id) !== String(product.id)
    );
    return [...sameSub, ...sameDept].slice(0, 4);
  })();

  const recentOthers = recentlyViewed
    .filter((p) => String(p.id) !== String(product.id))
    .slice(0, 4);

  const handleBuyNow = () => {
    addToCart(product, quantity, {
      size: selectedSize,
      color: selectedColor,
      storage: selectedStorage
    });
    if (!isAuthenticated) {
      showToast('Please sign in or create a demo profile to complete checkout.', 'info');
      navigate('/login', {
        state: { from: '/checkout', checkoutAuthRequired: true }
      });
      return;
    }
    navigate('/checkout');
  };

  const handleImageMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomOrigin(`${x.toFixed(1)}% ${y.toFixed(1)}%`);
  };

  const toggleBundleItem = (itemId) => {
    const strId = String(itemId);
    setBundleCheckedIds((prev) =>
      prev.includes(strId) ? prev.filter((idVal) => idVal !== strId) : [...prev, strId]
    );
  };

  const selectedBundleItems = bundleItems.filter((item) =>
    bundleCheckedIds.includes(String(item.id))
  );
  const bundleTotal = selectedBundleItems.reduce((sum, item) => {
    if (String(item.id) === String(product.id)) {
      return sum + sellingPrice;
    }
    return sum + getSellingPrice(item);
  }, 0);

  const handleAddBundleToCart = () => {
    selectedBundleItems.forEach((item) => {
      if (String(item.id) === String(product.id)) {
        addToCart(item, 1, {
          size: selectedSize,
          color: selectedColor,
          storage: selectedStorage
        });
      } else {
        addToCart(item, 1);
      }
    });
  };

  return (
    <div className="container section-sm page-enter">
      <Breadcrumbs
        items={[
          { label: 'Products', to: '/products' },
          {
            label: product.category,
            to: deptObj
              ? `/category/${deptObj.slug}`
              : `/products?category=${encodeURIComponent(product.category)}`
          },
          ...(product.subcategory
            ? [
                {
                  label: product.subcategory,
                  to: deptObj
                    ? `/category/${deptObj.slug}?subcategory=${encodeURIComponent(
                        product.subcategory
                      )}`
                    : undefined
                }
              ]
            : []),
          { label: title }
        ]}
      />

      <div className="surface-card pdp-surface">
        <div className="pdp-grid">
          <div className="pdp-gallery">
            <div
              className={`pdp-main-img-wrap ${isZooming ? 'is-zooming' : ''}`}
              onMouseEnter={() => setIsZooming(true)}
              onMouseLeave={() => setIsZooming(false)}
              onMouseMove={handleImageMouseMove}
              onClick={() => setLightboxOpen(true)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setLightboxOpen(true);
                }
              }}
              aria-label={`Open enlarged gallery view for ${title}`}
              title="Hover to zoom · Click to expand"
            >
              <img
                src={gallery[activeImg] || product.thumbnail}
                alt={title}
                style={{ transformOrigin: zoomOrigin }}
                onError={handleProductImageError}
              />
              <span className="pdp-zoom-hint">
                <ZoomIn size={14} />
                <span>Zoom ({activeImg + 1}/{gallery.length})</span>
              </span>
            </div>

            {gallery.length > 1 && (
              <div className="pdp-thumbs">
                {gallery.slice(0, 5).map((imgUrl, idx) => (
                  <button
                    key={imgUrl + idx}
                    type="button"
                    className={`pdp-thumb-btn ${activeImg === idx ? 'is-active' : ''}`}
                    onClick={() => setActiveImg(idx)}
                    aria-label={`View image ${idx + 1}`}
                    aria-pressed={activeImg === idx}
                  >
                    <img
                      src={imgUrl}
                      alt={`${title} thumbnail ${idx + 1}`}
                      onError={handleProductImageError}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="pdp-info">
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
                <span className="badge badge-purple">{product.category}</span>
                {product.subcategory && (
                  <span className="badge badge-soft-neutral">{product.subcategory}</span>
                )}
                {outOfStock ? (
                  <span className="badge badge-danger">Out of Stock</span>
                ) : (
                  <span className="badge badge-success">
                    <CheckCircle2 size={12} />
                    <span>
                      {product.availability || 'In Stock'} ({product.stock} available)
                    </span>
                  </span>
                )}
              </div>

              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                {product.brand}
              </div>
              <h1 style={{ fontSize: 'clamp(1.6rem, 3vw, 2.15rem)', marginTop: 4 }}>{title}</h1>
            </div>

            <RatingStars rating={product.rating} count={product.reviewCount} size={16} />

            <div className="pdp-price-block">
              <span className="pdp-price">{formatPrice(sellingPrice)}</span>
              {originalPrice > sellingPrice && (
                <>
                  <span className="pdp-original">{formatPrice(originalPrice)}</span>
                  <span className="badge badge-dark">Save {discountPct}%</span>
                </>
              )}
            </div>

            <p style={{ color: 'var(--text-secondary)', fontSize: '0.96rem', lineHeight: 1.7 }}>
              {product.description}
            </p>

            {Array.isArray(product.sizes) && product.sizes.length > 1 && (
              <div>
                <div style={{ fontSize: '0.85rem', fontWeight: 700, marginBottom: 8 }}>
                  Size: <span style={{ color: 'var(--color-primary)' }}>{selectedSize}</span>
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
                <div style={{ fontSize: '0.85rem', fontWeight: 700, marginBottom: 8 }}>
                  Configuration / Storage:{' '}
                  <span style={{ color: 'var(--color-primary)' }}>{selectedStorage}</span>
                </div>
                <div className="variant-chips">
                  {product.storageOptions.map((opt) => {
                    const label = opt.label || opt;
                    const delta = Number(opt.priceDelta) || 0;
                    return (
                      <button
                        key={label}
                        type="button"
                        className={`variant-chip ${selectedStorage === label ? 'is-active' : ''}`}
                        onClick={() => setSelectedStorage(label)}
                      >
                        {label}
                        {delta > 0 ? ` (+${formatPrice(delta)})` : delta < 0 ? ` (${formatPrice(delta)})` : ''}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {Array.isArray(product.colors) && product.colors.length > 1 && (
              <div>
                <div style={{ fontSize: '0.85rem', fontWeight: 700, marginBottom: 8 }}>
                  Color / Finish:{' '}
                  <span style={{ color: 'var(--color-primary)' }}>{selectedColor}</span>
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

            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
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
                  addToCart(product, quantity, {
                    size: selectedSize,
                    color: selectedColor,
                    storage: selectedStorage
                  })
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
                title={wishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
              >
                <Heart size={19} fill={wishlisted ? 'currentColor' : 'none'} />
              </button>

              <button
                type="button"
                className={`btn btn-outline btn-lg ${compared ? 'btn-soft' : ''}`}
                onClick={() => toggleCompare(product)}
                aria-label="Compare product"
                title={compared ? 'Remove from comparison' : 'Compare product'}
              >
                <GitCompareArrows size={19} />
              </button>
            </div>

            <div className="pdp-delivery-box">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Truck size={17} color="var(--color-primary)" />
                <span>
                  <strong>Free Express Delivery</strong> on orders over $100 ·{' '}
                  {product.specifications?.Shipping || product.specs?.Shipping}
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <RotateCcw size={17} color="var(--color-primary)" />
                <span>
                  {product.specifications?.ReturnPolicy ||
                    product.specs?.ReturnPolicy ||
                    '30-day hassle-free returns'}
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <ShieldCheck size={17} color="var(--color-primary)" />
                <span>
                  {product.specifications?.Warranty ||
                    product.specs?.Warranty ||
                    '1 Year Nexora Collective Protection'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Frequently Bought Together */}
      {bundleItems.length > 1 && (
        <section className="fbt-card">
          <div className="fbt-header">
            <div>
              <div className="section-eyebrow">Complete Your Setup</div>
              <h2 style={{ fontSize: '1.35rem' }}>Frequently Bought Together</h2>
            </div>
          </div>

          <div className="fbt-layout">
            <div className="fbt-items">
              {bundleItems.map((item, idx) => {
                const checked = bundleCheckedIds.includes(String(item.id));
                const itemTitle = getProductTitle(item);
                const itemPrice =
                  String(item.id) === String(product.id) ? sellingPrice : getSellingPrice(item);
                return (
                  <div key={item.id} className="fbt-item-wrap">
                    {idx > 0 && <span className="fbt-plus">+</span>}
                    <label className={`fbt-item ${checked ? 'is-selected' : ''}`}>
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleBundleItem(item.id)}
                        className="fbt-checkbox"
                      />
                      <img
                        src={item.thumbnail}
                        alt={itemTitle}
                        onError={handleProductImageError}
                      />
                      <div className="fbt-item-meta">
                        <span className="fbt-item-title">{itemTitle}</span>
                        <span className="fbt-item-price">{formatPrice(itemPrice)}</span>
                      </div>
                    </label>
                  </div>
                );
              })}
            </div>

            <div className="fbt-summary">
              <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                Bundle Price ({selectedBundleItems.length} item
                {selectedBundleItems.length === 1 ? '' : 's'})
              </div>
              <div style={{ fontSize: '1.6rem', fontWeight: 800, margin: '4px 0 12px' }}>
                {formatPrice(bundleTotal)}
              </div>
              <button
                type="button"
                className="btn btn-primary btn-full"
                disabled={selectedBundleItems.length === 0}
                onClick={handleAddBundleToCart}
              >
                <Check size={16} />
                <span>Add Selected to Cart</span>
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Specifications */}
      <div className="pdp-tabs">
        <div className="surface-card">
          <h2 style={{ fontSize: '1.25rem', marginBottom: 12 }}>Product Specifications</h2>
          <table className="specs-table">
            <tbody>
              {Object.entries(product.specifications || product.specs || {}).map(([key, val]) => (
                <tr key={key}>
                  <th>{key}</th>
                  <td>{val}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Product Reviews & Demo Submission */}
      <ProductReviews product={product} />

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

      {/* Similar & Alternative Suggestions */}
      {similarAlternatives.length > 0 && (
        <section className="section-sm" style={{ paddingBottom: 24 }}>
          <div className="section-header">
            <div>
              <div className="section-eyebrow">Compare Other Brands &amp; Price Points</div>
              <h2 className="section-title">Similar &amp; Alternative Picks</h2>
            </div>
          </div>
          <div className="products-grid">
            {similarAlternatives.map((p) => (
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

      {lightboxOpen &&
        createPortal(
          <div
            className="modal-backdrop"
            onClick={() => setLightboxOpen(false)}
            role="dialog"
            aria-modal="true"
            aria-label="Expanded product image"
          >
            <div className="lightbox-card" onClick={(e) => e.stopPropagation()}>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setLightboxOpen(false)}
                aria-label="Close image zoom"
              >
                <X size={18} />
              </button>

              {gallery.length > 1 && (
                <button
                  type="button"
                  className="lightbox-nav-btn lightbox-prev"
                  onClick={() =>
                    setActiveImg((idx) => (idx - 1 + gallery.length) % gallery.length)
                  }
                  aria-label="Previous image"
                >
                  <ChevronLeft size={20} />
                </button>
              )}

              <img
                src={gallery[activeImg] || product.thumbnail}
                alt={`${title} view ${activeImg + 1}`}
                onError={handleProductImageError}
              />

              {gallery.length > 1 && (
                <button
                  type="button"
                  className="lightbox-nav-btn lightbox-next"
                  onClick={() => setActiveImg((idx) => (idx + 1) % gallery.length)}
                  aria-label="Next image"
                >
                  <ChevronRight size={20} />
                </button>
              )}

              <div className="lightbox-counter">
                {activeImg + 1} / {gallery.length}
              </div>
            </div>
          </div>,
          document.body
        )}

      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </div>
  );
}
