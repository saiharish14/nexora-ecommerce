import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  Copy,
  Mail,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Trash2,
  Truck
} from 'lucide-react';
import HeroBanner from '../components/HeroBanner';
import CategoryCard from '../components/CategoryCard';
import ProductCard from '../components/ProductCard';
import QuickViewModal from '../components/QuickViewModal';
import RatingStars from '../components/RatingStars';
import SkeletonCard from '../components/SkeletonCard';
import { featuredBrands } from '../data/categories';
import { useCatalog } from '../context/CatalogContext';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';
import { useToast } from '../context/ToastContext';
import { getStoredJSON, setStoredJSON } from '../utils/helpers';
import {
  getBudgetRecommendations,
  getSmartRecommendations
} from '../utils/recommendationEngine';

const TESTIMONIALS = [
  {
    name: 'Maya Lin',
    role: 'Product Designer · Seattle',
    rating: 5,
    quote:
      'Nexora Collective feels effortlessly refined. My studio headphones and espresso machine arrived within two days with zero clutter.'
  },
  {
    name: 'Rohan Kapoor',
    role: 'Software Architect · Austin',
    rating: 5,
    quote:
      'Clean department filtering, live stock indicators, and smooth quick-view controls make comparing gear effortless.'
  },
  {
    name: 'Claire Dubois',
    role: 'Creative Director · New York',
    rating: 5,
    quote:
      'Having fashion, beauty, and home appliances curated in one cohesive light aesthetic saved me hours of browsing.'
  }
];

export default function Home() {
  const {
    products,
    categories,
    loading,
    fromFallback,
    error,
    reloadCatalog,
    searchHistory,
    clearSearchHistory
  } = useCatalog();
  const { recentlyViewed, clearRecentlyViewed } = useAuth();
  const { wishlistItems } = useWishlist();
  const { showToast } = useToast();

  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [selectedBudget, setSelectedBudget] = useState(100);
  const [copiedCode, setCopiedCode] = useState(false);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribed, setSubscribed] = useState(() =>
    getStoredJSON('nexora_newsletter_subscribed', false)
  );

  const categoryCounts = useMemo(() => {
    const counts = {};
    products.forEach((p) => {
      counts[p.category] = (counts[p.category] || 0) + 1;
    });
    return counts;
  }, [products]);

  const featuredProducts = useMemo(
    () => products.filter((p) => p.isFeatured).slice(0, 8),
    [products]
  );

  const trendingProducts = useMemo(
    () => products.filter((p) => p.isTrending).slice(0, 8),
    [products]
  );

  const bestSellers = useMemo(
    () => products.filter((p) => p.isBestSeller).slice(0, 8),
    [products]
  );

  const newArrivals = useMemo(
    () => products.filter((p) => p.isNewArrival).slice(0, 8),
    [products]
  );

  const personalizedRecs = useMemo(
    () =>
      getSmartRecommendations({
        products,
        recentlyViewed,
        wishlistItems,
        searchHistory,
        limit: 4
      }),
    [products, recentlyViewed, wishlistItems, searchHistory]
  );

  const budgetRecs = useMemo(
    () => getBudgetRecommendations(products, selectedBudget, 4),
    [products, selectedBudget]
  );

  const handleClearLocalBrowsing = () => {
    clearRecentlyViewed();
    clearSearchHistory();
  };

  const handleCopyCode = () => {
    navigator.clipboard?.writeText('NEXORA15').catch(() => {});
    setCopiedCode(true);
    showToast('Coupon code NEXORA15 copied!', 'success');
    setTimeout(() => setCopiedCode(false), 2500);
  };

  const handleNewsletterSubmit = (e) => {
    e.preventDefault();
    const email = newsletterEmail.trim();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showToast('Please enter a valid email address.', 'error');
      return;
    }
    setSubscribed(true);
    setStoredJSON('nexora_newsletter_subscribed', true);
    setNewsletterEmail('');
    showToast('Subscribed to Nexora Collective insider drops!', 'success');
  };

  return (
    <div className="page-enter">
      <HeroBanner />

      {/* Trust Highlights */}
      <section className="section-sm" style={{ paddingTop: 0 }}>
        <div className="container">
          {fromFallback && error && (
            <div className="api-notice-banner" style={{ marginBottom: 16 }}>
              <span>Showing offline curated catalog. Live API sync unavailable right now.</span>
              <button type="button" className="btn btn-outline btn-sm" onClick={reloadCatalog}>
                <RefreshCw size={14} />
                <span>Retry Sync</span>
              </button>
            </div>
          )}

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: 16
            }}
          >
            {[
              {
                icon: Truck,
                title: 'Express Free Shipping',
                desc: 'Complimentary on orders over $100'
              },
              {
                icon: ShieldCheck,
                title: 'Authentic Brands Only',
                desc: 'Verified warranty & 30-day returns'
              },
              {
                icon: Sparkles,
                title: '8 Curated Departments',
                desc: `${products.length}+ products across tech, home & style`
              }
            ].map((item) => (
              <div
                key={item.title}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 14,
                  padding: '16px 20px',
                  backgroundColor: 'var(--bg-surface)',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border-color)'
                }}
              >
                <div
                  style={{
                    width: 42,
                    height: 42,
                    borderRadius: 'var(--radius-sm)',
                    backgroundColor: 'var(--accent-soft)',
                    color: 'var(--accent-primary)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0
                  }}
                >
                  <item.icon size={20} />
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>{item.title}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    {item.desc}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Shop by Category */}
      <section className="section" id="departments">
        <div className="container">
          <div className="section-header">
            <div>
              <div className="section-eyebrow">8 Signature Departments</div>
              <h2 className="section-title">Shop by Category</h2>
              <p className="section-subtitle">
                Discover More. Shop Better — explore electronics, fashion, footwear, home &amp;
                appliances.
              </p>
            </div>
            <Link to="/products" className="btn btn-outline btn-sm">
              <span>Browse Full Catalog</span>
              <ArrowRight size={15} />
            </Link>
          </div>

          <div className="categories-grid">
            {categories.map((cat) => (
              <CategoryCard
                key={cat.id}
                category={cat}
                productCount={categoryCounts[cat.name] || 0}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="section" style={{ backgroundColor: 'var(--bg-secondary)' }}>
        <div className="container">
          <div className="section-header">
            <div>
              <div className="section-eyebrow">Editor&apos;s Selection</div>
              <h2 className="section-title">Featured Products</h2>
              <p className="section-subtitle">
                Standout flagship devices, smart appliances, and refined essentials.
              </p>
            </div>
            <Link to="/products?sort=recommended" className="btn btn-outline btn-sm">
              <span>View Featured</span>
              <ArrowRight size={15} />
            </Link>
          </div>

          <div className="products-grid">
            {loading && products.length === 0
              ? Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)
              : featuredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onQuickView={setQuickViewProduct}
                  />
                ))}
          </div>
        </div>
      </section>

      {/* Special Discount Banner */}
      <section className="section">
        <div className="container">
          <div className="promo-banner">
            <div className="promo-banner-content">
              <span className="badge badge-purple">Limited-Time Privilege</span>
              <h2 className="promo-banner-title">Take 15% Off Your Next Order</h2>
              <p className="promo-banner-desc">
                Apply promo code <strong>NEXORA15</strong> at checkout on orders over $50, or
                unlock 25% off orders above $250 with <strong>PURPLE25</strong>.
              </p>
              <Link to="/products" className="hero-btn-primary">
                <span>Shop With Code</span>
                <ArrowRight size={17} />
              </Link>
            </div>

            <div className="promo-code-box">
              <div className="promo-code-label">Tap to Copy Promo Code</div>
              <div className="promo-code-val">NEXORA15</div>
              <button
                type="button"
                className="btn btn-soft btn-sm"
                style={{ marginTop: 12 }}
                onClick={handleCopyCode}
              >
                {copiedCode ? <Check size={14} /> : <Copy size={14} />}
                <span>{copiedCode ? 'Copied!' : 'Copy Code'}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Trending Products */}
      <section className="section" style={{ paddingTop: 16 }}>
        <div className="container">
          <div className="section-header">
            <div>
              <div className="section-eyebrow">Most Wanted</div>
              <h2 className="section-title">Trending Products</h2>
              <p className="section-subtitle">
                High-demand pieces shoppers are adding to their carts right now.
              </p>
            </div>
            <Link to="/products?sort=popularity" className="btn btn-outline btn-sm">
              <span>Explore Trending</span>
              <ArrowRight size={15} />
            </Link>
          </div>

          <div className="products-grid">
            {trendingProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onQuickView={setQuickViewProduct}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Seasonal Collections Split Promo */}
      <section className="section-sm">
        <div className="container">
          <div className="promo-split-grid">
            <Link to="/category/home-appliances" className="promo-split-card">
              <div>
                <span className="badge badge-purple">Seasonal Collection</span>
                <h3>Smart Living &amp; Home Appliances</h3>
                <p>Precision espresso makers, LiDAR vacuums, and HEPA air care.</p>
                <span className="promo-split-link">
                  Shop Home Appliances <ArrowRight size={15} />
                </span>
              </div>
              <img src="/images/custom/espresso-machine.jpg" alt="Smart Home Appliances" />
            </Link>

            <Link to="/category/sports-fitness" className="promo-split-card">
              <div>
                <span className="badge badge-purple">Active Studio Edit</span>
                <h3>Sports, Yoga &amp; Home Gym</h3>
                <p>Adjustable cast-iron dumbbells, cork alignment mats, and outdoor gear.</p>
                <span className="promo-split-link">
                  Shop Sports &amp; Fitness <ArrowRight size={15} />
                </span>
              </div>
              <img src="/images/custom/yoga-mat.jpg" alt="Sports and Fitness Gear" />
            </Link>
          </div>
        </div>
      </section>

      {/* Best Sellers */}
      <section className="section" style={{ backgroundColor: 'var(--bg-secondary)' }}>
        <div className="container">
          <div className="section-header">
            <div>
              <div className="section-eyebrow">Customer Favorites</div>
              <h2 className="section-title">Best Sellers</h2>
              <p className="section-subtitle">
                Top-rated essentials backed by catalog &amp; demo ratings.
              </p>
            </div>
            <Link to="/products?sort=top-rated" className="btn btn-outline btn-sm">
              <span>View Top Rated</span>
              <ArrowRight size={15} />
            </Link>
          </div>

          <div className="products-grid">
            {bestSellers.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onQuickView={setQuickViewProduct}
              />
            ))}
          </div>
        </div>
      </section>

      {/* New Arrivals */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <div className="section-eyebrow">Just Landed</div>
              <h2 className="section-title">New Arrivals</h2>
              <p className="section-subtitle">
                Fresh additions across electronics, footwear, accessories, and home appliances.
              </p>
            </div>
            <Link to="/products?sort=newest" className="btn btn-outline btn-sm">
              <span>See All New</span>
              <ArrowRight size={15} />
            </Link>
          </div>

          <div className="products-grid">
            {newArrivals.slice(0, 4).map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onQuickView={setQuickViewProduct}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Recently Viewed Products */}
      {recentlyViewed.length > 0 && (
        <section className="section" style={{ backgroundColor: 'var(--bg-secondary)' }}>
          <div className="container">
            <div className="section-header">
              <div>
                <div className="section-eyebrow">Pick Up Where You Left Off</div>
                <h2 className="section-title">Recently Viewed</h2>
              </div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={handleClearLocalBrowsing}
                >
                  <Trash2 size={14} />
                  <span>Clear Browsing History</span>
                </button>
                <Link to="/products" className="btn btn-outline btn-sm">
                  <span>Continue Exploring</span>
                  <ArrowRight size={15} />
                </Link>
              </div>
            </div>

            <div className="products-grid">
              {recentlyViewed.slice(0, 4).map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onQuickView={setQuickViewProduct}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Smart Personalized Recommendations */}
      {personalizedRecs.items.length > 0 && (
        <section className="section">
          <div className="container">
            <div className="section-header">
              <div>
                <div className="section-eyebrow">
                  {personalizedRecs.hasPersonalSignals ? 'Tailored to Your Activity' : 'Smart Catalog Picks'}
                </div>
                <h2 className="section-title">Recommended For You</h2>
                <p className="section-subtitle">{personalizedRecs.basisLabel}</p>
              </div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                {(recentlyViewed.length > 0 || searchHistory.length > 0) && (
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={handleClearLocalBrowsing}
                  >
                    <Trash2 size={14} />
                    <span>Clear History</span>
                  </button>
                )}
                <Link to="/products?sort=recommended" className="btn btn-outline btn-sm">
                  <span>Explore More</span>
                  <ArrowRight size={15} />
                </Link>
              </div>
            </div>

            <div className="products-grid">
              {personalizedRecs.items.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onQuickView={setQuickViewProduct}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Smart Budget Picks */}
      <section className="section" style={{ backgroundColor: 'var(--bg-secondary)' }}>
        <div className="container">
          <div className="section-header">
            <div>
              <div className="section-eyebrow">Budget-Smart Curation</div>
              <h2 className="section-title">Top Picks Under Your Budget</h2>
              <p className="section-subtitle">
                Filter high-rated in-stock picks instantaneously by price ceiling.
              </p>
            </div>
            <div className="subcategory-pills" style={{ marginBottom: 0 }}>
              {[50, 100, 250].map((cap) => (
                <button
                  key={cap}
                  type="button"
                  className={`subcategory-pill ${selectedBudget === cap ? 'is-active' : ''}`}
                  onClick={() => setSelectedBudget(cap)}
                >
                  Under ${cap}
                </button>
              ))}
            </div>
          </div>

          <div className="products-grid">
            {budgetRecs.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onQuickView={setQuickViewProduct}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Featured Brands */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <div className="section-eyebrow">Official Partners</div>
              <h2 className="section-title">Featured Brands</h2>
            </div>
          </div>

          <div className="brands-strip">
            {featuredBrands.map((brand) => (
              <Link
                key={brand.name}
                to={`/products?brand=${encodeURIComponent(brand.name)}`}
                className="brand-tile"
              >
                <div className="brand-tile-name">{brand.name}</div>
                <div className="brand-tile-sub">{brand.tagline}</div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="section" style={{ paddingTop: 16 }}>
        <div className="container">
          <div className="section-header">
            <div>
              <div className="section-eyebrow">Trusted Worldwide</div>
              <h2 className="section-title">What Our Shoppers Say</h2>
            </div>
          </div>

          <div className="testimonials-grid">
            {TESTIMONIALS.map((t) => (
              <div key={t.name} className="testimonial-card">
                <RatingStars rating={t.rating} />
                <p className="testimonial-quote">&ldquo;{t.quote}&rdquo;</p>
                <div className="testimonial-author">
                  <div className="testimonial-avatar">{t.name.charAt(0)}</div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{t.name}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{t.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="section" style={{ paddingTop: 16 }}>
        <div className="container">
          <div className="newsletter-box">
            <span className="badge badge-purple">
              <Mail size={13} />
              <span>Nexora Collective Insiders</span>
            </span>
            <h2 className="section-title" style={{ marginTop: 12 }}>
              Get Early Access to Drops &amp; Private Sales
            </h2>
            <p className="section-subtitle" style={{ maxWidth: 480, margin: '8px auto 0' }}>
              Subscribe for curated product edits, restock alerts, and member-only discount codes.
            </p>

            {subscribed ? (
              <div
                className="badge badge-success"
                style={{ marginTop: 22, padding: '10px 18px', fontSize: '0.88rem' }}
              >
                <Check size={16} />
                <span>You&apos;re on the list! Watch for exclusive offers.</span>
              </div>
            ) : (
              <form className="newsletter-form" onSubmit={handleNewsletterSubmit}>
                <input
                  type="email"
                  className="form-input"
                  placeholder="Enter your email address"
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  aria-label="Email address for newsletter"
                />
                <button type="submit" className="btn btn-primary">
                  Subscribe
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </div>
  );
}
