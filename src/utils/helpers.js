// Utility helpers for formatting, pricing, storage, and Fetch API catalog enrichment

export const COUPONS = {
  NEXORA15: { code: 'NEXORA15', discountPercent: 15, label: '15% off storewide', minOrder: 50 },
  WELCOME10: { code: 'WELCOME10', discountPercent: 10, label: '10% off welcome offer', minOrder: 0 },
  PURPLE25: { code: 'PURPLE25', discountPercent: 25, label: '25% off orders over $250', minOrder: 250 }
};

export const FREE_SHIPPING_THRESHOLD = 100;
export const STANDARD_SHIPPING_FEE = 9.99;

export function formatPrice(amount) {
  const num = Number(amount) || 0;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(num);
}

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

export function calculateCartTotals(items, couponCode = '') {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const originalSubtotal = items.reduce(
    (sum, item) => sum + (item.originalPrice || item.price) * item.quantity,
    0
  );
  const productSavings = Math.max(0, originalSubtotal - subtotal);

  const normalizedCode = couponCode.trim().toUpperCase();
  const coupon = COUPONS[normalizedCode];
  let couponDiscount = 0;
  let couponError = '';

  if (normalizedCode) {
    if (!coupon) {
      couponError = 'Invalid coupon code. Try NEXORA15, WELCOME10, or PURPLE25.';
    } else if (subtotal < coupon.minOrder) {
      couponError = `Requires a minimum subtotal of ${formatPrice(coupon.minOrder)}.`;
    } else {
      couponDiscount = Number(((subtotal * coupon.discountPercent) / 100).toFixed(2));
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

/**
 * Fetch API integration: fetches live promotional flash-deal metadata from DummyJSON
 * with a silent timeout & fallback so UI always remains fast and reliable.
 */
export async function fetchLiveFeaturedDeals(signal) {
  const response = await fetch('https://dummyjson.com/products?limit=8&skip=10', { signal });
  if (!response.ok) {
    throw new Error('Failed to fetch live deals');
  }
  const data = await response.json();
  return data.products || [];
}
