import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  CreditCard,
  Info,
  MapPin,
  PackageCheck,
  ShieldCheck,
  Tag,
  Truck,
  X
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useCatalog } from '../context/CatalogContext';
import { useToast } from '../context/ToastContext';
import { formatPrice, generateDemoOrderId } from '../utils/helpers';
import { handleProductImageError } from '../utils/productHelpers';
import Breadcrumbs from '../components/Breadcrumbs';

const STEPS = [
  { num: 1, label: 'Shipping Address' },
  { num: 2, label: 'Order Summary' },
  { num: 3, label: 'Payment Method' },
  { num: 4, label: 'Confirmation' }
];

export default function Checkout() {
  const {
    cartItems,
    totals,
    couponCode,
    applyCoupon,
    removeCoupon,
    clearCart
  } = useCart();
  const { user, isAuthenticated, addresses, addAddress, placeDemoOrder } = useAuth();
  const { decrementStockForOrder, recordCouponUsage, coupons } = useCatalog();
  const { showToast } = useToast();

  const defaultAddr = addresses.find((a) => a.isDefault) || addresses[0];

  const [step, setStep] = useState(1);
  const [selectedAddressId, setSelectedAddressId] = useState(defaultAddr?.id || 'new');
  const [shippingForm, setShippingForm] = useState({
    fullName: user?.fullName || '',
    phone: user?.phone || '',
    street: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'United States'
  });
  const [formErrors, setFormErrors] = useState({});
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [couponInput, setCouponInput] = useState('');
  const [couponFeedback, setCouponFeedback] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  useEffect(() => {
    if (selectedAddressId === 'new' && addresses.length > 0 && !confirmedOrder) {
      const def = addresses.find((a) => a.isDefault) || addresses[0];
      if (def) setSelectedAddressId(def.id);
    }
  }, [addresses, confirmedOrder]);

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        state={{ from: '/checkout', checkoutAuthRequired: true }}
        replace
      />
    );
  }

  const activeAddress =
    selectedAddressId !== 'new'
      ? addresses.find((a) => a.id === selectedAddressId)
      : null;

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    const res = applyCoupon(couponInput);
    if (!res.ok) {
      setCouponFeedback(res.message);
    } else {
      setCouponFeedback('');
      setCouponInput('');
    }
  };

  const handleAddressContinue = (e) => {
    e.preventDefault();
    if (selectedAddressId !== 'new' && activeAddress) {
      setStep(2);
      return;
    }

    const next = {};
    if (!shippingForm.fullName.trim()) next.fullName = 'Full name is required.';
    if (!shippingForm.phone.trim()) next.phone = 'Phone number is required.';
    if (!shippingForm.street.trim()) next.street = 'Street address is required.';
    if (!shippingForm.city.trim()) next.city = 'City is required.';
    if (!shippingForm.state.trim()) next.state = 'State is required.';
    if (!shippingForm.postalCode.trim()) next.postalCode = 'Postal code is required.';

    setFormErrors(next);
    if (Object.keys(next).length > 0) return;

    const saved = addAddress({
      label: addresses.length === 0 ? 'Home' : 'Shipping',
      fullName: shippingForm.fullName.trim(),
      phone: shippingForm.phone.trim(),
      street: shippingForm.street.trim(),
      city: shippingForm.city.trim(),
      state: shippingForm.state.trim(),
      postalCode: shippingForm.postalCode.trim(),
      country: shippingForm.country.trim() || 'United States'
    });
    if (saved) {
      setSelectedAddressId(saved.id);
    }
    setStep(2);
  };

  const handleConfirmDemoOrder = () => {
    const orderId = generateDemoOrderId();
    const chosenAddress = activeAddress || shippingForm;
    const paymentLabel =
      paymentMethod === 'cod'
        ? 'Cash on Delivery (Demo)'
        : paymentMethod === 'card'
        ? 'Simulated Demo Card (No card details stored)'
        : 'Simulated Instant Wallet (Demo)';

    const order = placeDemoOrder({
      id: orderId,
      paymentMethod: paymentLabel,
      couponCode: totals.appliedCoupon?.code || null,
      items: cartItems.map((item) => ({
        id: item.id,
        title: item.title || item.name,
        name: item.title || item.name,
        price: item.price,
        quantity: item.quantity,
        thumbnail: item.thumbnail,
        selectedSize: item.selectedSize,
        selectedColor: item.selectedColor,
        selectedStorage: item.selectedStorage
      })),
      subtotal: totals.subtotal,
      productSavings: totals.productSavings,
      discount: totals.couponDiscount,
      deliveryCharge: totals.deliveryCharge,
      total: totals.total,
      shippingAddress: {
        fullName: chosenAddress.fullName,
        phone: chosenAddress.phone,
        street: chosenAddress.street,
        city: chosenAddress.city,
        state: chosenAddress.state,
        postalCode: chosenAddress.postalCode,
        country: chosenAddress.country
      }
    });

    setConfirmedOrder(order);
    decrementStockForOrder(cartItems);
    if (totals.appliedCoupon?.code) {
      recordCouponUsage(totals.appliedCoupon.code);
    }
    clearCart();
    setStep(4);
    showToast(`Demo order ${orderId} confirmed!`, 'success');
  };

  if (cartItems.length === 0 && !confirmedOrder) {
    return (
      <div className="container section-sm page-enter">
        <Breadcrumbs items={[{ label: 'Cart', to: '/cart' }, { label: 'Checkout' }]} />
        <div className="empty-state">
          <h3>Your cart is empty</h3>
          <p>Add some products to your shopping cart before proceeding to checkout.</p>
          <Link to="/products" className="btn btn-primary">
            Browse Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container section-sm page-enter">
      <Breadcrumbs items={[{ label: 'Cart', to: '/cart' }, { label: 'Checkout' }]} />

      <div style={{ marginBottom: 24 }}>
        <h1 className="section-title">Checkout</h1>
        <p className="section-subtitle">
          Signed in as <strong>{user.fullName}</strong> ({user.email}) · Simulated Nexora Collective demo
          checkout
        </p>
      </div>

      {/* Stepper */}
      <div className="stepper">
        {STEPS.map((s) => {
          const isDone = step > s.num || (step === 4 && s.num === 4);
          const isActive = step === s.num && step !== 4;
          return (
            <div
              key={s.num}
              className={`step-item ${isActive ? 'is-active' : ''} ${isDone ? 'is-done' : ''}`}
            >
              <div className="step-num">
                <span>{isDone ? '✓' : s.num}</span>
              </div>
              <span>{s.label}</span>
            </div>
          );
        })}
      </div>

      {step === 4 && confirmedOrder ? (
        <div
          className="surface-card"
          style={{ maxWidth: 740, margin: '0 auto', textAlign: 'center', padding: 40 }}
        >
          <div
            style={{
              width: 68,
              height: 68,
              borderRadius: '50%',
              backgroundColor: 'var(--success-soft)',
              color: 'var(--success)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 16
            }}
          >
            <CheckCircle2 size={36} />
          </div>

          <span className="badge badge-accent">Demo Order Confirmed</span>
          <h2 style={{ fontSize: '1.85rem', marginTop: 10 }}>Thank You for Your Order!</h2>
          <p style={{ color: 'var(--text-secondary)', marginTop: 8 }}>
            Your demo order is saved locally in your browser&apos;s Order History (not a real
            backend transaction).
          </p>

          <div
            style={{
              margin: '24px auto',
              padding: '16px 22px',
              backgroundColor: 'var(--bg-secondary)',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-color)',
              display: 'inline-flex',
              flexDirection: 'column',
              gap: 4
            }}
          >
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              Unique Demo Order ID
            </span>
            <strong
              style={{
                fontSize: '1.35rem',
                letterSpacing: '0.04em',
                color: 'var(--color-primary)'
              }}
            >
              {confirmedOrder.id}
            </strong>
          </div>

          <div
            style={{
              textAlign: 'left',
              backgroundColor: 'var(--bg-secondary)',
              padding: 20,
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-color)',
              marginBottom: 24,
              display: 'grid',
              gap: 10,
              fontSize: '0.9rem'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
              <span style={{ color: 'var(--text-secondary)' }}>Payment Method:</span>
              <strong>{confirmedOrder.paymentMethod}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
              <span style={{ color: 'var(--text-secondary)' }}>Delivering To:</span>
              <strong>
                {confirmedOrder.shippingAddress.fullName}, {confirmedOrder.shippingAddress.street},{' '}
                {confirmedOrder.shippingAddress.city}
              </strong>
            </div>
            {confirmedOrder.discount > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                <span style={{ color: 'var(--text-secondary)' }}>
                  Coupon Applied ({confirmedOrder.couponCode}):
                </span>
                <strong style={{ color: 'var(--color-secondary)' }}>
                  -{formatPrice(confirmedOrder.discount)}
                </strong>
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
              <span style={{ color: 'var(--text-secondary)' }}>Order Total:</span>
              <strong>{formatPrice(confirmedOrder.total)}</strong>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
            <Link to="/orders" className="btn btn-primary">
              <PackageCheck size={17} />
              <span>Track &amp; View Order History</span>
            </Link>
            <Link to="/products" className="btn btn-outline">
              Continue Shopping
            </Link>
          </div>
        </div>
      ) : (
        <div className="two-col-layout">
          <div className="surface-card">
            {step === 1 && (
              <form onSubmit={handleAddressContinue}>
                <h2
                  style={{
                    fontSize: '1.2rem',
                    marginBottom: 16,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8
                  }}
                >
                  <MapPin size={18} color="var(--color-primary)" />
                  <span>1. Select Shipping Address</span>
                </h2>

                {addresses.length > 0 && (
                  <div style={{ display: 'grid', gap: 10, marginBottom: 18 }}>
                    {addresses.map((addr) => (
                      <label
                        key={addr.id}
                        style={{
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: 12,
                          padding: 14,
                          borderRadius: 'var(--radius-sm)',
                          border:
                            selectedAddressId === addr.id
                              ? '2px solid var(--color-primary)'
                              : '1px solid var(--border-color)',
                          backgroundColor:
                            selectedAddressId === addr.id
                              ? 'var(--accent-soft)'
                              : 'var(--bg-surface)',
                          cursor: 'pointer'
                        }}
                      >
                        <input
                          type="radio"
                          name="savedAddress"
                          checked={selectedAddressId === addr.id}
                          onChange={() => setSelectedAddressId(addr.id)}
                          style={{ marginTop: 4, accentColor: 'var(--color-primary)' }}
                        />
                        <div style={{ fontSize: '0.88rem' }}>
                          <div style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
                            <span>{addr.fullName}</span>
                            <span className="badge badge-dark">{addr.label || 'Saved'}</span>
                            {addr.isDefault && <span className="badge badge-accent">Default</span>}
                          </div>
                          <div style={{ color: 'var(--text-secondary)', marginTop: 2 }}>
                            {addr.street}, {addr.city}, {addr.state} {addr.postalCode}, {addr.country}
                          </div>
                          <div style={{ color: 'var(--text-muted)', marginTop: 2 }}>{addr.phone}</div>
                        </div>
                      </label>
                    ))}

                    <label
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                        padding: 12,
                        borderRadius: 'var(--radius-sm)',
                        border:
                          selectedAddressId === 'new'
                            ? '2px solid var(--color-primary)'
                            : '1px solid var(--border-color)',
                        cursor: 'pointer',
                        fontWeight: 600,
                        fontSize: '0.9rem'
                      }}
                    >
                      <input
                        type="radio"
                        name="savedAddress"
                        checked={selectedAddressId === 'new'}
                        onChange={() => setSelectedAddressId('new')}
                        style={{ accentColor: 'var(--color-primary)' }}
                      />
                      <span>+ Deliver to a new address</span>
                    </label>
                  </div>
                )}

                {(selectedAddressId === 'new' || addresses.length === 0) && (
                  <div className="checkout-addr-grid">
                    <div className="form-group">
                      <label className="form-label">Full Name</label>
                      <input
                        className={`form-input ${formErrors.fullName ? 'is-error' : ''}`}
                        value={shippingForm.fullName}
                        onChange={(e) =>
                          setShippingForm({ ...shippingForm, fullName: e.target.value })
                        }
                        placeholder="Jane Doe"
                      />
                      {formErrors.fullName && (
                        <span className="form-error">{formErrors.fullName}</span>
                      )}
                    </div>

                    <div className="form-group">
                      <label className="form-label">Phone Number</label>
                      <input
                        className={`form-input ${formErrors.phone ? 'is-error' : ''}`}
                        value={shippingForm.phone}
                        onChange={(e) =>
                          setShippingForm({ ...shippingForm, phone: e.target.value })
                        }
                        placeholder="+1 (555) 123-4567"
                      />
                      {formErrors.phone && <span className="form-error">{formErrors.phone}</span>}
                    </div>

                    <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                      <label className="form-label">Street Address</label>
                      <input
                        className={`form-input ${formErrors.street ? 'is-error' : ''}`}
                        value={shippingForm.street}
                        onChange={(e) =>
                          setShippingForm({ ...shippingForm, street: e.target.value })
                        }
                        placeholder="123 Mercer Street, Suite 4B"
                      />
                      {formErrors.street && <span className="form-error">{formErrors.street}</span>}
                    </div>

                    <div className="form-group">
                      <label className="form-label">City</label>
                      <input
                        className={`form-input ${formErrors.city ? 'is-error' : ''}`}
                        value={shippingForm.city}
                        onChange={(e) =>
                          setShippingForm({ ...shippingForm, city: e.target.value })
                        }
                        placeholder="New York"
                      />
                      {formErrors.city && <span className="form-error">{formErrors.city}</span>}
                    </div>

                    <div className="form-group">
                      <label className="form-label">State / Province</label>
                      <input
                        className={`form-input ${formErrors.state ? 'is-error' : ''}`}
                        value={shippingForm.state}
                        onChange={(e) =>
                          setShippingForm({ ...shippingForm, state: e.target.value })
                        }
                        placeholder="NY"
                      />
                      {formErrors.state && <span className="form-error">{formErrors.state}</span>}
                    </div>

                    <div className="form-group">
                      <label className="form-label">Postal Code</label>
                      <input
                        className={`form-input ${formErrors.postalCode ? 'is-error' : ''}`}
                        value={shippingForm.postalCode}
                        onChange={(e) =>
                          setShippingForm({ ...shippingForm, postalCode: e.target.value })
                        }
                        placeholder="10013"
                      />
                      {formErrors.postalCode && (
                        <span className="form-error">{formErrors.postalCode}</span>
                      )}
                    </div>

                    <div className="form-group">
                      <label className="form-label">Country</label>
                      <input
                        className="form-input"
                        value={shippingForm.country}
                        onChange={(e) =>
                          setShippingForm({ ...shippingForm, country: e.target.value })
                        }
                      />
                    </div>
                  </div>
                )}

                <div style={{ marginTop: 22, display: 'flex', justifyContent: 'flex-end' }}>
                  <button type="submit" className="btn btn-primary">
                    <span>Continue to Order Summary</span>
                    <ArrowRight size={16} />
                  </button>
                </div>
              </form>
            )}

            {step === 2 && (
              <div>
                <h2
                  style={{
                    fontSize: '1.2rem',
                    marginBottom: 16,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8
                  }}
                >
                  <Truck size={18} color="var(--color-primary)" />
                  <span>2. Review Order Summary</span>
                </h2>

                {activeAddress && (
                  <div
                    style={{
                      padding: 14,
                      borderRadius: 'var(--radius-sm)',
                      backgroundColor: 'var(--bg-secondary)',
                      border: '1px solid var(--border-color)',
                      marginBottom: 18,
                      fontSize: '0.88rem'
                    }}
                  >
                    <div style={{ fontWeight: 700, marginBottom: 4 }}>
                      Shipping To: {activeAddress.fullName}
                    </div>
                    <div style={{ color: 'var(--text-secondary)' }}>
                      {activeAddress.street}, {activeAddress.city}, {activeAddress.state}{' '}
                      {activeAddress.postalCode} · {activeAddress.phone}
                    </div>
                  </div>
                )}

                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {cartItems.map((item) => (
                    <div
                      key={item.variantKey}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 14,
                        paddingBottom: 12,
                        borderBottom: '1px solid var(--border-color)'
                      }}
                    >
                      <img
                        src={item.thumbnail}
                        alt={item.title || item.name}
                        onError={handleProductImageError}
                        style={{ width: 58, height: 58, borderRadius: 8, objectFit: 'cover' }}
                      />
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>
                          {item.title || item.name}
                        </div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                          Qty: {item.quantity}
                          {item.selectedSize ? ` · Size: ${item.selectedSize}` : ''}
                          {item.selectedColor ? ` · ${item.selectedColor}` : ''}
                          {item.selectedStorage ? ` · ${item.selectedStorage}` : ''}
                        </div>
                      </div>
                      <div style={{ fontWeight: 700 }}>{formatPrice(item.price * item.quantity)}</div>
                    </div>
                  ))}
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 22 }}>
                  <button type="button" className="btn btn-outline" onClick={() => setStep(1)}>
                    <ArrowLeft size={16} />
                    <span>Back</span>
                  </button>
                  <button type="button" className="btn btn-primary" onClick={() => setStep(3)}>
                    <span>Continue to Payment</span>
                    <ArrowRight size={16} />
                  </button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div>
                <h2
                  style={{
                    fontSize: '1.2rem',
                    marginBottom: 14,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8
                  }}
                >
                  <CreditCard size={18} color="var(--color-primary)" />
                  <span>3. Select Payment Method (Demo)</span>
                </h2>

                <div className="demo-info-strip" style={{ marginBottom: 18 }}>
                  <Info size={16} color="var(--color-primary)" style={{ flexShrink: 0, marginTop: 2 }} />
                  <span>
                    <strong>Simulated Demo Payment:</strong> No real payment gateway runs and no
                    card numbers, CVV, or banking details are collected or stored.
                  </span>
                </div>

                <div style={{ display: 'grid', gap: 12 }}>
                  <label
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12,
                      padding: 16,
                      borderRadius: 'var(--radius-sm)',
                      border:
                        paymentMethod === 'cod'
                          ? '2px solid var(--color-primary)'
                          : '1px solid var(--border-color)',
                      backgroundColor:
                        paymentMethod === 'cod' ? 'var(--accent-soft)' : 'var(--bg-surface)',
                      cursor: 'pointer'
                    }}
                  >
                    <input
                      type="radio"
                      name="payment"
                      checked={paymentMethod === 'cod'}
                      onChange={() => setPaymentMethod('cod')}
                      style={{ accentColor: 'var(--color-primary)' }}
                    />
                    <div>
                      <div style={{ fontWeight: 700 }}>Cash on Delivery (Demo)</div>
                      <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                        Simulated pay-on-delivery confirmation.
                      </div>
                    </div>
                  </label>

                  <label
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12,
                      padding: 16,
                      borderRadius: 'var(--radius-sm)',
                      border:
                        paymentMethod === 'card'
                          ? '2px solid var(--color-primary)'
                          : '1px solid var(--border-color)',
                      backgroundColor:
                        paymentMethod === 'card' ? 'var(--accent-soft)' : 'var(--bg-surface)',
                      cursor: 'pointer'
                    }}
                  >
                    <input
                      type="radio"
                      name="payment"
                      checked={paymentMethod === 'card'}
                      onChange={() => setPaymentMethod('card')}
                      style={{ accentColor: 'var(--color-primary)' }}
                    />
                    <div>
                      <div style={{ fontWeight: 700 }}>Simulated Demo Card</div>
                      <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                        Instant demo authorization without entering sensitive card numbers or CVV.
                      </div>
                    </div>
                  </label>

                  <label
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12,
                      padding: 16,
                      borderRadius: 'var(--radius-sm)',
                      border:
                        paymentMethod === 'wallet'
                          ? '2px solid var(--color-primary)'
                          : '1px solid var(--border-color)',
                      backgroundColor:
                        paymentMethod === 'wallet' ? 'var(--accent-soft)' : 'var(--bg-surface)',
                      cursor: 'pointer'
                    }}
                  >
                    <input
                      type="radio"
                      name="payment"
                      checked={paymentMethod === 'wallet'}
                      onChange={() => setPaymentMethod('wallet')}
                      style={{ accentColor: 'var(--color-primary)' }}
                    />
                    <div>
                      <div style={{ fontWeight: 700 }}>Simulated Instant Wallet (Demo)</div>
                      <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                        One-click simulated wallet confirmation.
                      </div>
                    </div>
                  </label>
                </div>

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    marginTop: 24,
                    gap: 12,
                    flexWrap: 'wrap'
                  }}
                >
                  <button type="button" className="btn btn-outline" onClick={() => setStep(2)}>
                    <ArrowLeft size={16} />
                    <span>Back</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn-accent btn-lg"
                    onClick={handleConfirmDemoOrder}
                  >
                    <ShieldCheck size={18} />
                    <span>Place Demo Order ({formatPrice(totals.total)})</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right Summary Sidebar with Coupon Input */}
          <aside className="surface-card">
            <h3 style={{ fontSize: '1.08rem', marginBottom: 14 }}>
              Bag ({cartItems.reduce((s, i) => s + i.quantity, 0)} items)
            </h3>

            <form onSubmit={handleApplyCoupon} style={{ marginBottom: 16 }}>
              <label className="form-label" htmlFor="checkout-coupon">
                Demo Coupon Code
              </label>
              <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
                <input
                  id="checkout-coupon"
                  type="text"
                  className="form-input"
                  placeholder="NEXORA15 / WELCOME10"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                />
                <button type="submit" className="btn btn-outline btn-sm">
                  Apply
                </button>
              </div>
              {couponFeedback && (
                <div className="form-error" style={{ marginTop: 6 }}>
                  {couponFeedback}
                </div>
              )}
              {totals.appliedCoupon && (
                <div
                  className="badge badge-purple"
                  style={{ marginTop: 8, padding: '6px 10px', gap: 8 }}
                >
                  <Tag size={13} />
                  <span>
                    {totals.appliedCoupon.code} ({totals.appliedCoupon.label})
                  </span>
                  <button
                    type="button"
                    onClick={removeCoupon}
                    aria-label="Remove coupon"
                    style={{ display: 'inline-flex' }}
                  >
                    <X size={13} />
                  </button>
                </div>
              )}
              {!couponCode && (
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 6 }}>
                  Active codes:{' '}
                  {coupons
                    .filter((c) => c.isActive !== false)
                    .slice(0, 3)
                    .map((c, i) => (
                      <span key={c.code}>
                        {i > 0 ? ', ' : ''}
                        <strong>{c.code}</strong>
                      </span>
                    ))}
                </div>
              )}
            </form>

            <div className="summary-line">
              <span>Subtotal</span>
              <span>{formatPrice(totals.subtotal)}</span>
            </div>
            {totals.productSavings > 0 && (
              <div className="summary-line" style={{ color: 'var(--color-secondary)' }}>
                <span>Catalog Savings</span>
                <span>-{formatPrice(totals.productSavings)}</span>
              </div>
            )}
            {totals.couponDiscount > 0 && (
              <div className="summary-line" style={{ color: 'var(--color-primary)', fontWeight: 600 }}>
                <span>Promo Discount ({totals.appliedCoupon?.code})</span>
                <span>-{formatPrice(totals.couponDiscount)}</span>
              </div>
            )}
            <div className="summary-line">
              <span>Delivery</span>
              <span style={{ fontWeight: 600, color: totals.deliveryCharge === 0 ? 'var(--color-secondary)' : 'inherit' }}>
                {totals.deliveryCharge === 0 ? 'FREE' : formatPrice(totals.deliveryCharge)}
              </span>
            </div>
            <div className="summary-total">
              <span>Order Total</span>
              <span>{formatPrice(totals.total)}</span>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
