import { getDiscountPercent, getProductTitle, getSellingPrice } from './productHelpers';

const DEPARTMENT_SYNONYMS = [
  { dept: 'Electronics', terms: ['electronic', 'electronics', 'tech', 'gadget', 'gadgets', 'device'] },
  { dept: 'Electronics', sub: 'Smartphones', terms: ['phone', 'phones', 'smartphone', 'smartphones', 'iphone', 'mobile', 'galaxy'] },
  { dept: 'Electronics', sub: 'Laptops', terms: ['laptop', 'laptops', 'macbook', 'notebook', 'computer', 'pc', 'ultrabook'] },
  { dept: 'Electronics', sub: 'Tablets', terms: ['tablet', 'tablets', 'ipad'] },
  { dept: 'Electronics', sub: 'Headphones', terms: ['headphone', 'headphones', 'earbud', 'earbuds', 'airpods', 'audio', 'speaker', 'anc'] },
  { dept: 'Electronics', sub: 'Smartwatches', terms: ['smartwatch', 'smartwatches', 'fitness tracker', 'amoled watch'] },
  { dept: 'Electronics', sub: 'Cameras', terms: ['camera', 'cameras', 'mirrorless', 'photography', 'lens'] },
  { dept: 'Fashion', terms: ['fashion', 'clothes', 'clothing', 'apparel', 'outfit', 'wear', 'shirt', 'dress', 'top', 'tops', 'gown'] },
  { dept: 'Footwear', terms: ['shoe', 'shoes', 'footwear', 'sneaker', 'sneakers', 'jordan', 'heel', 'heels', 'runner', 'boots'] },
  { dept: 'Home & Living', terms: ['home', 'living', 'furniture', 'decor', 'decoration', 'bed', 'sofa', 'chair', 'table', 'kitchenware'] },
  { dept: 'Beauty & Personal Care', terms: ['beauty', 'skincare', 'skin care', 'makeup', 'cosmetic', 'fragrance', 'perfume', 'scent', 'serum', 'mascara'] },
  { dept: 'Sports & Fitness', terms: ['sport', 'sports', 'fitness', 'gym', 'workout', 'yoga', 'dumbbell', 'dumbbells', 'mat', 'basketball', 'cricket', 'golf'] },
  { dept: 'Accessories', terms: ['accessory', 'accessories', 'watch', 'watches', 'rolex', 'bag', 'bags', 'handbag', 'sunglasses', 'eyewear', 'jewelry', 'jewellery'] },
  { dept: 'Home Appliances', terms: ['appliance', 'appliances', 'espresso', 'coffee', 'air fryer', 'airfryer', 'vacuum', 'cleaner', 'purifier', 'cooler', 'kettle', 'steamer', 'blender'] }
];

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'for', 'with', 'and', 'or', 'to', 'of', 'in', 'on', 'at', 'me', 'my',
  'i', 'want', 'need', 'looking', 'find', 'show', 'suggest', 'recommend', 'something',
  'buy', 'get', 'best', 'good', 'top', 'under', 'below', 'less', 'than', 'over', 'above',
  'around', 'budget', 'price', 'dollars', 'usd', 'please', 'can', 'you', 'give', 'some'
]);

export function scoreSearchRelevance(product, rawQuery = '') {
  const q = String(rawQuery || '').trim().toLowerCase();
  if (!q) return 0;

  const title = getProductTitle(product).toLowerCase();
  const brand = String(product.brand || '').toLowerCase();
  const category = String(product.category || '').toLowerCase();
  const subcategory = String(product.subcategory || '').toLowerCase();
  const description = String(product.description || '').toLowerCase();
  const tags = Array.isArray(product.tags) ? product.tags.join(' ').toLowerCase() : '';

  let score = 0;

  if (title === q) score += 120;
  else if (title.startsWith(q)) score += 75;
  else if (title.includes(q)) score += 50;

  if (brand === q) score += 55;
  else if (brand.includes(q)) score += 32;

  if (subcategory === q) score += 45;
  else if (subcategory.includes(q)) score += 26;

  if (category === q) score += 40;
  else if (category.includes(q)) score += 22;

  if (tags.includes(q)) score += 16;
  if (description.includes(q)) score += 10;

  const tokens = q.split(/\s+/).filter((t) => t.length >= 2);
  if (tokens.length > 1) {
    let matchedTokens = 0;
    for (const token of tokens) {
      let tokenHit = false;
      if (title.includes(token)) {
        score += 22;
        tokenHit = true;
      }
      if (brand.includes(token)) {
        score += 14;
        tokenHit = true;
      }
      if (subcategory.includes(token) || category.includes(token)) {
        score += 12;
        tokenHit = true;
      }
      if (tags.includes(token) || description.includes(token)) {
        score += 6;
        tokenHit = true;
      }
      if (tokenHit) matchedTokens += 1;
    }
    if (matchedTokens === tokens.length) {
      score += 25;
    }
  }

  if (score > 0) {
    score += Math.min(8, Number(product.rating) || 0);
    if ((Number(product.stock) || 0) > 0) score += 4;
  }

  return score;
}

export function getSmartRecommendations({
  products = [],
  recentlyViewed = [],
  wishlistItems = [],
  searchHistory = [],
  limit = 8
}) {
  const seenIds = new Set([
    ...recentlyViewed.map((p) => String(p.id)),
    ...wishlistItems.map((p) => String(p.id))
  ]);

  const deptWeights = {};
  const subWeights = {};
  const brandWeights = {};

  recentlyViewed.forEach((item, idx) => {
    const recencyBoost = Math.max(1, 5 - idx);
    if (item.category) deptWeights[item.category] = (deptWeights[item.category] || 0) + 3 * recencyBoost;
    if (item.subcategory) subWeights[item.subcategory] = (subWeights[item.subcategory] || 0) + 4 * recencyBoost;
    if (item.brand) brandWeights[item.brand] = (brandWeights[item.brand] || 0) + 2 * recencyBoost;
  });

  wishlistItems.forEach((item) => {
    if (item.category) deptWeights[item.category] = (deptWeights[item.category] || 0) + 8;
    if (item.subcategory) subWeights[item.subcategory] = (subWeights[item.subcategory] || 0) + 10;
    if (item.brand) brandWeights[item.brand] = (brandWeights[item.brand] || 0) + 6;
  });

  const hasPersonalSignals =
    recentlyViewed.length > 0 || wishlistItems.length > 0 || searchHistory.length > 0;

  const scored = products
    .filter((p) => (Number(p.stock) || 0) > 0 && !seenIds.has(String(p.id)))
    .map((p) => {
      let score = 0;
      score += deptWeights[p.category] || 0;
      score += subWeights[p.subcategory] || 0;
      score += brandWeights[p.brand] || 0;

      for (const term of searchHistory.slice(0, 4)) {
        score += Math.min(24, scoreSearchRelevance(p, term) * 0.3);
      }

      if (!hasPersonalSignals) {
        score += (p.isFeatured ? 25 : 0) + (p.isBestSeller ? 18 : 0) + (Number(p.rating) || 0) * 5;
      } else {
        score += (Number(p.rating) || 0) * 2 + getDiscountPercent(p) * 0.4;
      }

      return { product: p, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((entry) => entry.product);

  const signalParts = [];
  if (recentlyViewed.length > 0) signalParts.push('recently viewed items');
  if (wishlistItems.length > 0) signalParts.push('your wishlist');
  if (searchHistory.length > 0) signalParts.push('recent searches');

  return {
    items: scored,
    hasPersonalSignals,
    basisLabel: hasPersonalSignals
      ? `Personalized from ${signalParts.join(', ')} stored locally in your browser.`
      : 'Curated top-rated picks across Nexora Collective. Browse, search, or wishlist items to personalize.'
  };
}

export function getBudgetRecommendations(products = [], maxBudget = 100, limit = 4) {
  return products
    .filter((p) => (Number(p.stock) || 0) > 0 && getSellingPrice(p) <= maxBudget)
    .sort((a, b) => {
      const scoreA = (Number(a.rating) || 0) * 15 + getDiscountPercent(a) * 1.5 + (a.isBestSeller ? 10 : 0);
      const scoreB = (Number(b.rating) || 0) * 15 + getDiscountPercent(b) * 1.5 + (b.isBestSeller ? 10 : 0);
      return scoreB - scoreA;
    })
    .slice(0, limit);
}

export function getSimilarAndAlternativeProducts(product, products = [], limit = 4) {
  if (!product) return [];
  const targetPrice = getSellingPrice(product);
  const minAltPrice = targetPrice * 0.55;
  const maxAltPrice = targetPrice * 1.45;

  return products
    .filter((p) => String(p.id) !== String(product.id) && (Number(p.stock) || 0) > 0)
    .map((p) => {
      let score = 0;
      const pPrice = getSellingPrice(p);
      if (p.subcategory && p.subcategory === product.subcategory) score += 45;
      else if (p.category === product.category) score += 25;
      if (p.brand !== product.brand) score += 12; // Prefer alternative brands
      if (pPrice >= minAltPrice && pPrice <= maxAltPrice) score += 16;
      if (pPrice < targetPrice) score += 6; // Budget-friendly alternative boost
      score += (Number(p.rating) || 0) * 3;
      return { product: p, score };
    })
    .filter((entry) => entry.score >= 25)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((entry) => entry.product);
}

/**
 * Rule-based demo shopping assistant parser (no external AI API).
 * Extracts budget, department/subcategory, brand, sorting intent, and keyword terms.
 */
export function parseShoppingQuery(rawText, products = [], categories = [], prevContext = null) {
  const text = String(rawText || '').trim();
  const lower = text.toLowerCase();

  if (!text) {
    return {
      replyText: 'Ask me about any product, department, brand, or budget (for example: "Wireless headphones under $350" or "Best kitchen appliances").',
      matchedProducts: [],
      contextUsed: prevContext || {},
      quickFollowUps: ['Laptops under $1500', 'Top rated skincare', 'Gift ideas under $100']
    };
  }

  // Handle clear conversational greetings / help
  if (/^(hi|hello|hey|help|what can you do)\b/i.test(lower)) {
    return {
      replyText:
        'Hello! I am the Nexora Collective Rule-Based Demo Assistant. Tell me what you are shopping for along with a budget, brand, or category — for example, "Apple laptops under $2000", "Coffee maker", or "Sneakers under $120".',
      matchedProducts: products.filter((p) => p.isFeatured && p.stock > 0).slice(0, 3),
      contextUsed: {},
      quickFollowUps: ['Show deals under $100', 'Kitchen appliances', 'Best rated electronics']
    };
  }

  const keywords = lower
    .replace(/\$?\d+(?:\.\d+)?/g, ' ')
    .replace(/[^a-z\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 2 && !STOP_WORDS.has(w));

  const isFollowUpRefine =
    Boolean(prevContext) &&
    (/\b(cheaper|less expensive|lower price|in stock|different|other|more)\b/.test(lower) ||
      keywords.length === 0);

  let maxPrice = null;
  let minPrice = null;

  const betweenMatch = lower.match(/between\s*\$?(\d+(?:\.\d+)?)\s*(?:and|to|-)\s*\$?(\d+(?:\.\d+)?)/);
  if (betweenMatch) {
    minPrice = Number(betweenMatch[1]);
    maxPrice = Number(betweenMatch[2]);
  } else {
    const underMatch = lower.match(/(?:under|below|less than|max|up to|<=|<)\s*\$?(\d+(?:\.\d+)?)/);
    if (underMatch) maxPrice = Number(underMatch[1]);

    const overMatch = lower.match(/(?:over|above|more than|min|at least|>=|>)\s*\$?(\d+(?:\.\d+)?)/);
    if (overMatch) minPrice = Number(overMatch[1]);
  }

  if (maxPrice === null && /\b(cheap|affordable|budget|inexpensive)\b/.test(lower)) {
    maxPrice = prevContext?.maxPrice ? Math.max(25, Math.round(prevContext.maxPrice * 0.7)) : 85;
  }
  if (/\bcheaper\b/.test(lower) && prevContext?.lastLowestPrice) {
    maxPrice = Math.max(20, Math.floor(prevContext.lastLowestPrice));
  }

  // Match Department / Subcategory
  let matchedDept = null;
  let matchedSub = null;

  for (const cat of categories) {
    if (lower.includes(cat.name.toLowerCase())) {
      matchedDept = cat.name;
    }
    for (const sub of cat.subcategories || []) {
      if (lower.includes(sub.toLowerCase())) {
        matchedDept = cat.name;
        matchedSub = sub;
      }
    }
  }

  if (!matchedDept) {
    for (const rule of DEPARTMENT_SYNONYMS) {
      if (rule.terms.some((t) => lower.includes(t))) {
        matchedDept = rule.dept;
        if (rule.sub) matchedSub = rule.sub;
        break;
      }
    }
  }

  // Match Brand
  const uniqueBrands = Array.from(new Set(products.map((p) => p.brand).filter(Boolean)));
  const matchedBrand =
    uniqueBrands.find((b) => lower.includes(b.toLowerCase())) || null;

  // Inherit previous context when refining
  const effectiveDept = matchedDept || (isFollowUpRefine ? prevContext?.department : null);
  const effectiveSub = matchedSub || (isFollowUpRefine && !matchedDept ? prevContext?.subcategory : null);
  const effectiveBrand = matchedBrand || (isFollowUpRefine && !matchedDept ? prevContext?.brand : null);
  const effectiveMaxPrice = maxPrice !== null ? maxPrice : isFollowUpRefine ? prevContext?.maxPrice : null;
  const effectiveMinPrice = minPrice !== null ? minPrice : isFollowUpRefine ? prevContext?.minPrice : null;

  const sortIntent = /\b(cheapest|lowest|cheap|budget|cheaper)\b/.test(lower)
    ? 'price-asc'
    : /\b(deal|deals|discount|sale|off)\b/.test(lower)
    ? 'discount'
    : /\b(new|latest|newest)\b/.test(lower)
    ? 'newest'
    : 'relevance';

  const keywordQuery = keywords.join(' ');

  let candidates = products.filter((p) => {
    const price = getSellingPrice(p);
    if ((Number(p.stock) || 0) <= 0 && !/\bout of stock\b/.test(lower)) return false;
    if (effectiveDept && p.category !== effectiveDept) return false;
    if (effectiveSub && p.subcategory !== effectiveSub) return false;
    if (effectiveBrand && p.brand.toLowerCase() !== effectiveBrand.toLowerCase()) return false;
    if (effectiveMaxPrice !== null && price > effectiveMaxPrice) return false;
    if (effectiveMinPrice !== null && price < effectiveMinPrice) return false;
    return true;
  });

  if (keywordQuery && !effectiveDept && !effectiveBrand) {
    const scoredByText = candidates
      .map((p) => ({ p, score: scoreSearchRelevance(p, keywordQuery) }))
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score);
    candidates = scoredByText.map((entry) => entry.p);
  } else if (keywordQuery) {
    const narrowed = candidates
      .map((p) => ({ p, score: scoreSearchRelevance(p, keywordQuery) }))
      .filter((entry) => entry.score > 0);
    if (narrowed.length > 0) {
      candidates = narrowed.sort((a, b) => b.score - a.score).map((entry) => entry.p);
    }
  }

  if (sortIntent === 'price-asc') {
    candidates = [...candidates].sort((a, b) => getSellingPrice(a) - getSellingPrice(b));
  } else if (sortIntent === 'discount') {
    candidates = [...candidates].sort((a, b) => getDiscountPercent(b) - getDiscountPercent(a));
  } else if (sortIntent === 'newest') {
    candidates = [...candidates].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  } else if (!keywordQuery) {
    candidates = [...candidates].sort((a, b) => (b.rating || 0) - (a.rating || 0));
  }

  const matchedProducts = candidates.slice(0, 4);

  const summaryCriteria = [
    effectiveBrand,
    effectiveSub || effectiveDept,
    effectiveMinPrice !== null ? `over $${effectiveMinPrice}` : null,
    effectiveMaxPrice !== null ? `under $${effectiveMaxPrice}` : null
  ]
    .filter(Boolean)
    .join(' · ');

  if (matchedProducts.length === 0) {
    const fallbackItems = products
      .filter((p) => (Number(p.stock) || 0) > 0 && (effectiveDept ? p.category === effectiveDept : true))
      .sort((a, b) => getSellingPrice(a) - getSellingPrice(b))
      .slice(0, 3);

    return {
      replyText: summaryCriteria
        ? `I couldn't find an exact in-stock match for "${summaryCriteria}". Here are the closest in-stock options you might consider:`
        : `I couldn't find an exact catalog match for "${text}". Try searching by department, brand, or budget — here are a few popular in-stock items:`,
      matchedProducts: fallbackItems,
      contextUsed: {
        department: effectiveDept,
        subcategory: effectiveSub,
        brand: effectiveBrand,
        maxPrice: effectiveMaxPrice,
        minPrice: effectiveMinPrice
      },
      quickFollowUps: ['Show deals under $100', 'Browse Electronics', 'Best Kitchen Appliances']
    };
  }

  const lowestFound = Math.min(...matchedProducts.map((p) => getSellingPrice(p)));

  return {
    replyText: summaryCriteria
      ? `Here ${matchedProducts.length === 1 ? 'is the top match' : `are ${matchedProducts.length} top matches`} for ${summaryCriteria}:`
      : `Here ${matchedProducts.length === 1 ? 'is the top match' : `are ${matchedProducts.length} matching products`} from our catalog:`,
    matchedProducts,
    contextUsed: {
      department: effectiveDept,
      subcategory: effectiveSub,
      brand: effectiveBrand,
      maxPrice: effectiveMaxPrice,
      minPrice: effectiveMinPrice,
      lastLowestPrice: lowestFound
    },
    quickFollowUps: [
      effectiveMaxPrice ? `Cheaper than $${Math.round(lowestFound)}` : 'Under $150',
      'Best deals with discount',
      effectiveDept ? `More in ${effectiveDept}` : 'Top rated picks'
    ]
  };
}
