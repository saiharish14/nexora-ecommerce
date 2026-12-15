import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Edit3,
  Heart,
  Info,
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
import { useCatalog } from '../context/CatalogContext';
import { formatPrice } from '../utils/helpers';
import {
  getProductTitle,
  getSellingPrice,
  handleProductImageError
} from '../utils/productHelpers';
import Breadcrumbs from '../components/Breadcrumbs';

const EMPTY_ADDR = {
  label: 'Home',
  fullName: '',
  phone: '',
  street: '',
  city: '',
  state: '',
  postalCode: '',
  country: 'United States',
  isDefault: false
};

export default function Profile() {
  const {
    user,
    isAuthenticated,
    orders,
    addresses,
    updateProfile,
    addAddress,
    updateAddress,
    removeAddress,
    setDefaultAddress,
    resetToNewProfile,
    logout
  } = useAuth();
  const { wishlistItems, removeFromWishlist } = useWishlist();
  const { addToCart } = useCart();
  const { categories } = useCatalog();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('profile');
  const [editName, setEditName] = useState(user?.fullName || '');
  const [editEmail, setEditEmail] = useState(user?.email || '');
  const [editPhone, setEditPhone] = useState(user?.phone || '');
  const [editCategory, setEditCategory] = useState(user?.preferredCategory || 'All');
  const [editBio, setEditBio] = useState(user?.bio || '');
  const [profileError, setProfileError] = useState('');

  const [showAddrForm, setShowAddrForm] = useState(false);
  const [editingAddrId, setEditingAddrId] = useState(null);
  const [addrForm, setAddrForm] = useState(EMPTY_ADDR);
  const [addrError, setAddrError] = useState('');

  useEffect(() => {
    setEditName(user?.fullName || '');
    setEditEmail(user?.email || '');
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
          <h3>Sign in to view your Nexora Collective demo profile</h3>
          <p>
            Create a local demo profile or sign in to manage your personal details, saved delivery
            addresses, wishlist, and order tracking.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
            <Link to="/register" className="btn btn-primary">
              <UserPlus size={16} />
              <span>Create Demo Profile</span>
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
    setProfileError('');
    if (!editName.trim() || editName.trim().length < 2) {
      setProfileError('Full name must be at least 2 characters.');
      return;
    }
    if (!editEmail.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(editEmail.trim())) {
      setProfileError('Please enter a valid email address.');
      return;
    }

    const res = updateProfile({
      fullName: editName.trim(),
      email: editEmail.trim().toLowerCase(),
      phone: editPhone.trim(),
      preferredCategory: editCategory,
      bio: editBio.trim()
    });
    if (res && !res.ok) {
      setProfileError(res.error);
    }
  };

  const openNewAddressForm = () => {
    setEditingAddrId(null);
    setAddrError('');
    setAddrForm({
      ...EMPTY_ADDR,
      label: addresses.length === 0 ? 'Home' : 'Office',
      fullName: user.fullName || '',
      phone: user.phone || '',
      isDefault: addresses.length === 0
    });
    setShowAddrForm(true);
  };

  const openEditAddressForm = (addr) => {
    setEditingAddrId(addr.id);
    setAddrError('');
    setAddrForm({
      label: addr.label || 'Home',
      fullName: addr.fullName || '',
      phone: addr.phone || '',
      street: addr.street || '',
      city: addr.city || '',
      state: addr.state || '',
      postalCode: addr.postalCode || '',
      country: addr.country || 'United States',
      isDefault: Boolean(addr.isDefault)
    });
    setShowAddrForm(true);
  };

  const handleSaveAddress = (e) => {
    e.preventDefault();
    if (!addrForm.fullName.trim() || !addrForm.street.trim() || !addrForm.city.trim()) {
      setAddrError('Full name, street address, and city are required.');
      return;
    }
    setAddrError('');

    const payload = {
      label: addrForm.label.trim() || 'Home',
      fullName: addrForm.fullName.trim(),
      phone: addrForm.phone.trim(),
      street: addrForm.street.trim(),
      city: addrForm.city.trim(),
      state: addrForm.state.trim(),
      postalCode: addrForm.postalCode.trim(),
      country: addrForm.country.trim() || 'United States',
      isDefault: Boolean(addrForm.isDefault)
    };

    if (editingAddrId) {
      updateAddress(editingAddrId, payload);
    } else {
      addAddress(payload);
    }

    setShowAddrForm(false);
    setEditingAddrId(null);
    setAddrForm(EMPTY_ADDR);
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
                background: 'linear-gradient(135deg, #123F36, #2A6B5C)',
                color: '#fff',
                fontWeight: 800,
                fontSize: '1.15rem',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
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
              <span>Switch / New Profile</span>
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
          <div className="demo-info-strip" style={{ marginBottom: 20 }}>
            <Info size={15} color="var(--color-primary)" style={{ flexShrink: 0, marginTop: 2 }} />
            <span>
              <strong>Local Demo Account:</strong> Profile details, delivery addresses, and order
              history are stored only in this browser&apos;s LocalStorage and are not real backend
              records.
            </span>
          </div>

          {activeTab === 'profile' && (
            <div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 20,
                  flexWrap: 'wrap',
                  gap: 10
                }}
              >
                <h1 style={{ fontSize: '1.35rem' }}>Profile Information</h1>
                <span className="badge badge-accent">Demo Member</span>
              </div>

              {profileError && (
                <div
                  style={{
                    padding: '10px 12px',
                    borderRadius: 'var(--radius-sm)',
                    backgroundColor: 'var(--danger-soft)',
                    color: 'var(--danger)',
                    fontSize: '0.84rem',
                    fontWeight: 600,
                    marginBottom: 16
                  }}
                >
                  {profileError}
                </div>
              )}

              <form onSubmit={handleSaveProfile} style={{ display: 'grid', gap: 16, maxWidth: 520 }}>
                <div className="form-group">
                  <label className="form-label" htmlFor="profile-name">
                    Full Name
                  </label>
                  <input
                    id="profile-name"
                    className="form-input"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="profile-email">
                    Email Address
                  </label>
                  <input
                    id="profile-email"
                    type="email"
                    className="form-input"
                    value={editEmail}
                    onChange={(e) => setEditEmail(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="profile-phone">
                    Phone Number
                  </label>
                  <input
                    id="profile-phone"
                    className="form-input"
                    value={editPhone}
                    onChange={(e) => setEditPhone(e.target.value)}
                    placeholder="Add phone number"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="profile-dept">
                    Preferred Department
                  </label>
                  <select
                    id="profile-dept"
                    className="form-select"
                    value={editCategory}
                    onChange={(e) => setEditCategory(e.target.value)}
                  >
                    <option value="All">All Departments</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.name}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="profile-bio">
                    Shopping Preferences / Notes
                  </label>
                  <textarea
                    id="profile-bio"
                    rows={3}
                    className="form-textarea"
                    value={editBio}
                    onChange={(e) => setEditBio(e.target.value)}
                    placeholder="Tell us about your favorite brands or sizing preferences..."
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
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 18,
                  flexWrap: 'wrap',
                  gap: 10
                }}
              >
                <h2 style={{ fontSize: '1.35rem' }}>My Orders</h2>
                <Link to="/orders" className="btn btn-primary btn-sm">
                  Open Tracking &amp; Returns
                </Link>
              </div>
              {orders.length === 0 ? (
                <p style={{ color: 'var(--text-secondary)' }}>
                  You haven&apos;t placed any demo orders yet.{' '}
                  <Link to="/products" style={{ color: 'var(--color-primary)', fontWeight: 600 }}>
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
                      border: '1px solid var(--border-color)',
                      marginBottom: 12
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        flexWrap: 'wrap',
                        gap: 8,
                        alignItems: 'center'
                      }}
                    >
                      <strong>{order.id}</strong>
                      <span
                        className={`badge ${
                          order.cancellation
                            ? 'badge-danger'
                            : order.returnRequest
                            ? 'badge-warning'
                            : 'badge-success'
                        }`}
                      >
                        {order.status}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: 6 }}>
                      {order.items.length} item(s) · Total: <strong>{formatPrice(order.total)}</strong>{' '}
                      · {new Date(order.date).toLocaleDateString()}
                    </div>
                    <div style={{ marginTop: 10 }}>
                      <Link to="/orders" className="btn btn-outline btn-sm">
                        Track / Manage Order
                      </Link>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'wishlist' && (
            <div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 18,
                  flexWrap: 'wrap',
                  gap: 10
                }}
              >
                <h2 style={{ fontSize: '1.35rem' }}>Saved Wishlist</h2>
                <Link to="/wishlist" className="btn btn-outline btn-sm">
                  Open Wishlist Page
                </Link>
              </div>
              {wishlistItems.length === 0 ? (
                <p style={{ color: 'var(--text-secondary)' }}>No saved items yet.</p>
              ) : (
                <div style={{ display: 'grid', gap: 12 }}>
                  {wishlistItems.map((item) => {
                    const title = getProductTitle(item);
                    const price = getSellingPrice(item);
                    return (
                      <div
                        key={item.id}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 14,
                          padding: 12,
                          border: '1px solid var(--border-color)',
                          borderRadius: 'var(--radius-sm)'
                        }}
                      >
                        <img
                          src={item.thumbnail}
                          alt={title}
                          onError={handleProductImageError}
                          style={{ width: 56, height: 56, borderRadius: 8, objectFit: 'cover' }}
                        />
                        <div style={{ flex: 1 }}>
                          <Link to={`/product/${item.id}`} style={{ fontWeight: 700 }}>
                            {title}
                          </Link>
                          <div style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                            {formatPrice(price)}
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
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {activeTab === 'addresses' && (
            <div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 18,
                  flexWrap: 'wrap',
                  gap: 10
                }}
              >
                <h2 style={{ fontSize: '1.35rem' }}>Saved Delivery Addresses</h2>
                <button type="button" className="btn btn-primary btn-sm" onClick={openNewAddressForm}>
                  <Plus size={15} />
                  <span>Add Address</span>
                </button>
              </div>

              {showAddrForm && (
                <form
                  onSubmit={handleSaveAddress}
                  className="checkout-addr-grid"
                  style={{
                    padding: 18,
                    backgroundColor: 'var(--bg-secondary)',
                    border: '1px solid var(--border-color)',
                    borderRadius: 'var(--radius-md)',
                    marginBottom: 20
                  }}
                >
                  <div style={{ gridColumn: '1 / -1', fontWeight: 700, fontSize: '0.96rem' }}>
                    {editingAddrId ? 'Edit Delivery Address' : 'Add New Delivery Address'}
                  </div>

                  {addrError && (
                    <div
                      style={{
                        gridColumn: '1 / -1',
                        color: 'var(--danger)',
                        fontSize: '0.82rem',
                        fontWeight: 600
                      }}
                    >
                      {addrError}
                    </div>
                  )}

                  <input
                    className="form-input"
                    placeholder="Label (Home, Office)"
                    value={addrForm.label}
                    onChange={(e) => setAddrForm({ ...addrForm, label: e.target.value })}
                  />
                  <input
                    className="form-input"
                    placeholder="Full Name *"
                    value={addrForm.fullName}
                    onChange={(e) => setAddrForm({ ...addrForm, fullName: e.target.value })}
                    required
                  />
                  <input
                    className="form-input"
                    placeholder="Street Address *"
                    style={{ gridColumn: '1 / -1' }}
                    value={addrForm.street}
                    onChange={(e) => setAddrForm({ ...addrForm, street: e.target.value })}
                    required
                  />
                  <input
                    className="form-input"
                    placeholder="City *"
                    value={addrForm.city}
                    onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })}
                    required
                  />
                  <input
                    className="form-input"
                    placeholder="State / Province"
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
                    placeholder="Country"
                    value={addrForm.country}
                    onChange={(e) => setAddrForm({ ...addrForm, country: e.target.value })}
                  />
                  <input
                    className="form-input"
                    placeholder="Phone Number"
                    style={{ gridColumn: '1 / -1' }}
                    value={addrForm.phone}
                    onChange={(e) => setAddrForm({ ...addrForm, phone: e.target.value })}
                  />
                  <label className="filter-check-label" style={{ gridColumn: '1 / -1' }}>
                    <input
                      type="checkbox"
                      checked={addrForm.isDefault}
                      onChange={(e) => setAddrForm({ ...addrForm, isDefault: e.target.checked })}
                    />
                    <span>Set as default delivery address</span>
                  </label>
                  <div style={{ gridColumn: '1 / -1', display: 'flex', gap: 10 }}>
                    <button type="submit" className="btn btn-primary btn-sm">
                      {editingAddrId ? 'Update Address' : 'Save Address'}
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => {
                        setShowAddrForm(false);
                        setEditingAddrId(null);
                      }}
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
                        border: addr.isDefault
                          ? '1.5px solid var(--color-primary)'
                          : '1px solid var(--border-color)',
                        backgroundColor: addr.isDefault ? 'var(--accent-soft)' : 'var(--bg-surface)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                        gap: 12,
                        flexWrap: 'wrap'
                      }}
                    >
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                          <strong>{addr.fullName}</strong>
                          <span className="badge badge-dark">{addr.label}</span>
                          {addr.isDefault && <span className="badge badge-accent">Default</span>}
                        </div>
                        <div style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                          {addr.street}, {addr.city}
                          {addr.state ? `, ${addr.state}` : ''} {addr.postalCode}, {addr.country}
                        </div>
                        {addr.phone && (
                          <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: 2 }}>
                            {addr.phone}
                          </div>
                        )}
                      </div>

                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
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
                          className="btn btn-outline btn-sm"
                          onClick={() => openEditAddressForm(addr)}
                          aria-label="Edit address"
                        >
                          <Edit3 size={14} />
                          <span>Edit</span>
                        </button>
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
