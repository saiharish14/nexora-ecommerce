export const FALLBACK_PRODUCT_IMAGE = '/images/fallback-product.svg';

export function slugify(text = '') {
  return String(text)
    .toLowerCase()
    .trim()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function getProductTitle(product) {
  return product?.title || product?.name || 'Untitled Product';
}

export function getSellingPrice(product) {
  if (!product) return 0;
  if (typeof product.discountedPrice === 'number') return product.discountedPrice;
  return Number(product.price) || 0;
}

export function getOriginalPrice(product) {
  if (!product) return 0;
  if (typeof product.originalPrice === 'number' && product.originalPrice > 0) {
    return product.originalPrice;
  }
  return Number(product.price) || 0;
}

export function getDiscountPercent(product) {
  if (!product) return 0;
  if (typeof product.discountPercentage === 'number') {
    return Math.round(product.discountPercentage);
  }
  if (typeof product.discount === 'number') {
    return Math.round(product.discount);
  }
  const orig = getOriginalPrice(product);
  const sell = getSellingPrice(product);
  if (orig > sell && orig > 0) {
    return Math.round(((orig - sell) / orig) * 100);
  }
  return 0;
}

export function handleProductImageError(event) {
  const img = event.currentTarget;
  if (img.dataset.fallbackApplied) return;
  img.dataset.fallbackApplied = 'true';
  img.src = FALLBACK_PRODUCT_IMAGE;
}

export function getAvailabilityStatus(stock) {
  const count = Number(stock) || 0;
  if (count <= 0) return 'Out of Stock';
  if (count <= 5) return 'Low Stock';
  return 'In Stock';
}

/**
 * Resolves department slugs, names, or legacy category parameters into canonical department names.
 */
export function resolveDepartmentFilter(rawParam, departments = []) {
  if (!rawParam || rawParam === 'All') {
    return { department: 'All', subcategory: 'All' };
  }

  const normalized = String(rawParam).trim().toLowerCase();

  // Legacy category mapping
  const legacyMap = {
    shoes: { department: 'Footwear', subcategory: 'All' },
    'beauty products': { department: 'Beauty & Personal Care', subcategory: 'All' },
    "men's clothing": { department: 'Fashion', subcategory: "Men's Clothing" },
    "women's clothing": { department: 'Fashion', subcategory: "Women's Clothing" }
  };
  if (legacyMap[normalized]) {
    return legacyMap[normalized];
  }

  const matchedDept = departments.find(
    (d) =>
      d.name.toLowerCase() === normalized ||
      d.slug.toLowerCase() === normalized ||
      d.id.toLowerCase() === normalized
  );
  if (matchedDept) {
    return { department: matchedDept.name, subcategory: 'All' };
  }

  return { department: rawParam, subcategory: 'All' };
}
