import { Link } from 'react-router-dom';
import { Facebook, Instagram, Shield, Twitter, Youtube } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import nexoraLogo from '../assets/nexora-logo.png';

export default function Footer() {
  const { categories } = useCatalog();
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Link to="/" className="brand-logo" style={{ color: '#fff' }}>
              <img src={nexoraLogo} alt="Nexora Collective" className="brand-logo-img" />
              <span>Nexora Collective</span>
            </Link>
            <p className="footer-brand-desc">
              <strong>Discover More. Shop Better.</strong> A curated multi-category shopping
              destination bringing together flagship electronics, fashion, footwear, smart
              appliances, wellness, and modern home essentials.
            </p>
            <div className="footer-socials">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                className="footer-social-btn"
                aria-label="Instagram"
              >
                <Instagram size={16} />
              </a>
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noreferrer"
                className="footer-social-btn"
                aria-label="Twitter"
              >
                <Twitter size={16} />
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                className="footer-social-btn"
                aria-label="Facebook"
              >
                <Facebook size={16} />
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noreferrer"
                className="footer-social-btn"
                aria-label="YouTube"
              >
                <Youtube size={16} />
              </a>
            </div>
          </div>

          <div>
            <h3 className="footer-heading">Departments</h3>
            <ul className="footer-links">
              {categories.slice(0, 4).map((dept) => (
                <li key={dept.id}>
                  <Link to={`/category/${dept.slug}`}>{dept.name}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="footer-heading">More Departments</h3>
            <ul className="footer-links">
              {categories.slice(4).map((dept) => (
                <li key={dept.id}>
                  <Link to={`/category/${dept.slug}`}>{dept.name}</Link>
                </li>
              ))}
              <li>
                <Link to="/products?sort=newest">New Arrivals</Link>
              </li>
              <li>
                <Link to="/products?sort=top-rated">Top Rated</Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="footer-heading">Account &amp; Orders</h3>
            <ul className="footer-links">
              <li>
                <Link to="/profile">My Profile</Link>
              </li>
              <li>
                <Link to="/orders">Order History</Link>
              </li>
              <li>
                <Link to="/wishlist">Saved Wishlist</Link>
              </li>
              <li>
                <Link to="/cart">Shopping Cart</Link>
              </li>
              <li>
                <Link to="/checkout">Checkout</Link>
              </li>
              <li>
                <Link to="/login">Sign In</Link>
              </li>
              <li>
                <Link
                  to="/admin"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--color-accent)' }}
                >
                  <Shield size={13} />
                  <span>Admin Portal (Demo)</span>
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>&copy; {new Date().getFullYear()} Nexora Collective. Discover More. Shop Better.</span>
          <span>Nexora Collective · Client-side storefront powered by DummyJSON &amp; curated catalog</span>
        </div>
      </div>
    </footer>
  );
}
