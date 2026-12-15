import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { formatPrice } from '../utils/helpers';
import {
  getProductTitle,
  getSellingPrice,
  handleProductImageError
} from '../utils/productHelpers';

export default function HeroBanner() {
  const { products } = useCatalog();

  const showcaseItems = useMemo(() => {
    const preferredIds = [
      'nx-elec-headphones-9',
      'nx-app-espresso-1',
      'nx-elec-smartwatch-10',
      'nx-elec-camera-11'
    ];
    const picked = preferredIds
      .map((id) => products.find((p) => String(p.id) === id))
      .filter(Boolean);

    if (picked.length === 4) return picked;
    return products.slice(0, 4);
  }, [products]);

  const totalCount = products.length;

  return (
    <section className="hero-section">
      <div className="container">
        <div className="hero-card">
          <div className="hero-content">
            <div className="hero-tag">
              <Sparkles size={14} />
              <span>Nexora Collective · Discover More. Shop Better.</span>
            </div>

            <h1 className="hero-title">
              Curated Essentials for <span>Modern Living.</span>
            </h1>

            <p className="hero-subtitle">
              Explore eight flagship departments spanning electronics, tailored fashion, footwear,
              smart home appliances, wellness, and studio accessories — curated for everyday quality.
            </p>

            <div className="hero-actions">
              <Link to="/products" className="hero-btn-primary">
                <span>Shop Now</span>
                <ArrowRight size={18} />
              </Link>
              <a href="#departments" className="hero-btn-secondary">
                <span>Explore Categories</span>
              </a>
            </div>

            <div className="hero-metrics">
              <div>
                <div className="hero-metric-val">{totalCount}+</div>
                <div className="hero-metric-label">Curated Products</div>
              </div>
              <div>
                <div className="hero-metric-val">8</div>
                <div className="hero-metric-label">Departments</div>
              </div>
              <div>
                <div className="hero-metric-val">Free</div>
                <div className="hero-metric-label">Shipping Over $100</div>
              </div>
            </div>
          </div>

          <div className="hero-visual">
            <div className="hero-showcase-grid">
              {showcaseItems.map((item) => {
                const title = getProductTitle(item);
                const price = getSellingPrice(item);
                return (
                  <Link key={item.id} to={`/product/${item.id}`} className="hero-float-card">
                    <img
                      src={item.thumbnail}
                      alt={title}
                      onError={handleProductImageError}
                    />
                    <div className="hero-float-title">{title}</div>
                    <div className="hero-float-price">{formatPrice(price)}</div>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
