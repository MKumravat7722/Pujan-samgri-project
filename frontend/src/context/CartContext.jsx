import React, { createContext, useState, useEffect, useContext } from 'react';
import api from '../utils/api';
import { useAuth } from './AuthContext';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState({ show: false, productName: '' });
  const [toastTimeoutId, setToastTimeoutId] = useState(null);
  const { isAuthenticated } = useAuth();

  // Load cart when authentication status changes
  useEffect(() => {
    if (isAuthenticated) {
      fetchDBCart();
    } else {
      loadLocalCart();
    }
  }, [isAuthenticated]);

  const loadLocalCart = () => {
    const local = localStorage.getItem('cart');
    setCart(local ? JSON.parse(local) : []);
  };

  const fetchDBCart = async () => {
    setLoading(true);
    try {
      const response = await api.get('/cart');
      setCart(response.data);
    } catch (error) {
      console.error('Error fetching DB cart:', error);
    } finally {
      setLoading(false);
    }
  };

  const showToast = (productName) => {
    if (toastTimeoutId) {
      clearTimeout(toastTimeoutId);
    }
    setToast({ show: true, productName });
    const id = setTimeout(() => {
      setToast({ show: false, productName: '' });
    }, 6000);
    setToastTimeoutId(id);
  };

  const closeToast = () => {
    if (toastTimeoutId) {
      clearTimeout(toastTimeoutId);
    }
    setToast({ show: false, productName: '' });
  };

  const addToCart = async (product, quantity = 1) => {
    if (isAuthenticated) {
      try {
        setLoading(true);
        await api.post('/cart', { product_id: product.id, quantity });
        await fetchDBCart();
        showToast(product.name);
      } catch (error) {
        console.error('Error adding to DB cart:', error);
      } finally {
        setLoading(false);
      }
    } else {
      // Offline Local Cart
      setCart((prevCart) => {
        const existing = prevCart.find((item) => item.product.id === product.id);
        let updated;
        if (existing) {
          updated = prevCart.map((item) =>
            item.product.id === product.id
              ? { ...item, quantity: item.quantity + quantity }
              : item
          );
        } else {
          updated = [...prevCart, { product, quantity, id: Date.now() }];
        }
        localStorage.setItem('cart', JSON.stringify(updated));
        return updated;
      });
      showToast(product.name);
    }
  };

  const updateQuantity = async (cartItemId, productId, newQty) => {
    if (newQty <= 0) {
      removeFromCart(cartItemId, productId);
      return;
    }

    if (isAuthenticated) {
      try {
        setLoading(true);
        await api.post('/cart', { product_id: productId, quantity: newQty, overwrite: true });
        await fetchDBCart();
      } catch (error) {
        console.error('Error updating DB cart quantity:', error);
      } finally {
        setLoading(false);
      }
    } else {
      setCart((prevCart) => {
        const updated = prevCart.map((item) =>
          item.product.id === productId ? { ...item, quantity: newQty } : item
        );
        localStorage.setItem('cart', JSON.stringify(updated));
        return updated;
      });
    }
  };

  const removeFromCart = async (cartItemId, productId) => {
    if (isAuthenticated) {
      try {
        setLoading(true);
        await api.delete(`/cart/${cartItemId}`);
        await fetchDBCart();
      } catch (error) {
        console.error('Error deleting DB cart item:', error);
      } finally {
        setLoading(false);
      }
    } else {
      setCart((prevCart) => {
        const updated = prevCart.filter((item) => item.product.id !== productId);
        localStorage.setItem('cart', JSON.stringify(updated));
        return updated;
      });
    }
  };

  const clearCart = () => {
    setCart([]);
    localStorage.removeItem('cart');
  };

  const cartSubtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const value = {
    cart,
    loading,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    cartSubtotal,
    cartItemCount,
    refreshCart: fetchDBCart,
    toast,
    closeToast
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export const useCart = () => useContext(CartContext);
