import { createContext, useContext, useEffect, useState } from 'react';
import { getStoredJSON, setStoredJSON } from '../utils/helpers';
import { getProductTitle } from '../utils/productHelpers';
import { useToast } from './ToastContext';

const CompareContext = createContext(null);
const COMPARE_KEY = 'nexora_compare_v1';
const MAX_COMPARE_ITEMS = 4;

export function CompareProvider({ children }) {
  const [compareItems, setCompareItems] = useState(() => getStoredJSON(COMPARE_KEY, []));
  const { showToast } = useToast();

  useEffect(() => {
    setStoredJSON(COMPARE_KEY, compareItems);
  }, [compareItems]);

  const isCompared = (productId) =>
    compareItems.some((item) => String(item.id) === String(productId));

  const addToCompare = (product) => {
    if (!product) return;
    const id = String(product.id);
    if (isCompared(id)) return;

    if (compareItems.length >= MAX_COMPARE_ITEMS) {
      showToast(
        `Compare limit reached (${MAX_COMPARE_ITEMS} products max). Remove an item first.`,
        'info'
      );
      return;
    }

    const title = getProductTitle(product);
    setCompareItems((prev) => [...prev, { ...product, id, title, name: title }]);
    showToast(`Added "${title}" to comparison.`, 'success');
  };

  const removeFromCompare = (productId) => {
    setCompareItems((prev) => prev.filter((item) => String(item.id) !== String(productId)));
    showToast('Removed from comparison.', 'info');
  };

  const toggleCompare = (product) => {
    if (!product) return;
    if (isCompared(product.id)) {
      removeFromCompare(product.id);
    } else {
      addToCompare(product);
    }
  };

  const clearCompare = () => {
    setCompareItems([]);
    showToast('Comparison list cleared.', 'info');
  };

  return (
    <CompareContext.Provider
      value={{
        compareItems,
        compareCount: compareItems.length,
        maxCompare: MAX_COMPARE_ITEMS,
        isCompared,
        addToCompare,
        removeFromCompare,
        toggleCompare,
        clearCompare
      }}
    >
      {children}
    </CompareContext.Provider>
  );
}

export function useCompare() {
  const ctx = useContext(CompareContext);
  if (!ctx) throw new Error('useCompare must be used within CompareProvider');
  return ctx;
}
