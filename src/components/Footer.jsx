import { Link } from 'react-router-dom';
import { Facebook, Instagram, Twitter, Youtube } from 'lucide-react';
import nexoraLogo from '../assets/nexora-logo.png';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Link to="/" className="brand-logo" style={{ color: '#fff' }}>
              <img src={nexoraLogo} alt="Nexora Store" className="brand-logo-img" />
              <span>Nexora Store</span>
            </Link>
            <p className="footer-brand-desc">
              A modern curated marketplace blending flagship tech, contemporary apparel,
              luxury accessories, and home design into one seamless shopping experience.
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
            <h3 className="footer-heading">Shop Categories</h3>
            <ul className="footer-links">
              <li><Link to="/products?category=Electronics">Electronics</Link></li>
              <li><Link to="/products?category=Fashion">Fashion</Link></li>
              <li><Link to="/products?category=Men's%20Clothing">Men&apos;s Clothing</Link></li>
              <li><Link to="/products?category=Women's%20Clothing">Women&apos;s Clothing</Link></li>
              <li><Link to="/products?category=Shoes">Shoes</Link></li>
              <li><Link to="/products?category=Accessories">Accessories</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="footer-heading">More &amp; Trending</h3>
            <ul className="footer-links">
              <li><Link to="/products?category=Home%20%26%20Living">Home &amp; Living</Link></li>
              <li><Link to="/products?category=Beauty%20Products">Beauty Products</Link></li>
              <li><Link to="/products?sort=newest">New Arrivals</Link></li>
              <li><Link to="/products?sort=top-rated">Top Rated</Link></li>
              <li><Link to="/products?sort=popularity">Best Sellers</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="footer-heading">Account &amp; Orders</h3>
            <ul className="footer-links">
              <li><Link to="/profile">My Profile</Link></li>
              <li><Link to="/orders">Order History</Link></li>
              <li><Link to="/wishlist">Saved Wishlist</Link></li>
              <li><Link to="/cart">Shopping Cart</Link></li>
              <li><Link to="/checkout">Checkout</Link></li>
              <li><Link to="/login">Demo Sign In</Link></li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>&copy; {new Date().getFullYear()} Nexora Store. All rights reserved.</span>
          <span>Demo storefront · Client-side cart, wishlist &amp; demo authentication</span>
        </div>
      </div>
    </footer>
  );
}
