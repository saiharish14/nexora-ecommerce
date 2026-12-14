import { customProducts } from '../data/customProducts';
import { products as seedProducts } from '../data/products';
import { mapDummyJsonProduct, normalizeCustomProduct } from './productMapper';

const BASE_URL = 'https://dummyjson.com';
const REQUEST_TIMEOUT_MS = 9000;

let cachedCatalog = null;
let cachedApiCategories = null;
let inFlightCatalogPromise = null;

function createTimeoutSignal(externalSignal) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  const onExternalAbort = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) {
      controller.abort();
    } else {
      externalSignal.addEventListener('abort', onExternalAbort, { once: true });
    }
  }

  return {
    signal: controller.signal,
    cleanup: () => {
      clearTimeout(timer);
      if (externalSignal) {
        externalSignal.removeEventListener('abort', onExternalAbort);
      }
    }
  };
}

async function fetchJson(url, externalSignal) {
  const { signal, cleanup } = createTimeoutSignal(externalSignal);
  try {
    const response = await fetch(url, { signal });
    if (!response.ok) {
      throw new Error(`API responded with status ${response.status}`);
    }
    return await response.json();
  } finally {
    cleanup();
  }
}

export function getNormalizedCustomProducts() {
  return customProducts.map(normalizeCustomProduct);
}

export function getNormalizedSeedProducts() {
  const map = new Map();
  seedProducts.forEach((item) => {
    const normalized = normalizeCustomProduct({ ...item, source: 'seed' });
    map.set(normalized.id, normalized);
  });
  getNormalizedCustomProducts().forEach((item) => {
    map.set(item.id, item);
  });
  return Array.from(map.values());
}

export async function fetchCategoryList(signal) {
  if (cachedApiCategories) return cachedApiCategories;
  const data = await fetchJson(`${BASE_URL}/products/categories`, signal);
  cachedApiCategories = Array.isArray(data) ? data : [];
  return cachedApiCategories;
}

export async function fetchProductsPage({ limit = 30, skip = 0, signal } = {}) {
  const data = await fetchJson(`${BASE_URL}/products?limit=${limit}&skip=${skip}`, signal);
  const items = (data.products || []).map(mapDummyJsonProduct).filter(Boolean);
  return {
    products: items,
    total: Number(data.total) || items.length,
    skip: Number(data.skip) || skip,
    limit: Number(data.limit) || limit
  };
}

export async function fetchProductsByCategory(apiCategorySlug, { limit = 50, skip = 0, signal } = {}) {
  const data = await fetchJson(
    `${BASE_URL}/products/category/${encodeURIComponent(apiCategorySlug)}?limit=${limit}&skip=${skip}`,
    signal
  );
  const items = (data.products || []).map(mapDummyJsonProduct).filter(Boolean);
  return {
    products: items,
    total: Number(data.total) || items.length
  };
}

export async function searchProductsApi(query, { limit = 30, skip = 0, signal } = {}) {
  const q = String(query || '').trim();
  if (!q) return { products: [], total: 0 };
  const data = await fetchJson(
    `${BASE_URL}/products/search?q=${encodeURIComponent(q)}&limit=${limit}&skip=${skip}`,
    signal
  );
  const items = (data.products || []).map(mapDummyJsonProduct).filter(Boolean);
  return {
    products: items,
    total: Number(data.total) || items.length
  };
}

export async function fetchProductById(id, signal) {
  const targetId = String(id);

  // Check custom products first
  const customMatch = getNormalizedCustomProducts().find((p) => p.id === targetId);
  if (customMatch) return customMatch;

  // Check in-memory catalog cache
  if (cachedCatalog) {
    const cachedMatch = cachedCatalog.find((p) => p.id === targetId);
    if (cachedMatch) return cachedMatch;
  }

  // Try live DummyJSON endpoint for numeric IDs
  if (/^\d+$/.test(targetId)) {
    try {
      const raw = await fetchJson(`${BASE_URL}/products/${encodeURIComponent(targetId)}`, signal);
      const mapped = mapDummyJsonProduct(raw);
      if (mapped) return mapped;
    } catch {
      // Fallback to local seed below
    }
  }

  return getNormalizedSeedProducts().find((p) => p.id === targetId) || null;
}

export async function fetchAllCatalogProducts({ forceRefresh = false, signal } = {}) {
  if (cachedCatalog && !forceRefresh) {
    return { products: cachedCatalog, fromFallback: false, error: null };
  }

  if (inFlightCatalogPromise && !forceRefresh) {
    return inFlightCatalogPromise;
  }

  inFlightCatalogPromise = (async () => {
    try {
      const dedupedMap = new Map();
      const pageLimit = 100;
      let skip = 0;
      let total = Infinity;

      // Paginate through DummyJSON using limit & skip
      while (skip < total) {
        const data = await fetchJson(
          `${BASE_URL}/products?limit=${pageLimit}&skip=${skip}`,
          signal
        );
        const batch = Array.isArray(data.products) ? data.products : [];
        total = Number(data.total) || batch.length;

        batch.forEach((raw) => {
          const normalized = mapDummyJsonProduct(raw);
          if (normalized && !dedupedMap.has(normalized.id)) {
            dedupedMap.set(normalized.id, normalized);
          }
        });

        if (batch.length === 0 || skip + batch.length >= total) {
          break;
        }
        skip += pageLimit;
      }

      // Merge custom catalog for departments/subcategories not covered by DummyJSON
      getNormalizedCustomProducts().forEach((customItem) => {
        if (!dedupedMap.has(customItem.id)) {
          dedupedMap.set(customItem.id, customItem);
        }
      });

      const merged = Array.from(dedupedMap.values());
      cachedCatalog = merged;
      return { products: merged, fromFallback: false, error: null };
    } catch (err) {
      const fallback = getNormalizedSeedProducts();
      return {
        products: fallback,
        fromFallback: true,
        error: err?.message || 'Unable to reach live product catalog. Showing offline catalog.'
      };
    } finally {
      inFlightCatalogPromise = null;
    }
  })();

  return inFlightCatalogPromise;
}
