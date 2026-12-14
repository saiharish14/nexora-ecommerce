import { createContext, useContext, useEffect, useState } from 'react';
import { getStoredJSON, setStoredJSON } from '../utils/helpers';
import { useToast } from './ToastContext';

const AuthContext = createContext(null);

const USER_KEY = 'nexora_user_v1';
const USERS_DB_KEY = 'nexora_users_db_v1';
const ORDERS_KEY = 'nexora_orders_v1';
const ADDRESSES_KEY = 'nexora_addresses_v1';
const RECENT_KEY = 'nexora_recently_viewed_v1';

// Clean up any legacy Shopora sample keys on load
const LEGACY_KEYS = [
  'shopora_demo_user_v1',
  'shopora_demo_users_db_v1',
  'shopora_demo_orders_v1',
  'shopora_demo_addresses_v1',
  'shopora_recently_viewed_v1',
  'shopora_cart_v1',
  'shopora_coupon_v1',
  'shopora_wishlist_v1',
  'shopora_newsletter_subscribed'
];

export function AuthProvider({ children }) {
  useEffect(() => {
    try {
      LEGACY_KEYS.forEach((k) => localStorage.removeItem(k));
    } catch {
      // Ignore storage access issues
    }
  }, []);

  const [user, setUser] = useState(() => getStoredJSON(USER_KEY, null));
  const [orders, setOrders] = useState(() => getStoredJSON(ORDERS_KEY, []));
  const [addresses, setAddresses] = useState(() => getStoredJSON(ADDRESSES_KEY, []));
  const [recentlyViewed, setRecentlyViewed] = useState(() => getStoredJSON(RECENT_KEY, []));
  const { showToast } = useToast();

  useEffect(() => {
    setStoredJSON(USER_KEY, user);
  }, [user]);

  useEffect(() => {
    setStoredJSON(ORDERS_KEY, orders);
  }, [orders]);

  useEffect(() => {
    setStoredJSON(ADDRESSES_KEY, addresses);
  }, [addresses]);

  useEffect(() => {
    setStoredJSON(RECENT_KEY, recentlyViewed);
  }, [recentlyViewed]);

  const registerDemoUser = ({ fullName, email, password, phone = '', preferredCategory = 'All' }) => {
    const db = getStoredJSON(USERS_DB_KEY, []);
    const exists = db.some((u) => u.email.toLowerCase() === email.toLowerCase());
    if (exists) {
      return { ok: false, error: 'An account with this email already exists.' };
    }
    const newUser = {
      id: 'nexora-' + Date.now(),
      fullName: fullName.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      preferredCategory,
      bio: '',
      joinedAt: new Date().toISOString(),
      isDemoAccount: true
    };
    setStoredJSON(USERS_DB_KEY, [...db, { ...newUser, password }]);
    setUser(newUser);
    setOrders([]);
    setAddresses([]);
    showToast(`Welcome to Nexora Store, ${newUser.fullName}!`, 'success');
    return { ok: true, user: newUser };
  };

  const loginDemoUser = ({ email, password, rememberMe }) => {
    const normalized = email.trim().toLowerCase();
    const db = getStoredJSON(USERS_DB_KEY, []);
    const found = db.find((u) => u.email === normalized && u.password === password);
    if (!found) {
      return {
        ok: false,
        error: 'Invalid credentials. Please check your email/password or create a new profile.'
      };
    }

    const sessionUser = {
      id: found.id,
      fullName: found.fullName,
      email: found.email,
      phone: found.phone || '',
      preferredCategory: found.preferredCategory || 'All',
      bio: found.bio || '',
      joinedAt: found.joinedAt,
      rememberMe: Boolean(rememberMe),
      isDemoAccount: true
    };
    setUser(sessionUser);
    showToast(`Welcome back, ${sessionUser.fullName}!`, 'success');
    return { ok: true, user: sessionUser };
  };

  const logout = () => {
    setUser(null);
    showToast('Signed out of your Nexora Store session.', 'info');
  };

  const resetToNewProfile = () => {
    setUser(null);
    setOrders([]);
    setAddresses([]);
    setRecentlyViewed([]);
    showToast('Previous profile cleared. Ready to create a new profile.', 'info');
  };

  const updateProfile = (updates) => {
    if (!user) return;
    const updated = { ...user, ...updates };
    setUser(updated);
    const db = getStoredJSON(USERS_DB_KEY, []);
    setStoredJSON(
      USERS_DB_KEY,
      db.map((u) => (u.id === updated.id ? { ...u, ...updates } : u))
    );
    showToast('Profile information updated.', 'success');
  };

  const addAddress = (addr) => {
    const newAddr = {
      ...addr,
      id: 'addr-' + Date.now(),
      isDefault: addresses.length === 0 || Boolean(addr.isDefault)
    };
    setAddresses((prev) => {
      const resetPrev = newAddr.isDefault ? prev.map((a) => ({ ...a, isDefault: false })) : prev;
      return [newAddr, ...resetPrev];
    });
    showToast('Address saved.', 'success');
    return newAddr;
  };

  const removeAddress = (id) => {
    setAddresses((prev) => prev.filter((a) => a.id !== id));
    showToast('Address removed.', 'info');
  };

  const setDefaultAddress = (id) => {
    setAddresses((prev) => prev.map((a) => ({ ...a, isDefault: a.id === id })));
    showToast('Default address updated.', 'success');
  };

  const placeDemoOrder = (orderPayload) => {
    const newOrder = {
      ...orderPayload,
      date: new Date().toISOString(),
      status: 'Confirmed (Demo)'
    };
    setOrders((prev) => [newOrder, ...prev]);
    return newOrder;
  };

  const trackRecentlyViewed = (product) => {
    if (!product) return;
    setRecentlyViewed((prev) => {
      const filtered = prev.filter((p) => p.id !== product.id);
      return [product, ...filtered].slice(0, 8);
    });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        orders,
        addresses,
        recentlyViewed,
        registerDemoUser,
        loginDemoUser,
        logout,
        resetToNewProfile,
        updateProfile,
        addAddress,
        removeAddress,
        setDefaultAddress,
        placeDemoOrder,
        trackRecentlyViewed
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
