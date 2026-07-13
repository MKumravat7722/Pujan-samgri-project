import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Star, ShoppingCart } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { getBackendUrl } from '../utils/api';
import { useLocale } from '../context/LocaleContext';

export default function ProductCard({ product }) {
  const { t } = useLocale();
  const { addToCart } = useCart();
  const { toggleWishlist, inWishlist } = useWishlist();

  const isWishlisted = inWishlist(product.id);
  const isOutOfStock = product.inventory_quantity === 0 || product.status === 'out_of_stock';
  
  // Calculate discount percentage if compare_at_price is present
  const discountPercent = product.compare_at_price && product.compare_at_price > product.price
    ? Math.round(((product.compare_at_price - product.price) / product.compare_at_price) * 100)
    : 0;

  // Placeholder images for Pooja / Groceries if none attached
  const getPlaceholderImage = () => {
    if (product.name.toLowerCase().includes('rice') || product.name.toLowerCase().includes('atta') || product.name.toLowerCase().includes('oil')) {
      return 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=600&q=80'; // grocery staple
    }
    if (product.name.toLowerCase().includes('hawan') || product.name.toLowerCase().includes('diya') || product.name.toLowerCase().includes('agarbatti')) {
      return 'https://images.unsplash.com/photo-1609137144814-7e9b06857997?auto=format&fit=crop&w=600&q=80'; // pooja items
    }
    return 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80'; // general store
  };

  const imageUrl = product.image_urls && product.image_urls.length > 0
    ? getBackendUrl(product.image_urls[0])
    : getPlaceholderImage();

  return (
    <div className="bg-white border border-orange-50/60 rounded-2xl overflow-hidden hover:shadow-md transition-all group relative flex flex-col h-full">
      {/* Badges */}
      <div className="absolute top-3 left-3 z-10 flex flex-col gap-1.5">
        {discountPercent > 0 && (
          <span className="bg-red-500 text-white text-xxs font-bold px-2 py-0.5 rounded-full">
            {discountPercent}% {t('productCard.off')}
          </span>
        )}
        {product.featured && (
          <span className="bg-amber-500 text-white text-xxs font-bold px-2 py-0.5 rounded-full">
            {t('productCard.featured')}
          </span>
        )}
        {isOutOfStock && (
          <span className="bg-slate-400 text-white text-xxs font-bold px-2 py-0.5 rounded-full">
            {t('productCard.outOfStock')}
          </span>
        )}
      </div>

      {/* Wishlist Heart */}
      <button
        onClick={() => toggleWishlist(product)}
        className="absolute top-3 right-3 z-10 p-2 bg-white/95 rounded-full shadow-xs border border-slate-100 hover:bg-orange-50 transition-colors cursor-pointer"
      >
        <Heart
          className={`w-4 h-4 transition-colors ${
            isWishlisted ? 'fill-red-500 text-red-500' : 'text-slate-400 group-hover:text-red-500'
          }`}
        />
      </button>

      {/* Product Image */}
      <Link to={`/products/${product.slug || product.id}`} className="block overflow-hidden relative pt-[75%]">
        <img
          src={imageUrl}
          alt={product.name}
          className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          loading="lazy"
        />
      </Link>

      {/* Product Details */}
      <div className="p-4 flex flex-col flex-1">
        <span className="text-xxs font-medium text-amber-800 bg-amber-50 rounded-full px-2.5 py-0.5 w-fit mb-2">
          {product.category_name || t('productCard.general')}
        </span>

        <Link
          to={`/products/${product.slug || product.id}`}
          className="font-semibold text-slate-800 text-sm hover:text-orange-600 line-clamp-2 min-h-[40px] mb-1.5"
        >
          {product.name}
        </Link>

        {/* Rating */}
        <div className="flex items-center space-x-1 mb-3">
          <div className="flex text-amber-400">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                className={`w-3.5 h-3.5 ${
                  i < Math.round(product.average_rating) ? 'fill-amber-400' : 'text-slate-200'
                }`}
              />
            ))}
          </div>
          <span className="text-xxs text-slate-500 font-medium">({product.reviews_count})</span>
        </div>

        {/* Price & Add to Cart */}
        <div className="mt-auto pt-3 border-t border-slate-50 flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-base font-bold text-slate-900">₹{parseFloat(product.price).toFixed(2)}</span>
            {product.compare_at_price && parseFloat(product.compare_at_price) > parseFloat(product.price) && (
              <span className="text-xxs text-slate-400 line-through">
                ₹{parseFloat(product.compare_at_price).toFixed(2)}
              </span>
            )}
          </div>

          <button
            onClick={() => !isOutOfStock && addToCart(product, 1)}
            disabled={isOutOfStock}
            className={`p-2 rounded-xl transition-all cursor-pointer ${
              isOutOfStock
                ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                : 'bg-orange-600 hover:bg-orange-700 text-white hover:scale-105 shadow-xs'
            }`}
            title={isOutOfStock ? t('productCard.outOfStock') : t('productCard.addToCart')}
          >
            <ShoppingCart className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
