import {
  FALLBACK_PRODUCT_IMAGE,
  getAvailabilityStatus,
  slugify
} from '../utils/productHelpers';

const CLOTHING_SIZES = ['S', 'M', 'L', 'XL'];
const SHOE_SIZES = ['US 7', 'US 8', 'US 9', 'US 10', 'US 11'];

function inferDepartmentAndSubcategory(apiCategory = '', title = '') {
  const cat = String(apiCategory).toLowerCase();
  const lowerTitle = String(title).toLowerCase();

  switch (cat) {
    case 'smartphones':
      return { category: 'Electronics', subcategory: 'Smartphones' };
    case 'laptops':
      return { category: 'Electronics', subcategory: 'Laptops' };
    case 'tablets':
      return { category: 'Electronics', subcategory: 'Tablets' };
    case 'mobile-accessories':
      if (/airpods|headphone|earbud|speaker|homepod|echo/.test(lowerTitle)) {
        return { category: 'Electronics', subcategory: 'Headphones' };
      }
      if (/watch/.test(lowerTitle)) {
        return { category: 'Electronics', subcategory: 'Smartwatches' };
      }
      return { category: 'Electronics', subcategory: 'Mobile Accessories' };
    case 'mens-shirts':
      return { category: 'Fashion', subcategory: "Men's Clothing" };
    case 'womens-dresses':
      if (/gown|evening|corset|pea|formal/.test(lowerTitle)) {
        return { category: 'Fashion', subcategory: 'Formal Wear' };
      }
      return { category: 'Fashion', subcategory: "Women's Clothing" };
    case 'tops':
      return { category: 'Fashion', subcategory: 'Casual Wear' };
    case 'mens-shoes':
      if (/jordan|sneaker|puma|sports|nike/.test(lowerTitle)) {
        return { category: 'Footwear', subcategory: 'Sneakers' };
      }
      return { category: 'Footwear', subcategory: 'Casual Shoes' };
    case 'womens-shoes':
      if (/heel|pump|stiletto|calvin/.test(lowerTitle)) {
        return { category: 'Footwear', subcategory: 'Formal Shoes' };
      }
      return { category: 'Footwear', subcategory: 'Casual Shoes' };
    case 'furniture':
      return { category: 'Home & Living', subcategory: 'Furniture' };
    case 'home-decoration':
      return { category: 'Home & Living', subcategory: 'Home Decor' };
    case 'kitchen-accessories':
      if (/blender|mixer|coffee|toaster|kettle|microwave/.test(lowerTitle)) {
        return { category: 'Home Appliances', subcategory: 'Kitchen Appliances' };
      }
      return { category: 'Home & Living', subcategory: 'Kitchen Essentials' };
    case 'skin-care':
      return { category: 'Beauty & Personal Care', subcategory: 'Skincare' };
    case 'beauty':
      return { category: 'Beauty & Personal Care', subcategory: 'Makeup' };
    case 'fragrances':
      return { category: 'Beauty & Personal Care', subcategory: 'Fragrances' };
    case 'sports-accessories':
      if (/helmet|golf|tennis|badminton|cricket|basketball rim/.test(lowerTitle)) {
        return { category: 'Sports & Fitness', subcategory: 'Outdoor Equipment' };
      }
      return { category: 'Sports & Fitness', subcategory: 'Sports Accessories' };
    case 'mens-watches':
    case 'womens-watches':
      return { category: 'Accessories', subcategory: 'Watches' };
    case 'womens-bags':
      return { category: 'Accessories', subcategory: 'Bags' };
    case 'sunglasses':
      return { category: 'Accessories', subcategory: 'Sunglasses' };
    case 'womens-jewellery':
      return { category: 'Accessories', subcategory: 'Jewelry' };
    default:
      return null;
  }
}

function inferVariants(category, subcategory, apiCategory = '') {
  if (category === 'Fashion') {
    return {
      sizes: CLOTHING_SIZES,
      colors: ['Forest Emerald', 'Warm Ivory', 'Charcoal Slate'],
      storageOptions: null
    };
  }
  if (category === 'Footwear') {
    return {
      sizes: SHOE_SIZES,
      colors: ['Obsidian Black', 'Warm Sand', 'Deep Emerald'],
      storageOptions: null
    };
  }
  if (subcategory === 'Smartphones' || subcategory === 'Tablets') {
    return {
      sizes: null,
      colors: ['Graphite', 'Silver Mist', 'Emerald Slate'],
      storageOptions: [
        { label: '128GB', priceDelta: 0 },
        { label: '256GB', priceDelta: 80 },
        { label: '512GB', priceDelta: 180 }
      ]
    };
  }
  if (subcategory === 'Laptops') {
    return {
      sizes: null,
      colors: ['Space Grey', 'Matte Silver'],
      storageOptions: [
        { label: '16GB / 512GB', priceDelta: 0 },
        { label: '32GB / 1TB', priceDelta: 240 }
      ]
    };
  }
  if (apiCategory === 'sports-accessories' && /glove|helmet/.test(subcategory.toLowerCase())) {
    return { sizes: ['M', 'L', 'XL'], colors: null, storageOptions: null };
  }
  return { sizes: null, colors: null, storageOptions: null };
}

export function mapDummyJsonProduct(raw) {
  if (!raw || raw.id === undefined || raw.id === null) return null;

  const mappedDept = inferDepartmentAndSubcategory(raw.category, raw.title);
  if (!mappedDept) {
    // Skip non-retail categories such as groceries, motorcycle, vehicle
    return null;
  }

  const { category, subcategory } = mappedDept;
  const listPrice = Number(raw.price) || 0;
  const discountPct = Math.max(0, Math.round(Number(raw.discountPercentage) || 0));
  const sellingPrice = Number((listPrice * (1 - discountPct / 100)).toFixed(2));
  const stock = Number.isFinite(Number(raw.stock)) ? Number(raw.stock) : 12;
  const availability = getAvailabilityStatus(stock);

  const validImages = Array.isArray(raw.images)
    ? raw.images.filter((url) => typeof url === 'string' && url.trim().length > 0)
    : [];
  const thumbnail =
    typeof raw.thumbnail === 'string' && raw.thumbnail.trim().length > 0
      ? raw.thumbnail
      : validImages[0] || FALLBACK_PRODUCT_IMAGE;
  const images = validImages.length > 0 ? validImages : [thumbnail];

  const rating = Number(raw.rating) || 4.3;
  const reviews = Array.isArray(raw.reviews) ? raw.reviews : [];
  const reviewCount = reviews.length > 0 ? reviews.length * 14 + (raw.id % 29) : 18;
  const variants = inferVariants(category, subcategory, raw.category);

  return {
    id: String(raw.id),
    title: raw.title,
    name: raw.title,
    slug: slugify(`${raw.title}-${raw.id}`),
    description: raw.description || 'Crafted with modern Nexora Store quality standards.',
    category,
    subcategory,
    brand: raw.brand || 'Nexora Studio',
    // Normalized pricing fields (list price + discounted price)
    price: sellingPrice,
    originalPrice: listPrice,
    discountedPrice: sellingPrice,
    discountPercentage: discountPct,
    discount: discountPct,
    rating: Number(rating.toFixed(1)),
    reviewCount,
    stock,
    availability,
    thumbnail,
    images,
    sizes: variants.sizes,
    colors: variants.colors,
    storageOptions: variants.storageOptions,
    specifications: {
      Brand: raw.brand || 'Nexora Studio',
      Department: category,
      Subcategory: subcategory,
      SKU: raw.sku || `NXR-${raw.id}`,
      Warranty: raw.warrantyInformation || '1 year manufacturer warranty',
      Shipping: raw.shippingInformation || 'Ships within 2–4 business days',
      ReturnPolicy: raw.returnPolicy || '30 days hassle-free return policy'
    },
    specs: {
      Brand: raw.brand || 'Nexora Studio',
      Department: category,
      Subcategory: subcategory,
      SKU: raw.sku || `NXR-${raw.id}`,
      Warranty: raw.warrantyInformation || '1 year manufacturer warranty',
      Shipping: raw.shippingInformation || 'Ships within 2–4 business days',
      ReturnPolicy: raw.returnPolicy || '30 days hassle-free return policy'
    },
    reviews,
    tags: Array.isArray(raw.tags) ? raw.tags : [category.toLowerCase(), subcategory.toLowerCase()],
    isFeatured: rating >= 4.4 || discountPct >= 14,
    isBestSeller: rating >= 4.2 && stock > 5,
    isNewArrival: Number(raw.id) % 5 === 0,
    isTrending: discountPct >= 10 || rating >= 4.3,
    popularity: Math.round(rating * 20 + discountPct),
    createdAt: 20261200 + (Number(raw.id) % 28),
    source: 'api'
  };
}

export function normalizeCustomProduct(item) {
  const legacyDeptMap = {
    Shoes: { category: 'Footwear', subcategory: 'Sneakers' },
    'Beauty Products': { category: 'Beauty & Personal Care', subcategory: 'Fragrances' },
    "Men's Clothing": { category: 'Fashion', subcategory: "Men's Clothing" },
    "Women's Clothing": { category: 'Fashion', subcategory: "Women's Clothing" }
  };

  let resolvedCategory = item.category;
  let resolvedSubcategory = item.subcategory;

  if (legacyDeptMap[item.category]) {
    resolvedCategory = legacyDeptMap[item.category].category;
    resolvedSubcategory = resolvedSubcategory || legacyDeptMap[item.category].subcategory;
  }

  if (!resolvedSubcategory) {
    const t = String(item.title || item.name || '').toLowerCase();
    if (resolvedCategory === 'Electronics') {
      resolvedSubcategory = /iphone|samsung|galaxy|oppo|realme|vivo/.test(t)
        ? 'Smartphones'
        : /macbook|laptop|zenbook|huawei|yoga|lenovo|asus/.test(t)
        ? 'Laptops'
        : /ipad|tablet/.test(t)
        ? 'Tablets'
        : 'Mobile Accessories';
    } else if (resolvedCategory === 'Fashion') {
      resolvedSubcategory = /shirt|men/.test(t) ? "Men's Clothing" : 'Casual Wear';
    } else if (resolvedCategory === 'Footwear') {
      resolvedSubcategory = /heel|pump|calvin/.test(t) ? 'Formal Shoes' : 'Sneakers';
    } else if (resolvedCategory === 'Home & Living') {
      resolvedSubcategory = /bed|sofa|chair|table|cabinet/.test(t) ? 'Furniture' : 'Home Decor';
    } else if (resolvedCategory === 'Beauty & Personal Care') {
      resolvedSubcategory = /mascara|eyeshadow|lipstick|nail|powder/.test(t) ? 'Makeup' : 'Fragrances';
    } else if (resolvedCategory === 'Accessories') {
      resolvedSubcategory = /watch|rolex/.test(t) ? 'Watches' : /bag|tote/.test(t) ? 'Bags' : 'Sunglasses';
    } else {
      resolvedSubcategory = resolvedCategory;
    }
  }

  const listPrice = Number(item.originalPrice ?? item.price) || 0;
  const discountPct = Math.max(0, Math.round(Number(item.discountPercentage ?? item.discount) || 0));
  const sellingPrice =
    typeof item.discountedPrice === 'number'
      ? item.discountedPrice
      : typeof item.price === 'number' && item.originalPrice
      ? item.price
      : Number((listPrice * (1 - discountPct / 100)).toFixed(2));
  const stock = Number.isFinite(Number(item.stock)) ? Number(item.stock) : 15;
  const title = item.title || item.name;
  const images =
    Array.isArray(item.images) && item.images.length > 0
      ? item.images
      : [item.thumbnail || FALLBACK_PRODUCT_IMAGE];
  const specs = item.specifications || item.specs || {};

  const isSeedOrCustom = !item.storageOptions && (item.source === 'seed' || !item.id?.startsWith?.('nx-'));
  const inferred = isSeedOrCustom ? inferVariants(resolvedCategory, resolvedSubcategory) : null;
  const finalSizes = item.sizes ?? inferred?.sizes ?? null;
  const finalColors = inferred?.colors ?? item.colors ?? null;
  const finalStorage = item.storageOptions ?? inferred?.storageOptions ?? null;

  return {
    ...item,
    id: String(item.id),
    title,
    name: title,
    slug: item.slug || slugify(`${title}-${item.id}`),
    category: resolvedCategory,
    subcategory: resolvedSubcategory,
    brand: item.brand || 'Nexora Studio',
    price: sellingPrice,
    originalPrice: listPrice,
    discountedPrice: sellingPrice,
    discountPercentage: discountPct,
    discount: discountPct,
    rating: Number((item.rating || 4.6).toFixed(1)),
    reviewCount: item.reviewCount || (item.reviews?.length ? item.reviews.length * 18 : 28),
    stock,
    availability: getAvailabilityStatus(stock),
    thumbnail: item.thumbnail || images[0] || FALLBACK_PRODUCT_IMAGE,
    images,
    sizes: finalSizes,
    colors: finalColors,
    storageOptions: finalStorage,
    specifications: specs,
    specs,
    reviews: item.reviews || [],
    tags: item.tags || [resolvedCategory.toLowerCase(), resolvedSubcategory.toLowerCase()],
    isFeatured: Boolean(item.isFeatured ?? item.rating >= 4.2),
    isBestSeller: Boolean(item.isBestSeller),
    isNewArrival: Boolean(item.isNewArrival),
    isTrending: Boolean(item.isTrending ?? item.isFeatured),
    popularity: item.popularity || 90,
    createdAt: item.createdAt || 20261214,
    source: item.source || 'custom'
  };
}
