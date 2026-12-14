import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Copy, Mail, ShieldCheck, Sparkles, Truck } from 'lucide-react';
import HeroBanner from '../components/HeroBanner';
import CategoryCard from '../components/CategoryCard';
import ProductCard from '../components/ProductCard';
import QuickViewModal from '../components/QuickViewModal';
import RatingStars from '../components/RatingStars';
import { categories, featuredBrands } from '../data/categories';
import { products } from '../data/products';
import { useToast } from '../context/ToastContext';
import { fetchLiveFeaturedDeals, getStoredJSON, setStoredJSON } from '../utils/helpers';

const TESTIMONIALS = [
  {
    name: 'Maya Lin',
    role: 'Product Designer · Seattle',
    rating: 5,
    quote:
      'Nexora Store feels effortlessly refined. My headphones and leather weekender arrived in 48 hours packaged like a luxury boutique.'
  },
  {
    name: 'Rohan Kapoor',
    role: 'Software Architect · Austin',
    rating: 5,
    quote:
      'Clean filtering, accurate stock counts, and zero clutter. The checkout flow and order tracking are faster than any site I use.'
  },
  {
    name: 'Claire Dubois',
    role: 'Creative Director · New York',
    rating: 5,
    quote:
      'The curated beauty and home collections are spot on. Wishlist-to-cart sync across refreshes saved my whole seasonal shopping list.'
  }
];

export default function Home() {
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribed, setSubscribed] = useState(() =>
    getStoredJSON('nexora_newsletter_subscribed', false)
  );
  const [liveDealCount, setLiveDealCount] = useState(null);
  const { showToast } = useToast();

  useEffect(() => {
    const controller = new AbortController();
    fetchLiveFeaturedDeals(controller.signal)
      .then((items) => setLiveDealCount(items.length))
      .catch(() => {
        // Silent graceful fallback to static catalog
      });
    return () => controller.abort();
  }, []);

  const trendingProducts = products.filter((p) => p.isTrending).slice(0, 8);
  const bestSellers = products.filter((p) => p.isBestSeller).slice(0, 8);
  const newArrivals = products.filter((p) => p.isNewArrival).slice(0, 4);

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
    showToast('Subscribed to Nexora Store insider drops!', 'success');
  };

  return (
    <div className="page-enter">
      <HeroBanner />

      {/* Trust Highlights */}
      <section className="section-sm" style={{ paddingTop: 0 }}>
        <div className="container">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: 16
            }}
          >
            {[
              { icon: Truck, title: 'Express Free Shipping', desc: 'Complimentary on orders over $100' },
              { icon: ShieldCheck, title: 'Authentic Brands Only', desc: '100% verified quality & warranty' },
              { icon: Sparkles, title: 'Curated Seasonal Drops', desc: 'Fresh arrivals added weekly' }
            ].map((item) => (
              <div
                key={item.title}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 14,
                  padding: '16px 20px',
                  backgroundColor: 'var(--bg-subtle)',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border-light)'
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

      {/* Shop by Categories */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <div className="section-eyebrow">Browse Collections</div>
              <h2 className="section-title">Shop by Categories</h2>
              <p className="section-subtitle">
                Explore eight signature departments tailored for every lifestyle.
              </p>
            </div>
            <Link to="/products" className="btn btn-outline btn-sm">
              <span>View All Categories</span>
              <ArrowRight size={15} />
            </Link>
          </div>

          <div className="categories-grid">
            {categories.map((cat) => (
              <CategoryCard key={cat.id} category={cat} />
            ))}
          </div>
        </div>
      </section>

      {/* Trending Products */}
      <section className="section" style={{ backgroundColor: 'var(--bg-subtle)' }}>
        <div className="container">
          <div className="section-header">
            <div>
              <div className="section-eyebrow">
                Most Wanted {liveDealCount ? `· ${liveDealCount} Live Synced Deals` : ''}
              </div>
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

      {/* Special Discount Banner */}
      <section className="section">
        <div className="container">
          <div className="promo-banner">
            <div className="promo-banner-content">
              <span className="badge badge-purple">Limited Time Privilege</span>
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

      {/* Best Sellers */}
      <section className="section" style={{ paddingTop: 16 }}>
        <div className="container">
          <div className="section-header">
            <div>
              <div className="section-eyebrow">Customer Favorites</div>
              <h2 className="section-title">Best Sellers</h2>
              <p className="section-subtitle">
                Top-rated essentials backed by verified shopper reviews.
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
      <section className="section" style={{ backgroundColor: 'var(--bg-subtle)' }}>
        <div className="container">
          <div className="section-header">
            <div>
              <div className="section-eyebrow">Just Landed</div>
              <h2 className="section-title">New Arrivals</h2>
              <p className="section-subtitle">
                Fresh additions across tech, footwear, accessories, and beauty.
              </p>
            </div>
            <Link to="/products?sort=newest" className="btn btn-outline btn-sm">
              <span>See All New</span>
              <ArrowRight size={15} />
            </Link>
          </div>

          <div className="products-grid">
            {newArrivals.map((product) => (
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
              <span>Nexora Store Insiders</span>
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
