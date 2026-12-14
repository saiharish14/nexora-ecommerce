import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Heart,
  LogOut,
  Menu,
  ShoppingBag,
  User,
  X
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import SearchBar from './SearchBar';
import nexoraLogo from '../assets/nexora-logo.png';

export default function Navbar() {
  const { cartCount } = useCart();
  const { wishlistCount } = useWishlist();
  const { user, isAuthenticated, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const closeMobile = () => setMobileOpen(false);

  return (
    <>
      <div className="announcement-bar">
        <span className="announcement-pill">New Season</span>
        <span>
          Free express shipping on orders over $100 · Use code <strong>NEXORA15</strong> for 15% off
        </span>
        <Link to="/products" className="announcement-link">
          Shop Now
        </Link>
      </div>

      <header className="navbar-wrapper">
        <div className="container navbar-inner">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={22} />
            </button>

            <Link to="/" className="brand-logo">
              <img src={nexoraLogo} alt="Nexora Store" className="brand-logo-img" />
              <span>Nexora Store</span>
            </Link>
          </div>

          <nav className="nav-links" aria-label="Main navigation">
            <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              Home
            </NavLink>
            <NavLink
              to="/products"
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              All Products
            </NavLink>
            <Link to="/products?category=Electronics" className="nav-link">
              Electronics
            </Link>
            <Link to="/products?category=Fashion" className="nav-link">
              Fashion
            </Link>
            <Link to="/products?category=Shoes" className="nav-link">
              Shoes
            </Link>
            <Link to="/products?category=Beauty%20Products" className="nav-link">
              Beauty
            </Link>
          </nav>

          <SearchBar />

          <div className="nav-actions">
            {isAuthenticated ? (
              <div className="nav-auth-btns">
                <Link to="/profile" className="user-pill" title="View Profile">
                  <span className="user-avatar-sm">
                    {user.fullName?.charAt(0).toUpperCase() || 'U'}
                  </span>
                  <span>{user.fullName?.split(' ')[0]}</span>
                </Link>
                <button
                  type="button"
                  className="nav-icon-btn"
                  onClick={() => {
                    logout();
                    navigate('/');
                  }}
                  title="Sign out"
                  aria-label="Sign out"
                >
                  <LogOut size={18} />
                </button>
              </div>
            ) : (
              <div className="nav-auth-btns">
                <Link to="/login" className="btn btn-ghost btn-sm">
                  Login
                </Link>
                <Link to="/register" className="btn btn-primary btn-sm">
                  Register
                </Link>
              </div>
            )}

            <Link to="/wishlist" className="nav-icon-btn" aria-label="Wishlist" title="Wishlist">
              <Heart size={20} />
              {wishlistCount > 0 && <span className="nav-badge">{wishlistCount}</span>}
            </Link>

            <Link to="/cart" className="nav-icon-btn" aria-label="Shopping Cart" title="Cart">
              <ShoppingBag size={20} />
              {cartCount > 0 && <span className="nav-badge">{cartCount}</span>}
            </Link>
          </div>
        </div>
      </header>

      {mobileOpen && (
        <div className="mobile-drawer-backdrop" onClick={closeMobile}>
          <aside className="mobile-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="mobile-drawer-header">
              <Link to="/" className="brand-logo" onClick={closeMobile}>
                <img src={nexoraLogo} alt="Nexora Store" className="brand-logo-img" />
                <span>Nexora Store</span>
              </Link>
              <button
                type="button"
                className="nav-icon-btn"
                onClick={closeMobile}
                aria-label="Close menu"
              >
                <X size={20} />
              </button>
            </div>

            <div style={{ display: 'block' }}>
              <SearchBar onNavigate={closeMobile} />
            </div>

            <nav className="mobile-nav-list">
              <Link to="/" className="mobile-nav-link" onClick={closeMobile}>
                Home
              </Link>
              <Link to="/products" className="mobile-nav-link" onClick={closeMobile}>
                All Products
              </Link>
              <Link
                to="/products?category=Electronics"
                className="mobile-nav-link"
                onClick={closeMobile}
              >
                Electronics
              </Link>
              <Link
                to="/products?category=Fashion"
                className="mobile-nav-link"
                onClick={closeMobile}
              >
                Fashion
              </Link>
              <Link
                to="/products?category=Men's%20Clothing"
                className="mobile-nav-link"
                onClick={closeMobile}
              >
                Men&apos;s Clothing
              </Link>
              <Link
                to="/products?category=Women's%20Clothing"
                className="mobile-nav-link"
                onClick={closeMobile}
              >
                Women&apos;s Clothing
              </Link>
              <Link to="/products?category=Shoes" className="mobile-nav-link" onClick={closeMobile}>
                Shoes
              </Link>
              <Link
                to="/products?category=Accessories"
                className="mobile-nav-link"
                onClick={closeMobile}
              >
                Accessories
              </Link>
              <Link
                to="/products?category=Home%20%26%20Living"
                className="mobile-nav-link"
                onClick={closeMobile}
              >
                Home &amp; Living
              </Link>
              <Link
                to="/products?category=Beauty%20Products"
                className="mobile-nav-link"
                onClick={closeMobile}
              >
                Beauty Products
              </Link>
              <Link to="/wishlist" className="mobile-nav-link" onClick={closeMobile}>
                Wishlist ({wishlistCount})
              </Link>
              <Link to="/cart" className="mobile-nav-link" onClick={closeMobile}>
                Cart ({cartCount})
              </Link>
              <Link to="/orders" className="mobile-nav-link" onClick={closeMobile}>
                My Orders
              </Link>
            </nav>

            <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: 10 }}>
              {isAuthenticated ? (
                <>
                  <Link
                    to="/profile"
                    className="btn btn-outline btn-full"
                    onClick={closeMobile}
                  >
                    <User size={16} />
                    <span>{user.fullName}</span>
                  </Link>
                  <button
                    type="button"
                    className="btn btn-primary btn-full"
                    onClick={() => {
                      logout();
                      closeMobile();
                      navigate('/');
                    }}
                  >
                    <LogOut size={16} />
                    <span>Sign Out</span>
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" className="btn btn-outline btn-full" onClick={closeMobile}>
                    Login
                  </Link>
                  <Link to="/register" className="btn btn-primary btn-full" onClick={closeMobile}>
                    Create Account
                  </Link>
                </>
              )}
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
