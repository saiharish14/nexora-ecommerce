import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { calculateCartTotals, getStoredJSON, setStoredJSON } from '../utils/helpers';
import { useToast } from './ToastContext';

const CartContext = createContext(null);
const CART_KEY = 'nexora_cart_v1';
const COUPON_KEY = 'nexora_coupon_v1';

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState(() => getStoredJSON(CART_KEY, []));
  const [couponCode, setCouponCode] = useState(() => getStoredJSON(COUPON_KEY, ''));
  const { showToast } = useToast();

  useEffect(() => {
    setStoredJSON(CART_KEY, cartItems);
  }, [cartItems]);

  useEffect(() => {
    setStoredJSON(COUPON_KEY, couponCode);
  }, [couponCode]);

  const addToCart = (product, quantity = 1, options = {}) => {
    if (product.stock <= 0) {
      showToast('This item is currently out of stock.', 'error');
      return;
    }

    const selectedSize = options.size || (product.sizes ? product.sizes[0] : null);
    const selectedColor = options.color || (product.colors ? product.colors[0] : null);
    const variantKey = `${product.id}-${selectedSize || 'std'}-${selectedColor || 'std'}`;

    setCartItems((prev) => {
      const existing = prev.find((item) => item.variantKey === variantKey);
      if (existing) {
        const nextQty = Math.min(product.stock, existing.quantity + quantity);
        return prev.map((item) =>
          item.variantKey === variantKey ? { ...item, quantity: nextQty } : item
        );
      }
      return [
        ...prev,
        {
          variantKey,
          id: product.id,
          name: product.name,
          brand: product.brand,
          category: product.category,
          price: product.price,
          originalPrice: product.originalPrice || product.price,
          thumbnail: product.thumbnail,
          stock: product.stock,
          selectedSize,
          selectedColor,
          quantity: Math.min(product.stock, Math.max(1, quantity))
        }
      ];
    });

    showToast(`Added "${product.name}" to your cart.`, 'success');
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
    const check = calculateCartTotals(cartItems, trimmed);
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
    () => calculateCartTotals(cartItems, couponCode),
    [cartItems, couponCode]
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
