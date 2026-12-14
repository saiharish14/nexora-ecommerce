import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Heart,
  LogOut,
  MapPin,
  Package,
  Plus,
  RefreshCw,
  Trash2,
  User,
  UserPlus
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import { categories } from '../data/categories';
import { formatPrice } from '../utils/helpers';
import Breadcrumbs from '../components/Breadcrumbs';

export default function Profile() {
  const {
    user,
    isAuthenticated,
    orders,
    addresses,
    updateProfile,
    addAddress,
    removeAddress,
    setDefaultAddress,
    resetToNewProfile,
    logout
  } = useAuth();
  const { wishlistItems, removeFromWishlist } = useWishlist();
  const { addToCart } = useCart();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('profile');
  const [editName, setEditName] = useState(user?.fullName || '');
  const [editPhone, setEditPhone] = useState(user?.phone || '');
  const [editCategory, setEditCategory] = useState(user?.preferredCategory || 'All');
  const [editBio, setEditBio] = useState(user?.bio || '');
  const [showAddrForm, setShowAddrForm] = useState(false);
  const [addrForm, setAddrForm] = useState({
    label: 'Home',
    fullName: user?.fullName || '',
    phone: user?.phone || '',
    street: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'United States'
  });

  useEffect(() => {
    setEditName(user?.fullName || '');
    setEditPhone(user?.phone || '');
    setEditCategory(user?.preferredCategory || 'All');
    setEditBio(user?.bio || '');
  }, [user]);

  if (!isAuthenticated) {
    return (
      <div className="container section-sm page-enter">
        <Breadcrumbs items={[{ label: 'Profile' }]} />
        <div className="empty-state">
          <div className="empty-state-icon">
            <User size={28} />
          </div>
          <h3>Create your Nexora Store profile</h3>
          <p>
            No sample profile is preloaded. Create a brand-new profile or sign in to manage your
            personal details, delivery addresses, wishlist, and order history.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
            <Link to="/register" className="btn btn-primary">
              <UserPlus size={16} />
              <span>Create New Profile</span>
            </Link>
            <Link to="/login" className="btn btn-outline">
              Sign In
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const handleSaveProfile = (e) => {
    e.preventDefault();
    if (!editName.trim()) return;
    updateProfile({
      fullName: editName.trim(),
      phone: editPhone.trim(),
      preferredCategory: editCategory,
      bio: editBio.trim()
    });
  };

  const handleAddAddress = (e) => {
    e.preventDefault();
    if (!addrForm.street.trim() || !addrForm.city.trim()) return;
    addAddress(addrForm);
    setShowAddrForm(false);
    setAddrForm({
      label: 'Office',
      fullName: user.fullName,
      phone: user.phone || '',
      street: '',
      city: '',
      state: '',
      postalCode: '',
      country: 'United States'
    });
  };

  return (
    <div className="container section-sm page-enter">
      <Breadcrumbs items={[{ label: 'My Profile' }]} />

      <div className="profile-layout">
        <aside className="surface-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #111116, #6d28d9)',
                color: '#fff',
                fontWeight: 800,
                fontSize: '1.15rem',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              {user.fullName?.charAt(0).toUpperCase()}
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontWeight: 700, fontSize: '0.98rem' }}>{user.fullName}</div>
              <div
                style={{
                  fontSize: '0.78rem',
                  color: 'var(--text-muted)',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis'
                }}
              >
                {user.email}
              </div>
            </div>
          </div>

          <nav className="profile-sidebar-nav">
            <button
              type="button"
              className={`profile-nav-btn ${activeTab === 'profile' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('profile')}
            >
              <User size={17} />
              <span>Profile Information</span>
            </button>
            <button
              type="button"
              className={`profile-nav-btn ${activeTab === 'orders' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('orders')}
            >
              <Package size={17} />
              <span>My Orders ({orders.length})</span>
            </button>
            <button
              type="button"
              className={`profile-nav-btn ${activeTab === 'wishlist' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('wishlist')}
            >
              <Heart size={17} />
              <span>Wishlist ({wishlistItems.length})</span>
            </button>
            <button
              type="button"
              className={`profile-nav-btn ${activeTab === 'addresses' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('addresses')}
            >
              <MapPin size={17} />
              <span>Saved Addresses ({addresses.length})</span>
            </button>
            <button
              type="button"
              className="profile-nav-btn"
              onClick={() => {
                resetToNewProfile();
                navigate('/register');
              }}
            >
              <RefreshCw size={17} />
              <span>Create New Profile</span>
            </button>
            <button
              type="button"
              className="profile-nav-btn"
              style={{ color: 'var(--danger)', marginTop: 4 }}
              onClick={() => {
                logout();
                navigate('/');
              }}
            >
              <LogOut size={17} />
              <span>Logout</span>
            </button>
          </nav>
        </aside>

        <div className="surface-card">
          {activeTab === 'profile' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <h1 style={{ fontSize: '1.35rem' }}>Profile Information</h1>
                <span className="badge badge-purple">Nexora Member</span>
              </div>

              <form onSubmit={handleSaveProfile} style={{ display: 'grid', gap: 16, maxWidth: 520 }}>
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <input
                    className="form-input"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Email Address</label>
                  <input className="form-input" value={user.email} disabled />
                </div>
                <div className="form-group">
                  <label className="form-label">Phone Number</label>
                  <input
                    className="form-input"
                    value={editPhone}
                    onChange={(e) => setEditPhone(e.target.value)}
                    placeholder="Add phone number"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Preferred Department</label>
                  <select
                    className="form-select"
                    value={editCategory}
                    onChange={(e) => setEditCategory(e.target.value)}
                  >
                    <option value="All">All Categories</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.name}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Shopping Preferences / Bio</label>
                  <textarea
                    rows={3}
                    className="form-textarea"
                    value={editBio}
                    onChange={(e) => setEditBio(e.target.value)}
                    placeholder="Tell us about your favorite brands or style preferences..."
                  />
                </div>
                <div>
                  <button type="submit" className="btn btn-primary">
                    Save Changes
                  </button>
                </div>
              </form>
            </div>
          )}

          {activeTab === 'orders' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
                <h2 style={{ fontSize: '1.35rem' }}>My Orders</h2>
                <Link to="/orders" className="btn btn-outline btn-sm">
                  Full Order History
                </Link>
              </div>
              {orders.length === 0 ? (
                <p style={{ color: 'var(--text-secondary)' }}>
                  You haven&apos;t placed any orders yet.{' '}
                  <Link to="/products" style={{ color: 'var(--accent-primary)', fontWeight: 600 }}>
                    Start shopping
                  </Link>
                </p>
              ) : (
                orders.map((order) => (
                  <div
                    key={order.id}
                    style={{
                      padding: 16,
                      borderRadius: 'var(--radius-sm)',
                      border: '1px solid var(--border-light)',
                      marginBottom: 12
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                      <strong>{order.id}</strong>
                      <span className="badge badge-success">{order.status}</span>
                    </div>
                    <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: 6 }}>
                      {order.items.length} item(s) · Total: <strong>{formatPrice(order.total)}</strong> ·{' '}
                      {new Date(order.date).toLocaleDateString()}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'wishlist' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
                <h2 style={{ fontSize: '1.35rem' }}>Saved Wishlist</h2>
                <Link to="/wishlist" className="btn btn-outline btn-sm">
                  Open Wishlist Page
                </Link>
              </div>
              {wishlistItems.length === 0 ? (
                <p style={{ color: 'var(--text-secondary)' }}>No saved items yet.</p>
              ) : (
                <div style={{ display: 'grid', gap: 12 }}>
                  {wishlistItems.map((item) => (
                    <div
                      key={item.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 14,
                        padding: 12,
                        border: '1px solid var(--border-light)',
                        borderRadius: 'var(--radius-sm)'
                      }}
                    >
                      <img
                        src={item.thumbnail}
                        alt={item.name}
                        style={{ width: 56, height: 56, borderRadius: 8, objectFit: 'cover' }}
                      />
                      <div style={{ flex: 1 }}>
                        <Link to={`/product/${item.id}`} style={{ fontWeight: 700 }}>
                          {item.name}
                        </Link>
                        <div style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                          {formatPrice(item.price)}
                        </div>
                      </div>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => {
                          addToCart(item, 1);
                          removeFromWishlist(item.id);
                        }}
                      >
                        Move to Cart
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'addresses' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
                <h2 style={{ fontSize: '1.35rem' }}>Saved Addresses</h2>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => setShowAddrForm((v) => !v)}
                >
                  <Plus size={15} />
                  <span>Add Address</span>
                </button>
              </div>

              {showAddrForm && (
                <form
                  onSubmit={handleAddAddress}
                  style={{
                    padding: 18,
                    backgroundColor: 'var(--bg-subtle)',
                    borderRadius: 'var(--radius-md)',
                    marginBottom: 20,
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: 12
                  }}
                >
                  <input
                    className="form-input"
                    placeholder="Label (Home, Office)"
                    value={addrForm.label}
                    onChange={(e) => setAddrForm({ ...addrForm, label: e.target.value })}
                  />
                  <input
                    className="form-input"
                    placeholder="Full Name"
                    value={addrForm.fullName}
                    onChange={(e) => setAddrForm({ ...addrForm, fullName: e.target.value })}
                  />
                  <input
                    className="form-input"
                    placeholder="Street Address"
                    style={{ gridColumn: '1 / -1' }}
                    value={addrForm.street}
                    onChange={(e) => setAddrForm({ ...addrForm, street: e.target.value })}
                    required
                  />
                  <input
                    className="form-input"
                    placeholder="City"
                    value={addrForm.city}
                    onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })}
                    required
                  />
                  <input
                    className="form-input"
                    placeholder="State"
                    value={addrForm.state}
                    onChange={(e) => setAddrForm({ ...addrForm, state: e.target.value })}
                  />
                  <input
                    className="form-input"
                    placeholder="Postal Code"
                    value={addrForm.postalCode}
                    onChange={(e) => setAddrForm({ ...addrForm, postalCode: e.target.value })}
                  />
                  <input
                    className="form-input"
                    placeholder="Phone"
                    value={addrForm.phone}
                    onChange={(e) => setAddrForm({ ...addrForm, phone: e.target.value })}
                  />
                  <div style={{ gridColumn: '1 / -1', display: 'flex', gap: 10 }}>
                    <button type="submit" className="btn btn-primary btn-sm">
                      Save Address
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => setShowAddrForm(false)}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              {addresses.length === 0 ? (
                <p style={{ color: 'var(--text-secondary)' }}>
                  No saved addresses yet. Click &ldquo;Add Address&rdquo; above to add one.
                </p>
              ) : (
                <div style={{ display: 'grid', gap: 12 }}>
                  {addresses.map((addr) => (
                    <div
                      key={addr.id}
                      style={{
                        padding: 16,
                        borderRadius: 'var(--radius-sm)',
                        border: '1px solid var(--border-light)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                        gap: 12
                      }}
                    >
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <strong>{addr.fullName}</strong>
                          <span className="badge badge-dark">{addr.label}</span>
                          {addr.isDefault && <span className="badge badge-purple">Default</span>}
                        </div>
                        <div style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                          {addr.street}, {addr.city}, {addr.state} {addr.postalCode}, {addr.country}
                        </div>
                        <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: 2 }}>
                          {addr.phone}
                        </div>
                      </div>

                      <div style={{ display: 'flex', gap: 6 }}>
                        {!addr.isDefault && (
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() => setDefaultAddress(addr.id)}
                          >
                            Set Default
                          </button>
                        )}
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          style={{ color: 'var(--danger)' }}
                          onClick={() => removeAddress(addr.id)}
                          aria-label="Remove address"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
