import { createContext, useContext, useEffect, useState } from 'react';
import { getStoredJSON, setStoredJSON } from '../utils/helpers';
import { useToast } from './ToastContext';

const WishlistContext = createContext(null);
const WISHLIST_KEY = 'nexora_wishlist_v1';

export function WishlistProvider({ children }) {
  const [wishlistItems, setWishlistItems] = useState(() => getStoredJSON(WISHLIST_KEY, []));
  const { showToast } = useToast();

  useEffect(() => {
    setStoredJSON(WISHLIST_KEY, wishlistItems);
  }, [wishlistItems]);

  const isWishlisted = (productId) =>
    wishlistItems.some((item) => String(item.id) === String(productId));

  const addToWishlist = (product) => {
    if (isWishlisted(product.id)) return;
    const title = product.title || product.name;
    setWishlistItems((prev) => [...prev, { ...product, id: String(product.id), title, name: title }]);
    showToast(`Saved "${title}" to wishlist.`, 'success');
  };

  const removeFromWishlist = (productId) => {
    setWishlistItems((prev) => prev.filter((item) => String(item.id) !== String(productId)));
    showToast('Removed from wishlist.', 'info');
  };

  const toggleWishlist = (product) => {
    if (isWishlisted(product.id)) {
      removeFromWishlist(product.id);
    } else {
      addToWishlist(product);
    }
  };

  const clearWishlist = () => {
    setWishlistItems([]);
  };

  return (
    <WishlistContext.Provider
      value={{
        wishlistItems,
        wishlistCount: wishlistItems.length,
        isWishlisted,
        addToWishlist,
        removeFromWishlist,
        toggleWishlist,
        clearWishlist
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used within WishlistProvider');
  return ctx;
}
