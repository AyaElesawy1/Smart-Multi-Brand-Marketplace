import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../api/client';
import { useAuth } from './AuthContext';
import { errMsg } from '../utils/api';

const StoreContext = createContext(null);

export const StoreProvider = ({ children }) => {
  const { isAuthenticated, isCustomer } = useAuth();
  const [cart, setCart] = useState({ items: [] });
  const [favorites, setFavorites] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = 'info') => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Load public catalog metadata (categories + brands)
  useEffect(() => {
    const loadMeta = async () => {
      try {
        const [catRes, brandRes] = await Promise.all([
          api.get('/categories?withCounts=true'),
          api.get('/brands'),
        ]);
        if (catRes.data.success) setCategories(catRes.data.categories || []);
        if (brandRes.data.success) setBrands(brandRes.data.brands || []);
      } catch (err) {
        console.error('Failed to load store metadata:', err);
      }
    };
    loadMeta();
  }, []);

  const fetchCart = useCallback(async () => {
    if (!isAuthenticated || !isCustomer) {
      setCart({ items: [] });
      return;
    }
    try {
      const { data } = await api.get('/cart');
      if (data.success) {
        setCart(data.cart || { items: [] });
      }
    } catch {
      setCart({ items: [] });
    }
  }, [isAuthenticated, isCustomer]);

  const fetchFavorites = useCallback(async () => {
    if (!isAuthenticated || !isCustomer) {
      setFavorites([]);
      return;
    }
    try {
      const { data } = await api.get('/users/favorites');
      if (data.success) {
        setFavorites(data.favorites || []);
      }
    } catch {
      setFavorites([]);
    }
  }, [isAuthenticated, isCustomer]);

  useEffect(() => {
    fetchCart();
    fetchFavorites();
  }, [fetchCart, fetchFavorites]);

  const addToCart = async (productId, variantId, quantity = 1) => {
    if (!isAuthenticated) {
      showToast('Please sign in to add items to your shopping bag.', 'error');
      return { requiresAuth: true };
    }
    if (!isCustomer) {
      showToast('Please sign in with a customer account to shop.', 'error');
      return { success: false };
    }
    const { data } = await api.post('/cart', { productId, variantId, quantity });
    if (data.success) {
      setCart(data.cart);
      showToast('Added to your shopping bag.', 'success');
    }
    return data;
  };

  const updateCartItem = async (itemId, quantity) => {
    const { data } = await api.put(`/cart/${itemId}`, { quantity });
    if (data.success) {
      setCart(data.cart);
    }
    return data;
  };

  const removeCartItem = async (itemId) => {
    const { data } = await api.delete(`/cart/${itemId}`);
    if (data.success) {
      setCart(data.cart || { items: [] });
      showToast('Item removed from your bag.');
    }
    return data;
  };

  const clearCart = async () => {
    const { data } = await api.delete('/cart');
    if (data.success) {
      setCart({ items: [] });
      showToast('Shopping bag cleared.');
    }
    return data;
  };

  const isFavorite = useCallback(
    (productId) => favorites.some((fav) => (fav._id || fav) === productId),
    [favorites]
  );

  const toggleFavorite = async (productId) => {
    if (!isAuthenticated) {
      showToast('Please sign in to save items to your wishlist.', 'error');
      return { requiresAuth: true };
    }
    if (!isCustomer) {
      showToast('Wishlist is available for customer accounts.', 'error');
      return { success: false };
    }
    if (isFavorite(productId)) {
      const { data } = await api.delete(`/users/favorites/${productId}`);
      if (data.success) {
        await fetchFavorites();
        showToast('Removed from Saved Items.');
      }
      return data;
    } else {
      const { data } = await api.post(`/users/favorites/${productId}`);
      if (data.success) {
        await fetchFavorites();
        showToast('Saved to your wishlist.', 'success');
      }
      return data;
    }
  };

  // Cart / wishlist actions never throw: failures show a toast and return { success: false }.
  const guard = (fn) => async (...args) => {
    try {
      return await fn(...args);
    } catch (err) {
      const message = errMsg(err);
      showToast(message, 'error');
      return { success: false, message };
    }
  };

  const cartCount = (cart?.items || []).reduce((acc, item) => acc + (item.quantity || 0), 0);
  const favoritesCount = favorites.length;

  return (
    <StoreContext.Provider
      value={{
        cart,
        cartCount,
        favorites,
        favoritesCount,
        categories,
        brands,
        toasts,
        showToast,
        dismissToast,
        fetchCart,
        fetchFavorites,
        addToCart: guard(addToCart),
        updateCartItem: guard(updateCartItem),
        removeCartItem: guard(removeCartItem),
        clearCart: guard(clearCart),
        isFavorite,
        toggleFavorite: guard(toggleFavorite),
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
};
