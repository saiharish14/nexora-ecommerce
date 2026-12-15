import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Minus, Plus, ShoppingBag, Tag, Trash2, X } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useCatalog } from '../context/CatalogContext';
import { useToast } from '../context/ToastContext';
import { formatPrice, FREE_SHIPPING_THRESHOLD } from '../utils/helpers';
import { handleProductImageError } from '../utils/productHelpers';
import Breadcrumbs from '../components/Breadcrumbs';

export default function Cart() {
  const {
    cartItems,
    totals,
    couponCode,
    updateQuantity,
    removeFromCart,
    applyCoupon,
    removeCoupon
  } = useCart();

  const [couponInput, setCouponInput] = useState('');
  const [couponFeedback, setCouponFeedback] = useState('');
  const { isAuthenticated } = useAuth();
  const { coupons } = useCatalog();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleProceedToCheckout = () => {
    if (!isAuthenticated) {
      showToast('Please sign in or create a demo profile before checkout.', 'info');
      navigate('/login', {
        state: { from: '/checkout', checkoutAuthRequired: true }
      });
      return;
    }
    navigate('/checkout');
  };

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

  const remainingForFreeShipping = Math.max(
    0,
    FREE_SHIPPING_THRESHOLD - (totals.subtotal - totals.couponDiscount)
  );

  return (
    <div className="container section-sm page-enter">
      <Breadcrumbs items={[{ label: 'Shopping Cart' }]} />

      <h1 className="section-title" style={{ marginBottom: 24 }}>
        Shopping Cart ({cartItems.reduce((sum, i) => sum + i.quantity, 0)})
      </h1>

      {cartItems.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">
            <ShoppingBag size={28} />
          </div>
          <h3>Your Nexora Collective cart is empty</h3>
          <p>
            Looks like you haven&apos;t added anything yet. Explore our latest arrivals and
            curated collections.
          </p>
          <Link to="/products" className="btn btn-primary">
            Continue Shopping
          </Link>
        </div>
      ) : (
        <div className="two-col-layout">
          <div className="surface-card">
            {remainingForFreeShipping > 0 ? (
              <div
                className="badge badge-purple"
                style={{ width: '100%', padding: '10px 14px', marginBottom: 14, borderRadius: 8 }}
              >
                Add {formatPrice(remainingForFreeShipping)} more to unlock Free Express Delivery!
              </div>
            ) : (
              <div
                className="badge badge-success"
                style={{ width: '100%', padding: '10px 14px', marginBottom: 14, borderRadius: 8 }}
              >
                You&apos;ve unlocked Free Express Delivery on this order!
              </div>
            )}

            {cartItems.map((item) => (
              <div key={item.variantKey} className="cart-item-row">
                <Link to={`/product/${item.id}`}>
                  <img
                    src={item.thumbnail}
                    alt={item.title || item.name}
                    className="cart-item-img"
                    onError={handleProductImageError}
                  />
                </Link>

                <div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                    {item.brand}
                  </div>
                  <Link
                    to={`/product/${item.id}`}
                    style={{ fontWeight: 700, fontSize: '1rem', display: 'block', marginTop: 2 }}
                  >
                    {item.title || item.name}
                  </Link>
                  <div
                    style={{
                      display: 'flex',
                      gap: 10,
                      fontSize: '0.8rem',
                      color: 'var(--text-secondary)',
                      marginTop: 4
                    }}
                  >
                    {item.selectedSize && <span>Size: {item.selectedSize}</span>}
                    {item.selectedColor && <span>Finish: {item.selectedColor}</span>}
                    {item.selectedStorage && <span>Option: {item.selectedStorage}</span>}
                  </div>
                  <div style={{ marginTop: 8, fontWeight: 700, fontSize: '0.95rem' }}>
                    {formatPrice(item.price)}
                    {item.originalPrice > item.price && (
                      <span
                        style={{
                          marginLeft: 8,
                          fontSize: '0.8rem',
                          color: 'var(--text-muted)',
                          textDecoration: 'line-through',
                          fontWeight: 400
                        }}
                      >
                        {formatPrice(item.originalPrice)}
                      </span>
                    )}
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 10 }}>
                  <div className="qty-control">
                    <button
                      type="button"
                      className="qty-btn"
                      onClick={() => updateQuantity(item.variantKey, item.quantity - 1)}
                      aria-label="Decrease quantity"
                    >
                      <Minus size={14} />
                    </button>
                    <span className="qty-value">{item.quantity}</span>
                    <button
                      type="button"
                      className="qty-btn"
                      onClick={() => updateQuantity(item.variantKey, item.quantity + 1)}
                      aria-label="Increase quantity"
                    >
                      <Plus size={14} />
                    </button>
                  </div>

                  <div style={{ fontWeight: 800, fontSize: '1rem' }}>
                    {formatPrice(item.price * item.quantity)}
                  </div>

                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    style={{ color: 'var(--danger)', padding: '4px 8px' }}
                    onClick={() => removeFromCart(item.variantKey)}
                  >
                    <Trash2 size={14} />
                    <span>Remove</span>
                  </button>
                </div>
              </div>
            ))}

            <div style={{ marginTop: 18, paddingTop: 16, borderTop: '1px solid var(--border-light)' }}>
              <Link to="/products" className="btn btn-outline btn-sm">
                Continue Shopping
              </Link>
            </div>
          </div>

          <aside className="surface-card">
            <h2 style={{ fontSize: '1.15rem', marginBottom: 18 }}>Order Summary</h2>

            <form onSubmit={handleApplyCoupon} style={{ marginBottom: 18 }}>
              <label className="form-label" htmlFor="coupon-input">
                Promo / Coupon Code
              </label>
              <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
                <input
                  id="coupon-input"
                  type="text"
                  className="form-input"
                  placeholder="Try NEXORA15 or WELCOME10"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                />
                <button type="submit" className="btn btn-outline">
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
                <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginTop: 6 }}>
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
              <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                {formatPrice(totals.subtotal)}
              </span>
            </div>

            {totals.productSavings > 0 && (
              <div className="summary-line" style={{ color: 'var(--success)' }}>
                <span>Catalog Savings</span>
                <span>-{formatPrice(totals.productSavings)}</span>
              </div>
            )}

            {totals.couponDiscount > 0 && (
              <div className="summary-line" style={{ color: 'var(--accent-primary)' }}>
                <span>Coupon Discount</span>
                <span>-{formatPrice(totals.couponDiscount)}</span>
              </div>
            )}

            <div className="summary-line">
              <span>Delivery Charges</span>
              <span style={{ fontWeight: 600, color: totals.deliveryCharge === 0 ? 'var(--success)' : 'var(--text-primary)' }}>
                {totals.deliveryCharge === 0 ? 'FREE' : formatPrice(totals.deliveryCharge)}
              </span>
            </div>

            <div className="summary-total">
              <span>Order Total</span>
              <span>{formatPrice(totals.total)}</span>
            </div>

            <button
              type="button"
              className="btn btn-primary btn-lg btn-full"
              style={{ marginTop: 20 }}
              onClick={handleProceedToCheckout}
            >
              <span>{isAuthenticated ? 'Proceed to Checkout' : 'Sign In to Checkout'}</span>
              <ArrowRight size={17} />
            </button>
          </aside>
        </div>
      )}
    </div>
  );
}
