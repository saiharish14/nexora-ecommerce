import { formatCurrency } from './formatCurrency';

// Utility helpers for formatting, pricing, storage, and Fetch API catalog enrichment

export const DEFAULT_COUPONS = [
  {
    code: 'NEXORA15',
    discountType: 'percent',
    discountValue: 15,
    discountPercent: 15,
    label: '15% off storewide',
    minOrder: 50,
    expiryDate: '2027-12-31',
    usageLimit: 500,
    usedCount: 12,
    isActive: true
  },
  {
    code: 'WELCOME10',
    discountType: 'percent',
    discountValue: 10,
    discountPercent: 10,
    label: '10% off welcome offer',
    minOrder: 0,
    expiryDate: '2027-12-31',
    usageLimit: 1000,
    usedCount: 28,
    isActive: true
  },
  {
    code: 'PURPLE25',
    discountType: 'percent',
    discountValue: 25,
    discountPercent: 25,
    label: '25% off orders over $250',
    minOrder: 250,
    expiryDate: '2027-12-31',
    usageLimit: 250,
    usedCount: 6,
    isActive: true
  }
];

export const COUPONS = DEFAULT_COUPONS.reduce((acc, c) => {
  acc[c.code] = c;
  return acc;
}, {});

export const FREE_SHIPPING_THRESHOLD = 100;
export const STANDARD_SHIPPING_FEE = 9.99;

export const formatPrice = formatCurrency;

export function getStoredJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function setStoredJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function isCouponExpired(expiryDate) {
  if (!expiryDate) return false;
  const today = new Date().toISOString().slice(0, 10);
  return String(expiryDate) < today;
}

export function calculateCartTotals(items, couponCode = '', couponCatalog = DEFAULT_COUPONS) {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const originalSubtotal = items.reduce(
    (sum, item) => sum + (item.originalPrice || item.price) * item.quantity,
    0
  );
  const productSavings = Math.max(0, originalSubtotal - subtotal);

  const normalizedCode = couponCode.trim().toUpperCase();
  const list = Array.isArray(couponCatalog)
    ? couponCatalog
    : Object.values(couponCatalog || DEFAULT_COUPONS);
  const coupon = list.find((c) => c.code.toUpperCase() === normalizedCode);

  let couponDiscount = 0;
  let couponError = '';

  if (normalizedCode) {
    if (!coupon) {
      couponError = 'Invalid coupon code. Check active promo codes and try again.';
    } else if (coupon.isActive === false) {
      couponError = `Coupon ${coupon.code} is currently inactive.`;
    } else if (isCouponExpired(coupon.expiryDate)) {
      couponError = `Coupon ${coupon.code} expired on ${coupon.expiryDate}.`;
    } else if (
      Number(coupon.usageLimit) > 0 &&
      Number(coupon.usedCount || 0) >= Number(coupon.usageLimit)
    ) {
      couponError = `Coupon ${coupon.code} has reached its usage limit.`;
    } else if (subtotal < (Number(coupon.minOrder) || 0)) {
      couponError = `Requires a minimum subtotal of ${formatPrice(coupon.minOrder)}.`;
    } else {
      const value = Number(coupon.discountValue ?? coupon.discountPercent) || 0;
      if (coupon.discountType === 'fixed') {
        couponDiscount = Number(Math.min(subtotal, value).toFixed(2));
      } else {
        couponDiscount = Number(((subtotal * value) / 100).toFixed(2));
      }
    }
  }

  const discountedSubtotal = Math.max(0, subtotal - couponDiscount);
  const deliveryCharge =
    items.length === 0 || discountedSubtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
  const total = Number((discountedSubtotal + deliveryCharge).toFixed(2));

  return {
    subtotal: Number(subtotal.toFixed(2)),
    productSavings: Number(productSavings.toFixed(2)),
    couponDiscount,
    deliveryCharge,
    total,
    appliedCoupon: coupon && !couponError ? coupon : null,
    couponError
  };
}

export function generateDemoOrderId() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `NXR-${new Date().getFullYear()}-${suffix}`;
}

export async function fetchLiveFeaturedDeals(signal) {
  const response = await fetch('https://dummyjson.com/products?limit=8&skip=10', { signal });
  if (!response.ok) {
    throw new Error('Failed to fetch live deals');
  }
  const data = await response.json();
  return data.products || [];
}
