import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  fetchAllCatalogProducts,
  getNormalizedSeedProducts
} from '../services/productApi';
import { normalizeCustomProduct } from '../services/productMapper';
import { categories as defaultCategories } from '../data/categories';
import { DEFAULT_COUPONS, getStoredJSON, setStoredJSON } from '../utils/helpers';
import { getAvailabilityStatus, slugify } from '../utils/productHelpers';
import { useToast } from './ToastContext';

const CatalogContext = createContext(null);

const SEARCH_HISTORY_KEY = 'nexora_search_history_v1';
const THEME_PREF_KEY = 'nexora_theme_pref_v1';
const ADMIN_ADDED_PRODUCTS_KEY = 'nexora_admin_products_added_v1';
const ADMIN_OVERRIDE_PRODUCTS_KEY = 'nexora_admin_products_overrides_v1';
const ADMIN_DELETED_PRODUCTS_KEY = 'nexora_admin_products_deleted_v1';
const ADMIN_CATEGORIES_KEY = 'nexora_admin_categories_v1';
const ADMIN_COUPONS_KEY = 'nexora_admin_coupons_v1';

export function CatalogProvider({ children }) {
  const { showToast } = useToast();

  const [baseProducts, setBaseProducts] = useState(() => getNormalizedSeedProducts());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [fromFallback, setFromFallback] = useState(false);

  const [addedProducts, setAddedProducts] = useState(() =>
    getStoredJSON(ADMIN_ADDED_PRODUCTS_KEY, [])
  );
  const [productOverrides, setProductOverrides] = useState(() =>
    getStoredJSON(ADMIN_OVERRIDE_PRODUCTS_KEY, {})
  );
  const [deletedProductIds, setDeletedProductIds] = useState(() =>
    getStoredJSON(ADMIN_DELETED_PRODUCTS_KEY, [])
  );

  const [categories, setCategories] = useState(() => {
    const stored = getStoredJSON(ADMIN_CATEGORIES_KEY, null);
    return Array.isArray(stored) && stored.length > 0 ? stored : defaultCategories;
  });

  const [coupons, setCoupons] = useState(() => {
    const stored = getStoredJSON(ADMIN_COUPONS_KEY, null);
    return Array.isArray(stored) && stored.length > 0 ? stored : DEFAULT_COUPONS;
  });

  const [searchHistory, setSearchHistory] = useState(() =>
    getStoredJSON(SEARCH_HISTORY_KEY, [])
  );
  const [themeDensity, setThemeDensity] = useState(() =>
    getStoredJSON(THEME_PREF_KEY, 'light')
  );

  const loadCatalog = useCallback(async (forceRefresh = false) => {
    setLoading(true);
    setError(null);
    const result = await fetchAllCatalogProducts({ forceRefresh });
    setBaseProducts(result.products);
    setFromFallback(result.fromFallback);
    setError(result.error);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadCatalog(false);
  }, [loadCatalog]);

  useEffect(() => {
    setStoredJSON(SEARCH_HISTORY_KEY, searchHistory);
  }, [searchHistory]);

  useEffect(() => {
    setStoredJSON(THEME_PREF_KEY, themeDensity);
  }, [themeDensity]);

  useEffect(() => {
    setStoredJSON(ADMIN_ADDED_PRODUCTS_KEY, addedProducts);
  }, [addedProducts]);

  useEffect(() => {
    setStoredJSON(ADMIN_OVERRIDE_PRODUCTS_KEY, productOverrides);
  }, [productOverrides]);

  useEffect(() => {
    setStoredJSON(ADMIN_DELETED_PRODUCTS_KEY, deletedProductIds);
  }, [deletedProductIds]);

  useEffect(() => {
    setStoredJSON(ADMIN_CATEGORIES_KEY, categories);
  }, [categories]);

  useEffect(() => {
    setStoredJSON(ADMIN_COUPONS_KEY, coupons);
  }, [coupons]);

  // Unified, synchronized product catalog (API + custom + admin CRUD & stock overrides)
  const products = useMemo(() => {
    const deletedSet = new Set(deletedProductIds.map((id) => String(id)));
    const combined = [...addedProducts.map(normalizeCustomProduct), ...baseProducts];

    const seen = new Set();
    const result = [];

    for (const item of combined) {
      const id = String(item.id);
      if (deletedSet.has(id) || seen.has(id)) continue;
      seen.add(id);

      const override = productOverrides[id];
      if (!override) {
        result.push(item);
      } else {
        const merged = normalizeCustomProduct({ ...item, ...override, id });
        result.push(merged);
      }
    }

    return result;
  }, [baseProducts, addedProducts, productOverrides, deletedProductIds]);

  // Admin Product CRUD
  const createAdminProduct = useCallback(
    (input) => {
      const id = `nx-adm-${Date.now()}`;
      const listPrice = Number(input.originalPrice ?? input.price) || 0;
      const discountPct = Math.max(0, Math.min(90, Math.round(Number(input.discountPercentage) || 0)));
      const stock = Math.max(0, Math.round(Number(input.stock) || 0));
      const cleanImages = (input.images || [])
        .map((s) => String(s).trim())
        .filter(Boolean);
      const thumbnail = String(input.thumbnail || cleanImages[0] || '/images/fallback-product.svg').trim();
      const images = cleanImages.length > 0 ? cleanImages : [thumbnail];

      const newProduct = normalizeCustomProduct({
        id,
        title: input.title.trim(),
        description: input.description.trim(),
        category: input.category,
        subcategory: input.subcategory || input.category,
        brand: input.brand.trim() || 'Nexora Studio',
        price: listPrice,
        originalPrice: listPrice,
        discountPercentage: discountPct,
        stock,
        thumbnail,
        images,
        isFeatured: Boolean(input.isFeatured),
        isBestSeller: Boolean(input.isBestSeller),
        isNewArrival: Boolean(input.isNewArrival ?? true),
        isTrending: Boolean(input.isFeatured),
        popularity: 95,
        createdAt: Number(new Date().toISOString().slice(0, 10).replace(/-/g, '')),
        specifications: {
          Brand: input.brand.trim() || 'Nexora Studio',
          Department: input.category,
          Subcategory: input.subcategory || input.category,
          SKU: `NXR-ADM-${String(Date.now()).slice(-5)}`,
          Warranty: input.warranty || '1 year Nexora warranty',
          Shipping: 'Ships within 1–2 business days',
          ReturnPolicy: '30 days hassle-free return policy'
        },
        source: 'admin'
      });

      setAddedProducts((prev) => [newProduct, ...prev]);
      showToast(`Product "${newProduct.title}" created.`, 'success');
      return newProduct;
    },
    [showToast]
  );

  const updateAdminProduct = useCallback(
    (productId, updates) => {
      const id = String(productId);
      const current = products.find((p) => String(p.id) === id);
      if (!current) return;

      const listPrice =
        updates.originalPrice !== undefined
          ? Number(updates.originalPrice)
          : updates.price !== undefined
          ? Number(updates.price)
          : current.originalPrice;
      const discountPct =
        updates.discountPercentage !== undefined
          ? Math.max(0, Math.min(90, Math.round(Number(updates.discountPercentage) || 0)))
          : current.discountPercentage;
      const discountedPrice = Number((listPrice * (1 - discountPct / 100)).toFixed(2));
      const stock =
        updates.stock !== undefined
          ? Math.max(0, Math.round(Number(updates.stock) || 0))
          : current.stock;
      const thumbnail =
        updates.thumbnail !== undefined
          ? updates.thumbnail.trim() || '/images/fallback-product.svg'
          : current.thumbnail;
      const images =
        Array.isArray(updates.images) && updates.images.length > 0
          ? updates.images
          : [thumbnail, ...(current.images || []).slice(1)];

      const nextCategory = updates.category ?? current.category;
      const nextSubcategory = updates.subcategory ?? current.subcategory;
      const nextBrand = updates.brand ?? current.brand;
      const nextTitle = updates.title ?? current.title;

      const patch = {
        ...updates,
        title: nextTitle,
        name: nextTitle,
        category: nextCategory,
        subcategory: nextSubcategory,
        brand: nextBrand,
        originalPrice: listPrice,
        price: discountedPrice,
        discountedPrice,
        discountPercentage: discountPct,
        discount: discountPct,
        stock,
        availability: getAvailabilityStatus(stock),
        thumbnail,
        images,
        specifications: {
          ...(current.specifications || current.specs || {}),
          Brand: nextBrand,
          Department: nextCategory,
          Subcategory: nextSubcategory
        }
      };

      const isAdminAdded = addedProducts.some((p) => String(p.id) === id);
      if (isAdminAdded) {
        setAddedProducts((prev) =>
          prev.map((p) => (String(p.id) === id ? normalizeCustomProduct({ ...p, ...patch }) : p))
        );
      } else {
        setProductOverrides((prev) => ({
          ...prev,
          [id]: { ...(prev[id] || {}), ...patch }
        }));
      }

      showToast(`Updated "${nextTitle}".`, 'success');
    },
    [products, addedProducts, showToast]
  );

  const deleteAdminProduct = useCallback(
    (productId) => {
      const id = String(productId);
      const isAdminAdded = addedProducts.some((p) => String(p.id) === id);
      if (isAdminAdded) {
        setAddedProducts((prev) => prev.filter((p) => String(p.id) !== id));
      } else {
        setDeletedProductIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
      }
      showToast('Product removed from catalog.', 'info');
    },
    [addedProducts, showToast]
  );

  const updateProductStock = useCallback(
    (productId, newStock) => {
      const safeStock = Math.max(0, Math.round(Number(newStock) || 0));
      updateAdminProduct(productId, { stock: safeStock });
    },
    [updateAdminProduct]
  );

  const decrementStockForOrder = useCallback(
    (orderItems) => {
      if (!Array.isArray(orderItems) || orderItems.length === 0) return;

      const qtyById = {};
      orderItems.forEach((item) => {
        const key = String(item.id);
        qtyById[key] = (qtyById[key] || 0) + (Number(item.quantity) || 1);
      });

      setAddedProducts((prev) =>
        prev.map((p) => {
          const dec = qtyById[String(p.id)];
          if (!dec) return p;
          const nextStock = Math.max(0, (Number(p.stock) || 0) - dec);
          return normalizeCustomProduct({
            ...p,
            stock: nextStock,
            availability: getAvailabilityStatus(nextStock)
          });
        })
      );

      setProductOverrides((prev) => {
        const next = { ...prev };
        Object.entries(qtyById).forEach(([id, dec]) => {
          if (addedProducts.some((p) => String(p.id) === id)) return;
          const current = products.find((p) => String(p.id) === id);
          if (!current) return;
          const nextStock = Math.max(0, (Number(current.stock) || 0) - dec);
          next[id] = {
            ...(next[id] || {}),
            stock: nextStock,
            availability: getAvailabilityStatus(nextStock)
          };
        });
        return next;
      });
    },
    [addedProducts, products]
  );

  // Admin Category CRUD (with dependency protection)
  const createAdminCategory = useCallback(
    ({ name, tagline, image, subcategories = [] }) => {
      const cleanName = name.trim();
      const exists = categories.some((c) => c.name.toLowerCase() === cleanName.toLowerCase());
      if (exists) {
        return { ok: false, error: 'A department with this name already exists.' };
      }

      const newCat = {
        id: slugify(cleanName) || `dept-${Date.now()}`,
        name: cleanName,
        slug: slugify(cleanName) || `dept-${Date.now()}`,
        tagline: tagline.trim() || 'Curated Nexora collection',
        image: image.trim() || '/images/fallback-product.svg',
        subcategories: subcategories.length > 0 ? subcategories : [cleanName],
        apiCategories: []
      };

      setCategories((prev) => [...prev, newCat]);
      showToast(`Category "${cleanName}" created.`, 'success');
      return { ok: true, category: newCat };
    },
    [categories, showToast]
  );

  const updateAdminCategory = useCallback(
    (categoryId, { name, tagline, image, subcategories }) => {
      const target = categories.find((c) => c.id === categoryId);
      if (!target) return { ok: false, error: 'Category not found.' };

      const cleanName = name.trim();
      const duplicate = categories.some(
        (c) => c.id !== categoryId && c.name.toLowerCase() === cleanName.toLowerCase()
      );
      if (duplicate) {
        return { ok: false, error: 'Another department already uses this name.' };
      }

      const oldName = target.name;
      const nextSubcategories = Array.isArray(subcategories)
        ? subcategories.map((s) => s.trim()).filter(Boolean)
        : target.subcategories;

      // Check if any removed subcategory still has products attached
      const removedSubs = target.subcategories.filter((s) => !nextSubcategories.includes(s));
      for (const remSub of removedSubs) {
        const subCount = products.filter(
          (p) => p.category === oldName && p.subcategory === remSub
        ).length;
        if (subCount > 0) {
          return {
            ok: false,
            error: `Cannot remove subcategory "${remSub}": ${subCount} product(s) still depend on it.`
          };
        }
      }

      setCategories((prev) =>
        prev.map((c) =>
          c.id === categoryId
            ? {
                ...c,
                name: cleanName,
                slug: slugify(cleanName) || c.slug,
                tagline: tagline.trim() || c.tagline,
                image: image.trim() || c.image,
                subcategories: nextSubcategories.length > 0 ? nextSubcategories : [cleanName]
              }
            : c
        )
      );

      // Keep product department names synchronized if renamed
      if (oldName !== cleanName) {
        setAddedProducts((prev) =>
          prev.map((p) => (p.category === oldName ? { ...p, category: cleanName } : p))
        );
        setProductOverrides((prev) => {
          const next = { ...prev };
          products.forEach((p) => {
            if (p.category === oldName && !addedProducts.some((ap) => String(ap.id) === String(p.id))) {
              next[String(p.id)] = { ...(next[String(p.id)] || {}), category: cleanName };
            }
          });
          return next;
        });
      }

      showToast(`Updated department "${cleanName}".`, 'success');
      return { ok: true };
    },
    [categories, products, addedProducts, showToast]
  );

  const deleteAdminCategory = useCallback(
    (categoryId) => {
      const target = categories.find((c) => c.id === categoryId);
      if (!target) return { ok: false, error: 'Category not found.' };

      const dependentCount = products.filter((p) => p.category === target.name).length;
      if (dependentCount > 0) {
        const msg = `Cannot delete "${target.name}": ${dependentCount} product(s) still depend on this category.`;
        showToast(msg, 'error');
        return { ok: false, error: msg, dependentCount };
      }

      setCategories((prev) => prev.filter((c) => c.id !== categoryId));
      showToast(`Deleted department "${target.name}".`, 'info');
      return { ok: true };
    },
    [categories, products, showToast]
  );

  // Admin Coupon CRUD
  const createCoupon = useCallback(
    (input) => {
      const code = String(input.code || '').trim().toUpperCase();
      if (!code) return { ok: false, error: 'Coupon code is required.' };
      if (coupons.some((c) => c.code.toUpperCase() === code)) {
        return { ok: false, error: `Coupon "${code}" already exists.` };
      }

      const discountValue = Number(input.discountValue) || 0;
      const newCoupon = {
        code,
        discountType: input.discountType === 'fixed' ? 'fixed' : 'percent',
        discountValue,
        discountPercent: input.discountType === 'percent' ? discountValue : 0,
        label:
          input.label?.trim() ||
          (input.discountType === 'fixed'
            ? `$${discountValue} off order`
            : `${discountValue}% off order`),
        minOrder: Math.max(0, Number(input.minOrder) || 0),
        expiryDate: input.expiryDate || '2027-12-31',
        usageLimit: Math.max(0, Math.round(Number(input.usageLimit) || 0)),
        usedCount: 0,
        isActive: input.isActive !== false
      };

      setCoupons((prev) => [newCoupon, ...prev]);
      showToast(`Coupon ${code} created.`, 'success');
      return { ok: true, coupon: newCoupon };
    },
    [coupons, showToast]
  );

  const updateCoupon = useCallback(
    (originalCode, updates) => {
      const normalizedOrig = String(originalCode).toUpperCase();
      const nextCode = String(updates.code || originalCode).trim().toUpperCase();

      if (
        nextCode !== normalizedOrig &&
        coupons.some((c) => c.code.toUpperCase() === nextCode)
      ) {
        return { ok: false, error: `Coupon "${nextCode}" already exists.` };
      }

      setCoupons((prev) =>
        prev.map((c) => {
          if (c.code.toUpperCase() !== normalizedOrig) return c;
          const discountType = updates.discountType || c.discountType || 'percent';
          const discountValue =
            updates.discountValue !== undefined
              ? Number(updates.discountValue)
              : Number(c.discountValue ?? c.discountPercent);
          return {
            ...c,
            ...updates,
            code: nextCode,
            discountType,
            discountValue,
            discountPercent: discountType === 'percent' ? discountValue : 0
          };
        })
      );

      showToast(`Coupon ${nextCode} updated.`, 'success');
      return { ok: true };
    },
    [coupons, showToast]
  );

  const toggleCouponActive = useCallback(
    (code) => {
      const upper = String(code).toUpperCase();
      setCoupons((prev) =>
        prev.map((c) => (c.code.toUpperCase() === upper ? { ...c, isActive: !c.isActive } : c))
      );
      showToast(`Updated status for coupon ${upper}.`, 'info');
    },
    [showToast]
  );

  const deleteCoupon = useCallback(
    (code) => {
      const upper = String(code).toUpperCase();
      setCoupons((prev) => prev.filter((c) => c.code.toUpperCase() !== upper));
      showToast(`Deleted coupon ${upper}.`, 'info');
    },
    [showToast]
  );

  const recordCouponUsage = useCallback((code) => {
    if (!code) return;
    const upper = String(code).toUpperCase();
    setCoupons((prev) =>
      prev.map((c) =>
        c.code.toUpperCase() === upper ? { ...c, usedCount: (Number(c.usedCount) || 0) + 1 } : c
      )
    );
  }, []);

  const addSearchHistory = useCallback((term) => {
    const clean = String(term || '').trim();
    if (!clean) return;
    setSearchHistory((prev) => {
      const next = [clean, ...prev.filter((t) => t.toLowerCase() !== clean.toLowerCase())];
      return next.slice(0, 8);
    });
  }, []);

  const removeSearchHistoryItem = useCallback((term) => {
    setSearchHistory((prev) => prev.filter((t) => t !== term));
  }, []);

  const clearSearchHistory = useCallback(() => {
    setSearchHistory([]);
  }, []);

  return (
    <CatalogContext.Provider
      value={{
        products,
        categories,
        coupons,
        loading,
        error,
        fromFallback,
        reloadCatalog: () => loadCatalog(true),
        createAdminProduct,
        updateAdminProduct,
        deleteAdminProduct,
        updateProductStock,
        decrementStockForOrder,
        createAdminCategory,
        updateAdminCategory,
        deleteAdminCategory,
        createCoupon,
        updateCoupon,
        toggleCouponActive,
        deleteCoupon,
        recordCouponUsage,
        searchHistory,
        addSearchHistory,
        removeSearchHistoryItem,
        clearSearchHistory,
        themeDensity,
        setThemeDensity
      }}
    >
      {children}
    </CatalogContext.Provider>
  );
}

export function useCatalog() {
  const ctx = useContext(CatalogContext);
  if (!ctx) {
    throw new Error('useCatalog must be used within CatalogProvider');
  }
  return ctx;
}
