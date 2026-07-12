import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Trash2, ArrowRight } from 'lucide-react';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import { getBackendUrl } from '../utils/api';
import { useLocale } from '../context/LocaleContext';

export default function Wishlist() {
  const { t } = useLocale();
  const { wishlist, toggleWishlist } = useWishlist();
  const { addToCart } = useCart();

  // Image helpers
  const getPlaceholderImage = (productName) => {
    if (productName.toLowerCase().includes('rice') || productName.toLowerCase().includes('atta') || productName.toLowerCase().includes('oil')) {
      return 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=300&q=80';
    }
    if (productName.toLowerCase().includes('hawan') || productName.toLowerCase().includes('diya') || productName.toLowerCase().includes('agarbatti')) {
      return 'https://images.unsplash.com/photo-1609137144814-7e9b06857997?auto=format&fit=crop&w=300&q=80';
    }
    return 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=300&q=80';
  };

  if (wishlist.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <div className="bg-white border border-slate-100 rounded-3xl p-12 max-w-lg mx-auto space-y-6">
          <Heart className="w-16 h-16 mx-auto text-slate-300" />
          <h2 className="text-2xl font-bold text-slate-800">{t('wishlist.emptyTitle')}</h2>
          <p className="text-slate-500 text-sm">
            {t('wishlist.emptyDescription')}
          </p>
          <Link
            to="/products"
            className="inline-block bg-orange-600 hover:bg-orange-700 text-white font-semibold px-8 py-3 rounded-full text-sm shadow-md"
          >
            {t('wishlist.exploreProducts')}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-left">
      <h1 className="text-3xl font-extrabold text-slate-800 mb-8 flex items-center gap-2">
        <Heart className="w-7 h-7 text-orange-600 fill-orange-600" />
        {t('wishlist.title')} ({wishlist.length} {wishlist.length === 1 ? t('wishlist.item') : t('wishlist.items')})
      </h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {wishlist.map((item) => {
          const product = item.product;
          const imageUrl = product.image_urls && product.image_urls.length > 0
            ? getBackendUrl(product.image_urls[0])
            : getPlaceholderImage(product.name);

          return (
            <div key={item.id} className="bg-white border border-orange-50/50 rounded-2xl overflow-hidden hover:shadow-xs transition-shadow flex flex-col h-full relative group">
              
              {/* Delete Button */}
              <button
                onClick={() => toggleWishlist(product)}
                className="absolute top-3 right-3 z-10 p-2 bg-white/95 rounded-full shadow-xs border border-slate-100 text-slate-400 hover:text-red-500 hover:bg-red-50 transition-all cursor-pointer"
                title={t('wishlist.removeItem')}
              >
                <Trash2 className="w-4 h-4" />
              </button>

              {/* Product Image */}
              <Link to={`/products/${product.slug || product.id}`} className="block relative pt-[75%] overflow-hidden bg-slate-50">
                <img src={imageUrl} alt={product.name} className="absolute inset-0 w-full h-full object-cover group-hover:scale-101 transition-transform" />
              </Link>

              {/* Product Details */}
              <div className="p-4 flex flex-col flex-grow">
                <Link to={`/products/${product.slug || product.id}`} className="font-bold text-slate-800 text-sm hover:text-orange-600 line-clamp-2 min-h-[40px] mb-2">
                  {product.name}
                </Link>
                <div className="mt-auto pt-3 border-t border-slate-50 flex items-center justify-between">
                  <span className="font-bold text-slate-900 text-base">₹{parseFloat(product.price).toFixed(2)}</span>
                  <button
                    onClick={() => {
                      addToCart(product, 1);
                      toggleWishlist(product); // optionally remove from wishlist after adding to cart
                    }}
                    className="bg-orange-600 hover:bg-orange-700 text-white font-medium text-xs px-3.5 py-2 rounded-xl flex items-center gap-1 cursor-pointer"
                  >
                    <ShoppingCart className="w-3.5 h-3.5" />
                    <span>{t('wishlist.buy')}</span>
                  </button>
                </div>
              </div>

            </div>
          );
        })}
      </div>
    </div>
  );
}
