import React, { createContext, useState, useEffect, useContext } from 'react';
import api from '../utils/api';
import { useAuth } from './AuthContext';

const WishlistContext = createContext();

export const WishlistProvider = ({ children }) => {
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(false);
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (isAuthenticated) {
      fetchDBWishlist();
    } else {
      loadLocalWishlist();
    }
  }, [isAuthenticated]);

  const loadLocalWishlist = () => {
    const local = localStorage.getItem('wishlist');
    setWishlist(local ? JSON.parse(local) : []);
  };

  const fetchDBWishlist = async () => {
    setLoading(true);
    try {
      const response = await api.get('/wishlist');
      setWishlist(response.data);
    } catch (error) {
      console.error('Error fetching DB wishlist:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleWishlist = async (product) => {
    const isItemInWishlist = inWishlist(product.id);

    if (isAuthenticated) {
      try {
        setLoading(true);
        if (isItemInWishlist) {
          await api.delete(`/wishlist/${product.id}`);
        } else {
          await api.post('/wishlist', { product_id: product.id });
        }
        await fetchDBWishlist();
      } catch (error) {
        console.error('Error toggling DB wishlist:', error);
      } finally {
        setLoading(false);
      }
    } else {
      // Local Guest Wishlist
      setWishlist((prevWishlist) => {
        let updated;
        if (isItemInWishlist) {
          updated = prevWishlist.filter((item) => item.product.id !== product.id);
        } else {
          updated = [...prevWishlist, { product, id: Date.now() }];
        }
        localStorage.setItem('wishlist', JSON.stringify(updated));
        return updated;
      });
    }
  };

  const inWishlist = (productId) => {
    return wishlist.some((item) => item.product.id === productId);
  };

  const value = {
    wishlist,
    loading,
    toggleWishlist,
    inWishlist,
    refreshWishlist: fetchDBWishlist
  };

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
};

export const useWishlist = () => useContext(WishlistContext);
