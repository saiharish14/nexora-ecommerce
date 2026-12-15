import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { getStoredJSON, setStoredJSON } from '../utils/helpers';
import { useToast } from './ToastContext';

const AuthContext = createContext(null);

const USER_KEY = 'nexora_user_v1';
const USERS_DB_KEY = 'nexora_users_db_v1';
const ORDERS_BY_USER_KEY = 'nexora_orders_by_user_v1';
const ADDRESSES_BY_USER_KEY = 'nexora_addresses_by_user_v1';
const RECENT_KEY = 'nexora_recently_viewed_v1';

export const TRACKING_STAGES = ['Confirmed', 'Packed', 'Shipped', 'Delivered'];

const LEGACY_KEYS = [
  'shopora_demo_user_v1',
  'shopora_demo_users_db_v1',
  'shopora_demo_orders_v1',
  'shopora_demo_addresses_v1',
  'shopora_recently_viewed_v1',
  'shopora_cart_v1',
  'shopora_coupon_v1',
  'shopora_wishlist_v1',
  'shopora_newsletter_subscribed',
  'nexora_orders_v1',
  'nexora_addresses_v1'
];

// Non-reversible client-side demo verifier salted by immutable userId (never stores plaintext password)
function createDemoVerifier(secret, userId) {
  const input = `${String(userId)}::${String(secret)}::nexora-demo-salt`;
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= ch + i;
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  return `${(h1 >>> 0).toString(16)}-${(h2 >>> 0).toString(16)}`;
}

export function AuthProvider({ children }) {
  useEffect(() => {
    try {
      LEGACY_KEYS.forEach((k) => localStorage.removeItem(k));
      const db = getStoredJSON(USERS_DB_KEY, []);
      if (Array.isArray(db) && db.some((u) => 'password' in u)) {
        const sanitized = db.map((u) => {
          if (!('password' in u)) return u;
          const { password, ...rest } = u;
          return { ...rest, verifier: u.verifier || createDemoVerifier(password, u.id) };
        });
        setStoredJSON(USERS_DB_KEY, sanitized);
      }
    } catch {
      // Ignore storage access issues
    }
  }, []);

  const [user, setUser] = useState(() => getStoredJSON(USER_KEY, null));
  const [usersDb, setUsersDb] = useState(() => getStoredJSON(USERS_DB_KEY, []));
  const [ordersByUser, setOrdersByUser] = useState(() => getStoredJSON(ORDERS_BY_USER_KEY, {}));
  const [addressesByUser, setAddressesByUser] = useState(() =>
    getStoredJSON(ADDRESSES_BY_USER_KEY, {})
  );
  const [recentlyViewed, setRecentlyViewed] = useState(() => getStoredJSON(RECENT_KEY, []));
  const { showToast } = useToast();

  useEffect(() => {
    setStoredJSON(USER_KEY, user);
  }, [user]);

  useEffect(() => {
    setStoredJSON(ORDERS_BY_USER_KEY, ordersByUser);
  }, [ordersByUser]);

  useEffect(() => {
    setStoredJSON(ADDRESSES_BY_USER_KEY, addressesByUser);
  }, [addressesByUser]);

  useEffect(() => {
    setStoredJSON(RECENT_KEY, recentlyViewed);
  }, [recentlyViewed]);

  const userId = user?.id || null;
  const orders = userId ? ordersByUser[userId] || [] : [];
  const addresses = userId ? addressesByUser[userId] || [] : [];

  const registerDemoUser = ({ fullName, email, password, phone = '', preferredCategory = 'All' }) => {
    const db = getStoredJSON(USERS_DB_KEY, []);
    const normalizedEmail = email.trim().toLowerCase();
    const exists = db.some((u) => u.email.toLowerCase() === normalizedEmail);
    if (exists) {
      return { ok: false, error: 'An account with this email already exists.' };
    }

    const newUser = {
      id: 'nexora-' + Date.now(),
      fullName: fullName.trim(),
      email: normalizedEmail,
      phone: phone.trim(),
      preferredCategory,
      bio: '',
      joinedAt: new Date().toISOString(),
      isDemoAccount: true
    };

    const updatedDb = [
      ...db,
      { ...newUser, verifier: createDemoVerifier(password, newUser.id) }
    ];
    setStoredJSON(USERS_DB_KEY, updatedDb);
    setUsersDb(updatedDb);
    setUser(newUser);
    showToast(`Welcome to Nexora Collective, ${newUser.fullName}!`, 'success');
    return { ok: true, user: newUser };
  };

  const loginDemoUser = ({ email, password, rememberMe }) => {
    const normalized = email.trim().toLowerCase();
    const db = getStoredJSON(USERS_DB_KEY, []);
    const found = db.find((u) => {
      if (u.email !== normalized) return false;
      if (u.verifier) {
        return u.verifier === createDemoVerifier(password, u.id);
      }
      return u.password === password;
    });
    if (!found) {
      return {
        ok: false,
        error: 'Invalid demo credentials. Check your email/password or create a new demo profile.'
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
    showToast('Signed out of your Nexora Collective demo session.', 'info');
  };

  const resetToNewProfile = () => {
    setUser(null);
    showToast('Signed out. Ready to create a new demo profile.', 'info');
  };

  const updateProfile = (updates) => {
    if (!user) return { ok: false, error: 'Not signed in.' };

    const db = getStoredJSON(USERS_DB_KEY, []);
    const nextEmail = updates.email ? updates.email.trim().toLowerCase() : user.email;

    if (nextEmail !== user.email) {
      const taken = db.some((u) => u.id !== user.id && u.email.toLowerCase() === nextEmail);
      if (taken) {
        showToast('That email is already linked to another demo profile.', 'error');
        return { ok: false, error: 'That email is already linked to another demo profile.' };
      }
    }

    const updated = { ...user, ...updates, email: nextEmail };
    setUser(updated);
    const updatedDb = db.map((u) =>
      u.id === updated.id ? { ...u, ...updates, email: nextEmail } : u
    );
    setStoredJSON(USERS_DB_KEY, updatedDb);
    setUsersDb(updatedDb);
    showToast('Profile information updated.', 'success');
    return { ok: true, user: updated };
  };

  const addAddress = (addr) => {
    if (!userId) return null;
    const currentList = addressesByUser[userId] || [];
    const shouldBeDefault = currentList.length === 0 || Boolean(addr.isDefault);
    const newAddr = {
      ...addr,
      id: 'addr-' + Date.now(),
      isDefault: shouldBeDefault
    };

    setAddressesByUser((prev) => {
      const existing = prev[userId] || [];
      const resetPrev = shouldBeDefault
        ? existing.map((a) => ({ ...a, isDefault: false }))
        : existing;
      return {
        ...prev,
        [userId]: [newAddr, ...resetPrev]
      };
    });

    showToast('Delivery address saved.', 'success');
    return newAddr;
  };

  const updateAddress = (id, updates) => {
    if (!userId) return;
    setAddressesByUser((prev) => {
      const existing = prev[userId] || [];
      const makeDefault = Boolean(updates.isDefault);
      return {
        ...prev,
        [userId]: existing.map((a) => {
          if (a.id === id) return { ...a, ...updates };
          return makeDefault ? { ...a, isDefault: false } : a;
        })
      };
    });
    showToast('Delivery address updated.', 'success');
  };

  const removeAddress = (id) => {
    if (!userId) return;
    setAddressesByUser((prev) => {
      const filtered = (prev[userId] || []).filter((a) => a.id !== id);
      if (filtered.length > 0 && !filtered.some((a) => a.isDefault)) {
        filtered[0] = { ...filtered[0], isDefault: true };
      }
      return { ...prev, [userId]: filtered };
    });
    showToast('Address removed.', 'info');
  };

  const setDefaultAddress = (id) => {
    if (!userId) return;
    setAddressesByUser((prev) => ({
      ...prev,
      [userId]: (prev[userId] || []).map((a) => ({ ...a, isDefault: a.id === id }))
    }));
    showToast('Default delivery address updated.', 'success');
  };

  const placeDemoOrder = (orderPayload) => {
    if (!userId) return null;
    const now = new Date().toISOString();
    const newOrder = {
      ...orderPayload,
      date: now,
      trackingStage: 'Confirmed',
      status: 'Confirmed (Demo)',
      trackingHistory: [{ stage: 'Confirmed', timestamp: now }],
      returnRequest: null,
      cancellation: null
    };
    setOrdersByUser((prev) => ({
      ...prev,
      [userId]: [newOrder, ...(prev[userId] || [])]
    }));
    return newOrder;
  };

  const advanceDemoOrderStatus = (orderId) => {
    if (!userId) return;
    const now = new Date().toISOString();
    setOrdersByUser((prev) => {
      const list = prev[userId] || [];
      return {
        ...prev,
        [userId]: list.map((order) => {
          if (order.id !== orderId || order.cancellation || order.returnRequest) return order;
          const idx = TRACKING_STAGES.indexOf(order.trackingStage || 'Confirmed');
          if (idx === -1 || idx >= TRACKING_STAGES.length - 1) return order;
          const nextStage = TRACKING_STAGES[idx + 1];
          return {
            ...order,
            trackingStage: nextStage,
            status: `${nextStage} (Demo)`,
            trackingHistory: [...(order.trackingHistory || []), { stage: nextStage, timestamp: now }]
          };
        })
      };
    });
    showToast(`Order ${orderId} tracking updated (demo simulation).`, 'info');
  };

  const cancelDemoOrder = (orderId, reason = 'Cancelled by customer') => {
    if (!userId) return;
    const now = new Date().toISOString();
    setOrdersByUser((prev) => {
      const list = prev[userId] || [];
      return {
        ...prev,
        [userId]: list.map((order) => {
          if (order.id !== orderId) return order;
          const stage = order.trackingStage || 'Confirmed';
          if (stage !== 'Confirmed' && stage !== 'Packed') return order;
          return {
            ...order,
            trackingStage: 'Cancelled',
            status: 'Cancelled (Demo)',
            cancellation: {
              reason: reason.trim() || 'Cancelled by customer',
              cancelledAt: now
            }
          };
        })
      };
    });
    showToast(`Demo order ${orderId} has been cancelled.`, 'info');
  };

  const requestDemoReturn = (orderId, { reason, notes = '' }) => {
    if (!userId) return;
    const now = new Date().toISOString();
    setOrdersByUser((prev) => {
      const list = prev[userId] || [];
      return {
        ...prev,
        [userId]: list.map((order) => {
          if (order.id !== orderId || order.trackingStage !== 'Delivered') return order;
          return {
            ...order,
            status: 'Return Requested (Demo)',
            returnRequest: {
              status: 'Return Requested (Demo)',
              reason: reason.trim(),
              notes: notes.trim(),
              requestedAt: now
            }
          };
        })
      };
    });
    showToast(`Demo return request submitted for ${orderId}.`, 'success');
  };

  const trackRecentlyViewed = (product) => {
    if (!product) return;
    const targetId = String(product.id);
    setRecentlyViewed((prev) => {
      const filtered = prev.filter((p) => String(p.id) !== targetId);
      return [{ ...product, id: targetId }, ...filtered].slice(0, 8);
    });
  };

  const clearRecentlyViewed = () => {
    setRecentlyViewed([]);
    showToast('Browsing history cleared.', 'info');
  };

  // Sanitized Admin Customer & Order Views (never expose verifier/password)
  const allCustomers = useMemo(() => {
    return usersDb.map((u) => {
      const userOrders = ordersByUser[u.id] || [];
      const totalSpent = userOrders
        .filter((o) => !o.cancellation && o.trackingStage !== 'Cancelled')
        .reduce((sum, o) => sum + (Number(o.total) || 0), 0);
      return {
        id: u.id,
        fullName: u.fullName,
        email: u.email,
        phone: u.phone || '',
        preferredCategory: u.preferredCategory || 'All',
        joinedAt: u.joinedAt,
        orderCount: userOrders.length,
        totalSpent: Number(totalSpent.toFixed(2)),
        orders: userOrders
      };
    });
  }, [usersDb, ordersByUser]);

  const allOrders = useMemo(() => {
    const customerMap = {};
    usersDb.forEach((u) => {
      customerMap[u.id] = { fullName: u.fullName, email: u.email };
    });

    const list = [];
    Object.entries(ordersByUser).forEach(([uid, userOrders]) => {
      (userOrders || []).forEach((order) => {
        const cust = customerMap[uid] || {
          fullName: order.shippingAddress?.fullName || 'Demo Customer',
          email: 'demo-customer@nexora.local'
        };
        list.push({
          ...order,
          userId: uid,
          customerName: cust.fullName,
          customerEmail: cust.email
        });
      });
    });

    return list.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [ordersByUser, usersDb]);

  const adminUpdateOrderStatus = (targetUserId, orderId, nextStage) => {
    const now = new Date().toISOString();
    const targetIdx = TRACKING_STAGES.indexOf(nextStage);
    if (targetIdx === -1) return;

    setOrdersByUser((prev) => {
      const list = prev[targetUserId] || [];
      return {
        ...prev,
        [targetUserId]: list.map((order) => {
          if (order.id !== orderId) return order;
          const existingHistory = Array.isArray(order.trackingHistory)
            ? [...order.trackingHistory]
            : [];
          TRACKING_STAGES.slice(0, targetIdx + 1).forEach((st) => {
            if (!existingHistory.some((h) => h.stage === st)) {
              existingHistory.push({ stage: st, timestamp: now });
            }
          });
          return {
            ...order,
            trackingStage: nextStage,
            status: `${nextStage} (Demo)`,
            cancellation: null,
            trackingHistory: existingHistory
          };
        })
      };
    });
    showToast(`Order ${orderId} updated to ${nextStage} (Demo).`, 'success');
  };

  const adminCancelOrder = (targetUserId, orderId, reason = 'Cancelled by store admin') => {
    const now = new Date().toISOString();
    setOrdersByUser((prev) => {
      const list = prev[targetUserId] || [];
      return {
        ...prev,
        [targetUserId]: list.map((order) =>
          order.id === orderId
            ? {
                ...order,
                trackingStage: 'Cancelled',
                status: 'Cancelled (Demo)',
                cancellation: {
                  reason: reason.trim() || 'Cancelled by store admin',
                  cancelledAt: now
                }
              }
            : order
        )
      };
    });
    showToast(`Order ${orderId} marked Cancelled (Demo).`, 'info');
  };

  const adminResolveReturn = (targetUserId, orderId, nextReturnStatus) => {
    setOrdersByUser((prev) => {
      const list = prev[targetUserId] || [];
      return {
        ...prev,
        [targetUserId]: list.map((order) => {
          if (order.id !== orderId || !order.returnRequest) return order;
          return {
            ...order,
            status: nextReturnStatus,
            returnRequest: {
              ...order.returnRequest,
              status: nextReturnStatus,
              resolvedAt: new Date().toISOString()
            }
          };
        })
      };
    });
    showToast(`Return status for ${orderId} updated to ${nextReturnStatus}.`, 'success');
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
        updateAddress,
        removeAddress,
        setDefaultAddress,
        placeDemoOrder,
        advanceDemoOrderStatus,
        cancelDemoOrder,
        requestDemoReturn,
        trackRecentlyViewed,
        allCustomers,
        allOrders,
        adminUpdateOrderStatus,
        adminCancelOrder,
        adminResolveReturn,
        clearRecentlyViewed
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
