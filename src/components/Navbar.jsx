import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  GitCompareArrows,
  Heart,
  LogOut,
  Menu,
  ShoppingBag,
  User,
  X
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useCompare } from '../context/CompareContext';
import { useAuth } from '../context/AuthContext';
import { useCatalog } from '../context/CatalogContext';
import SearchBar from './SearchBar';
import nexoraLogo from '../assets/nexora-logo.png';

export default function Navbar() {
  const { cartCount } = useCart();
  const { wishlistCount } = useWishlist();
  const { compareCount } = useCompare();
  const { user, isAuthenticated, logout } = useAuth();
  const { categories } = useCatalog();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState(null); // 'shop' | 'categories' | null
  const [expandedMobileDept, setExpandedMobileDept] = useState(null);
  const navRef = useRef(null);
  const navigate = useNavigate();

  const closeAll = () => {
    setMobileOpen(false);
    setOpenMenu(null);
  };

  useEffect(() => {
    const onDocClick = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setOpenMenu(null);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setOpenMenu(null);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  return (
    <>
      <div className="announcement-bar">
        <span className="announcement-pill">Nexora Collective</span>
        <span>
          Free express shipping on orders over $100 · Use code <strong>NEXORA15</strong> for 15% off
        </span>
        <Link to="/products" className="announcement-link">
          Shop Now
        </Link>
      </div>

      <header className="navbar-wrapper" ref={navRef}>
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

            <Link to="/" className="brand-logo" onClick={closeAll}>
              <img src={nexoraLogo} alt="Nexora Collective" className="brand-logo-img" />
              <span>Nexora Collective</span>
            </Link>
          </div>

          <nav className="nav-links" aria-label="Main navigation">
            <NavLink
              to="/"
              end
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={closeAll}
            >
              Home
            </NavLink>

            <div className="nav-dropdown-wrap">
              <button
                type="button"
                className={`nav-link nav-dropdown-trigger ${openMenu === 'shop' ? 'active' : ''}`}
                onClick={() => setOpenMenu((m) => (m === 'shop' ? null : 'shop'))}
                aria-expanded={openMenu === 'shop'}
              >
                <span>Shop</span>
                <ChevronDown size={14} />
              </button>

              {openMenu === 'shop' && (
                <div className="nav-dropdown-menu" role="menu">
                  <Link to="/products" className="nav-dropdown-item" onClick={closeAll}>
                    <strong>All Products</strong>
                    <span>Browse the complete Nexora catalog</span>
                  </Link>
                  <Link
                    to="/products?sort=recommended"
                    className="nav-dropdown-item"
                    onClick={closeAll}
                  >
                    <strong>Featured &amp; Recommended</strong>
                    <span>Editor-selected flagship pieces</span>
                  </Link>
                  <Link
                    to="/products?sort=popularity"
                    className="nav-dropdown-item"
                    onClick={closeAll}
                  >
                    <strong>Best Sellers</strong>
                    <span>Most loved by Nexora shoppers</span>
                  </Link>
                  <Link to="/products?sort=newest" className="nav-dropdown-item" onClick={closeAll}>
                    <strong>New Arrivals</strong>
                    <span>Latest seasonal drops across departments</span>
                  </Link>
                  <Link
                    to="/products?sort=top-rated"
                    className="nav-dropdown-item"
                    onClick={closeAll}
                  >
                    <strong>Top Rated</strong>
                    <span>Highest customer-reviewed products</span>
                  </Link>
                </div>
              )}
            </div>

            <div className="nav-dropdown-wrap">
              <button
                type="button"
                className={`nav-link nav-dropdown-trigger ${
                  openMenu === 'categories' ? 'active' : ''
                }`}
                onClick={() => setOpenMenu((m) => (m === 'categories' ? null : 'categories'))}
                aria-expanded={openMenu === 'categories'}
              >
                <span>Categories</span>
                <ChevronDown size={14} />
              </button>

              {openMenu === 'categories' && (
                <div className="nav-mega-menu" role="menu">
                  <div className="nav-mega-grid">
                    {categories.map((dept) => (
                      <div key={dept.id} className="nav-mega-col">
                        <Link
                          to={`/category/${dept.slug}`}
                          className="nav-mega-dept"
                          onClick={closeAll}
                        >
                          {dept.name}
                        </Link>
                        <div className="nav-mega-subs">
                          {dept.subcategories.slice(0, 5).map((sub) => (
                            <Link
                              key={sub}
                              to={`/category/${dept.slug}?subcategory=${encodeURIComponent(sub)}`}
                              className="nav-mega-sub"
                              onClick={closeAll}
                            >
                              {sub}
                            </Link>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <Link to="/category/electronics" className="nav-link" onClick={closeAll}>
              Electronics
            </Link>
            <Link to="/category/fashion" className="nav-link" onClick={closeAll}>
              Fashion
            </Link>
            <Link to="/category/home-appliances" className="nav-link" onClick={closeAll}>
              Appliances
            </Link>
          </nav>

          <SearchBar onNavigate={closeAll} />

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

            <Link
              to="/compare"
              className="nav-icon-btn"
              aria-label="Compare Products"
              title="Compare Products"
            >
              <GitCompareArrows size={20} />
              {compareCount > 0 && <span className="nav-badge">{compareCount}</span>}
            </Link>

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
        <div className="mobile-drawer-backdrop" onClick={closeAll}>
          <aside className="mobile-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="mobile-drawer-header">
              <Link to="/" className="brand-logo" onClick={closeAll}>
                <img src={nexoraLogo} alt="Nexora Collective" className="brand-logo-img" />
                <span>Nexora Collective</span>
              </Link>
              <button
                type="button"
                className="nav-icon-btn"
                onClick={closeAll}
                aria-label="Close menu"
              >
                <X size={20} />
              </button>
            </div>

            <div style={{ display: 'block' }}>
              <SearchBar onNavigate={closeAll} />
            </div>

            <nav className="mobile-nav-list">
              <Link to="/" className="mobile-nav-link" onClick={closeAll}>
                Home
              </Link>
              <Link to="/products" className="mobile-nav-link" onClick={closeAll}>
                All Products
              </Link>

              <div className="mobile-dept-section">
                <div className="mobile-dept-heading">Departments</div>
                {categories.map((dept) => {
                  const isOpen = expandedMobileDept === dept.id;
                  return (
                    <div key={dept.id} className="mobile-dept-group">
                      <div className="mobile-dept-row">
                        <Link
                          to={`/category/${dept.slug}`}
                          className="mobile-nav-link"
                          style={{ flex: 1 }}
                          onClick={closeAll}
                        >
                          {dept.name}
                        </Link>
                        <button
                          type="button"
                          className="nav-icon-btn"
                          onClick={() => setExpandedMobileDept(isOpen ? null : dept.id)}
                          aria-label={`Toggle ${dept.name} subcategories`}
                        >
                          <ChevronDown
                            size={16}
                            style={{
                              transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                              transition: 'transform 0.2s ease'
                            }}
                          />
                        </button>
                      </div>
                      {isOpen && (
                        <div className="mobile-sub-list">
                          {dept.subcategories.map((sub) => (
                            <Link
                              key={sub}
                              to={`/category/${dept.slug}?subcategory=${encodeURIComponent(sub)}`}
                              className="mobile-sub-link"
                              onClick={closeAll}
                            >
                              {sub}
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <Link to="/compare" className="mobile-nav-link" onClick={closeAll}>
                Compare ({compareCount})
              </Link>
              <Link to="/wishlist" className="mobile-nav-link" onClick={closeAll}>
                Wishlist ({wishlistCount})
              </Link>
              <Link to="/cart" className="mobile-nav-link" onClick={closeAll}>
                Cart ({cartCount})
              </Link>
              <Link to="/orders" className="mobile-nav-link" onClick={closeAll}>
                My Orders
              </Link>
            </nav>

            <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: 10 }}>
              {isAuthenticated ? (
                <>
                  <Link to="/profile" className="btn btn-outline btn-full" onClick={closeAll}>
                    <User size={16} />
                    <span>{user.fullName}</span>
                  </Link>
                  <button
                    type="button"
                    className="btn btn-primary btn-full"
                    onClick={() => {
                      logout();
                      closeAll();
                      navigate('/');
                    }}
                  >
                    <LogOut size={16} />
                    <span>Sign Out</span>
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" className="btn btn-outline btn-full" onClick={closeAll}>
                    Login
                  </Link>
                  <Link to="/register" className="btn btn-primary btn-full" onClick={closeAll}>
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
