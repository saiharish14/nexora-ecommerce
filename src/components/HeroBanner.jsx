import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';
import { products } from '../data/products';
import { formatPrice } from '../utils/helpers';

export default function HeroBanner() {
  const showcaseItems = [products[0], products[20], products[25], products[35]].filter(Boolean);

  return (
    <section className="hero-section">
      <div className="container">
        <div className="hero-card">
          <div className="hero-content">
            <div className="hero-tag">
              <Sparkles size={14} />
              <span>Winter Signature Edit · Up to 40% Off</span>
            </div>

            <h1 className="hero-title">
              Curated Design for <span>Modern Living.</span>
            </h1>

            <p className="hero-subtitle">
              Discover flagship electronics, tailored fashion, precision timepieces, and botanical
              beauty essentials — delivered with Nexora Store speed and care.
            </p>

            <div className="hero-actions">
              <Link to="/products" className="hero-btn-primary">
                <span>Explore Collection</span>
                <ArrowRight size={18} />
              </Link>
              <Link to="/products?sort=top-rated" className="hero-btn-secondary">
                <span>Top Rated Picks</span>
              </Link>
            </div>

            <div className="hero-metrics">
              <div>
                <div className="hero-metric-val">40+</div>
                <div className="hero-metric-label">Curated Products</div>
              </div>
              <div>
                <div className="hero-metric-val">Free</div>
                <div className="hero-metric-label">Shipping Over $100</div>
              </div>
              <div>
                <div className="hero-metric-val">30-Day</div>
                <div className="hero-metric-label">Hassle-Free Returns</div>
              </div>
            </div>
          </div>

          <div className="hero-visual">
            <div className="hero-showcase-grid">
              {showcaseItems.map((item) => (
                <Link
                  key={item.id}
                  to={`/product/${item.id}`}
                  className="hero-float-card"
                >
                  <img src={item.thumbnail} alt={item.name} />
                  <div className="hero-float-title">{item.name}</div>
                  <div className="hero-float-price">{formatPrice(item.price)}</div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
