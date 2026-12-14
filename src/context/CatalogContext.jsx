import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  fetchAllCatalogProducts,
  getNormalizedSeedProducts
} from '../services/productApi';
import { getStoredJSON, setStoredJSON } from '../utils/helpers';

const CatalogContext = createContext(null);
const SEARCH_HISTORY_KEY = 'nexora_search_history_v1';
const THEME_PREF_KEY = 'nexora_theme_pref_v1';

export function CatalogProvider({ children }) {
  const [products, setProducts] = useState(() => getNormalizedSeedProducts());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [fromFallback, setFromFallback] = useState(false);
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
    setProducts(result.products);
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
        loading,
        error,
        fromFallback,
        reloadCatalog: () => loadCatalog(true),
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
