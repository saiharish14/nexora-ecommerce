import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { calculateCartTotals, getStoredJSON, setStoredJSON } from '../utils/helpers';
import { useCatalog } from './CatalogContext';
import { useToast } from './ToastContext';

const CartContext = createContext(null);
const CART_KEY = 'nexora_cart_v1';
const COUPON_KEY = 'nexora_coupon_v1';

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState(() => getStoredJSON(CART_KEY, []));
  const [couponCode, setCouponCode] = useState(() => getStoredJSON(COUPON_KEY, ''));
  const { coupons } = useCatalog();
  const { showToast } = useToast();

  useEffect(() => {
    setStoredJSON(CART_KEY, cartItems);
  }, [cartItems]);

  useEffect(() => {
    setStoredJSON(COUPON_KEY, couponCode);
  }, [couponCode]);

  const addToCart = (product, quantity = 1, options = {}) => {
    const stock = Number(product.stock) || 0;
    if (stock <= 0) {
      showToast('This item is currently out of stock.', 'error');
      return;
    }

    const title = product.title || product.name;
    const baseSellingPrice =
      typeof product.discountedPrice === 'number' ? product.discountedPrice : Number(product.price) || 0;
    const baseOriginalPrice = Number(product.originalPrice) || baseSellingPrice;
    const selectedSize = options.size || (product.sizes?.length ? product.sizes[0] : null);
    const selectedColor = options.color || (product.colors?.length ? product.colors[0] : null);
    const defaultStorageObj = product.storageOptions?.length ? product.storageOptions[0] : null;
    const selectedStorage =
      options.storage || (defaultStorageObj ? defaultStorageObj.label || defaultStorageObj : null);
    const matchedStorageObj = product.storageOptions?.find(
      (opt) => (opt.label || opt) === selectedStorage
    );
    const storageDelta = Number(matchedStorageObj?.priceDelta) || 0;
    const sellingPrice = Math.max(1, Number((baseSellingPrice + storageDelta).toFixed(2)));
    const originalPrice = Math.max(sellingPrice, Number((baseOriginalPrice + storageDelta).toFixed(2)));
    const productId = String(product.id);
    const variantKey = `${productId}-${selectedSize || 'std'}-${selectedColor || 'std'}-${selectedStorage || 'std'}`;

    setCartItems((prev) => {
      const existing = prev.find((item) => item.variantKey === variantKey);
      if (existing) {
        const nextQty = Math.min(stock, existing.quantity + quantity);
        return prev.map((item) =>
          item.variantKey === variantKey ? { ...item, quantity: nextQty } : item
        );
      }
      return [
        ...prev,
        {
          variantKey,
          id: productId,
          title,
          name: title,
          brand: product.brand,
          category: product.category,
          subcategory: product.subcategory || '',
          price: sellingPrice,
          originalPrice,
          thumbnail: product.thumbnail,
          stock,
          selectedSize,
          selectedColor,
          selectedStorage,
          quantity: Math.min(stock, Math.max(1, quantity))
        }
      ];
    });

    showToast(`Added "${title}" to your cart.`, 'success');
  };

  const removeFromCart = (variantKey) => {
    setCartItems((prev) => prev.filter((item) => item.variantKey !== variantKey));
    showToast('Item removed from cart.', 'info');
  };

  const updateQuantity = (variantKey, newQty) => {
    if (newQty <= 0) {
      removeFromCart(variantKey);
      return;
    }
    setCartItems((prev) =>
      prev.map((item) =>
        item.variantKey === variantKey
          ? { ...item, quantity: Math.min(item.stock || 99, newQty) }
          : item
      )
    );
  };

  const clearCart = () => {
    setCartItems([]);
    setCouponCode('');
  };

  const applyCoupon = (code) => {
    const trimmed = code.trim().toUpperCase();
    const check = calculateCartTotals(cartItems, trimmed, coupons);
    if (!trimmed) {
      setCouponCode('');
      return { ok: true, message: 'Coupon removed.' };
    }
    if (check.couponError) {
      return { ok: false, message: check.couponError };
    }
    setCouponCode(trimmed);
    showToast(`Coupon ${trimmed} applied!`, 'success');
    return { ok: true, message: `Coupon ${trimmed} applied!` };
  };

  const removeCoupon = () => {
    setCouponCode('');
    showToast('Coupon removed.', 'info');
  };

  const totals = useMemo(
    () => calculateCartTotals(cartItems, couponCode, coupons),
    [cartItems, couponCode, coupons]
  );

  const cartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  return (
    <CartContext.Provider
      value={{
        cartItems,
        cartCount,
        couponCode,
        totals,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        applyCoupon,
        removeCoupon
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
