import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Heart, Star, ShoppingCart, ShieldCheck, ChevronRight, Plus, Minus, PackageCheck } from 'lucide-react';
import api, { getBackendUrl } from '../utils/api';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import ProductReviewSection from '../components/ProductReviewSection';
import ProductCard from '../components/ProductCard';
import Loader from '../components/Loader';
import { useLocale } from '../context/LocaleContext';

export default function ProductDetails() {
  const { t } = useLocale();
  const { id } = useParams();
  const { addToCart } = useCart();
  const { toggleWishlist, inWishlist } = useWishlist();

  const [product, setProduct] = useState(null);
  const [category, setCategory] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [quantity, setQuantity] = useState(1);
  const [activeImageIdx, setActiveImageIdx] = useState(0);

  useEffect(() => {
    fetchProductDetails();
    setQuantity(1);
    setActiveImageIdx(0);
  }, [id]);

  const fetchProductDetails = async () => {
    setLoading(true);
    try {
      const response = await api.get(`/products/${id}`);
      setProduct(response.data.product);
      setCategory(response.data.category);
      setReviews(response.data.reviews);
      setRelatedProducts(response.data.related_products);
    } catch (error) {
      console.error('Error loading product details:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Loader fullPage />;
  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <h2 className="text-2xl font-bold text-slate-800">{t('productDetails.notFound')}</h2>
        <p className="text-slate-500 mt-2 mb-6">{t('productDetails.notFoundDesc')}</p>
        <Link to="/products" className="bg-orange-600 text-white px-6 py-2.5 rounded-full text-sm font-semibold">
          {t('productDetails.backToShop')}
        </Link>
      </div>
    );
  }

  const isWishlisted = inWishlist(product.id);
  const isOutOfStock = product.inventory_quantity === 0 || product.status === 'out_of_stock';
  const isLowStock = product.inventory_quantity > 0 && product.inventory_quantity <= 5;

  const handleQtyChange = (type) => {
    if (type === 'inc') {
      if (quantity < product.inventory_quantity) {
        setQuantity(quantity + 1);
      }
    } else {
      if (quantity > 1) {
        setQuantity(quantity - 1);
      }
    }
  };

  // Image resolution logic
  const getPlaceholderImage = () => {
    if (product.name.toLowerCase().includes('rice') || product.name.toLowerCase().includes('atta') || product.name.toLowerCase().includes('oil')) {
      return 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=800&q=80';
    }
    if (product.name.toLowerCase().includes('hawan') || product.name.toLowerCase().includes('diya') || product.name.toLowerCase().includes('agarbatti')) {
      return 'https://images.unsplash.com/photo-1609137144814-7e9b06857997?auto=format&fit=crop&w=800&q=80';
    }
    return 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80';
  };

  const images = product.image_urls && product.image_urls.length > 0
    ? product.image_urls.map((url) => getBackendUrl(url))
    : [getPlaceholderImage()];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-left">
      {/* Breadcrumbs */}
      <div className="flex items-center space-x-2 text-xs text-slate-400 mb-6">
        <Link to="/" className="hover:text-slate-600">{t('productDetails.breadcrumbHome')}</Link>
        <ChevronRight className="w-3 h-3" />
        <Link to="/products" className="hover:text-slate-600">{t('productDetails.breadcrumbProducts')}</Link>
        <ChevronRight className="w-3 h-3" />
        {category && (
          <>
            <Link to={`/products?category=${category.slug}`} className="hover:text-slate-600">{category.name}</Link>
            <ChevronRight className="w-3 h-3" />
          </>
        )}
        <span className="text-slate-600 font-medium truncate max-w-[200px]">{product.name}</span>
      </div>

      {/* Main product card layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 bg-white rounded-3xl border border-orange-50/50 p-6 md:p-8 lg:p-12">
        {/* Left Col: Image Gallery */}
        <div className="space-y-4">
          <div className="border border-slate-100 rounded-2xl overflow-hidden relative aspect-4/3 bg-slate-50">
            <img
              src={images[activeImageIdx]}
              alt={product.name}
              className="absolute inset-0 w-full h-full object-cover"
            />
          </div>
          {images.length > 1 && (
            <div className="flex space-x-2 overflow-x-auto pb-2">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImageIdx(idx)}
                  className={`relative w-20 h-16 rounded-lg overflow-hidden border-2 shrink-0 cursor-pointer ${
                    activeImageIdx === idx ? 'border-orange-600' : 'border-slate-100'
                  }`}
                >
                  <img src={img} alt="" className="absolute inset-0 w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Col: Product Information */}
        <div className="flex flex-col justify-between">
          <div className="space-y-6">
            <div>
              {category && (
                <span className="text-xs font-semibold text-amber-800 bg-amber-50 rounded-full px-3 py-1 uppercase tracking-wider">
                  {category.name}
                </span>
              )}
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 mt-3 leading-tight">{product.name}</h1>
              <p className="text-xxs text-slate-400 mt-1 font-mono">SKU: {product.sku}</p>
            </div>

            {/* Rating summary */}
            <div className="flex items-center space-x-3">
              <div className="flex items-center text-amber-400">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`w-4 h-4 ${
                      i < Math.round(product.average_rating) ? 'fill-amber-400' : 'text-slate-200'
                    }`}
                  />
                ))}
                <span className="ml-1.5 text-xs font-bold text-slate-700">{parseFloat(product.average_rating).toFixed(1)}</span>
              </div>
              <span className="text-slate-300">|</span>
              <span className="text-xs text-slate-500 font-medium">{product.reviews_count} {t('productDetails.customerReviews')}</span>
            </div>

            {/* Price list */}
            <div className="flex items-baseline space-x-3">
              <span className="text-3xl font-black text-slate-900">₹{parseFloat(product.price).toFixed(2)}</span>
              {product.compare_at_price && parseFloat(product.compare_at_price) > parseFloat(product.price) && (
                <>
                  <span className="text-slate-400 line-through text-lg">₹{parseFloat(product.compare_at_price).toFixed(2)}</span>
                  <span className="text-red-600 font-bold text-sm bg-red-50 px-2.5 py-0.5 rounded-md">
                    {Math.round(((product.compare_at_price - product.price) / product.compare_at_price) * 100)}% {t('productDetails.off')}
                  </span>
                </>
              )}
            </div>

            {/* Stock status indicator */}
            <div className="flex items-center space-x-2 text-xs font-semibold">
              <span className="text-slate-500">{t('productDetails.availability')}:</span>
              {isOutOfStock ? (
                <span className="text-red-600 bg-red-50 px-2.5 py-0.5 rounded-full">{t('productDetails.outOfStock')}</span>
              ) : isLowStock ? (
                <span className="text-amber-600 bg-amber-50 px-2.5 py-0.5 rounded-full animate-pulse">
                  {t('productDetails.onlyLeft').replace('{{qty}}', product.inventory_quantity)}
                </span>
              ) : (
                <span className="text-green-600 bg-green-50 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                  <PackageCheck className="w-3.5 h-3.5" /> {t('productDetails.inStock')}
                </span>
              )}
            </div>

            {/* Product description */}
            <p className="text-slate-600 text-sm leading-relaxed border-t border-slate-100 pt-4">
              {product.description || t('productDetails.noDescription')}
            </p>
          </div>

          {/* Cart & Wishlist Actions */}
          <div className="space-y-4 mt-8 border-t border-slate-100 pt-6">
            {!isOutOfStock && (
              <div className="flex items-center space-x-4">
                <span className="text-xs font-semibold text-slate-500">{t('productDetails.quantity')}:</span>
                <div className="flex items-center border border-slate-200 rounded-lg bg-slate-50">
                  <button
                    onClick={() => handleQtyChange('dec')}
                    className="p-2 hover:bg-slate-100 rounded-l-lg cursor-pointer"
                  >
                    <Minus className="w-4 h-4 text-slate-600" />
                  </button>
                  <span className="px-4 text-sm font-bold text-slate-800">{quantity}</span>
                  <button
                    onClick={() => handleQtyChange('inc')}
                    className="p-2 hover:bg-slate-100 rounded-r-lg cursor-pointer"
                  >
                    <Plus className="w-4 h-4 text-slate-600" />
                  </button>
                </div>
              </div>
            )}

            <div className="flex flex-wrap gap-4">
              <button
                onClick={() => addToCart(product, quantity)}
                disabled={isOutOfStock}
                className={`flex-1 flex items-center justify-center space-x-2 font-bold px-8 py-3.5 rounded-full text-sm transition-all shadow-md cursor-pointer ${
                  isOutOfStock
                    ? 'bg-slate-100 text-slate-400 cursor-not-allowed shadow-none'
                    : 'bg-orange-600 hover:bg-orange-700 text-white hover:scale-[1.01]'
                }`}
              >
                <ShoppingCart className="w-4 h-4" />
                <span>{isOutOfStock ? t('productDetails.soldOut') : t('productDetails.addToCart')}</span>
              </button>

              <button
                onClick={() => toggleWishlist(product)}
                className={`px-4 py-3.5 border rounded-full hover:bg-orange-50 transition-colors flex items-center justify-center cursor-pointer ${
                  isWishlisted ? 'border-red-200 text-red-500 bg-red-50/50' : 'border-slate-200 text-slate-500'
                }`}
                title={isWishlisted ? t('productDetails.removeFromWishlist') : t('productDetails.addToWishlist')}
              >
                <Heart className={`w-5 h-5 ${isWishlisted ? 'fill-red-500' : ''}`} />
              </button>
            </div>

            {/* Quality seal badge */}
            <div className="flex items-center space-x-2 bg-slate-50 border border-slate-100 rounded-xl p-3.5 text-xs text-slate-500 mt-4">
              <ShieldCheck className="w-5 h-5 text-orange-600 shrink-0" />
              <span>{t('productDetails.guaranteeNotice')}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <ProductReviewSection
        productId={product.id}
        initialReviews={reviews}
        onReviewAdded={fetchProductDetails}
      />

      {/* Related Products Grid */}
      {relatedProducts.length > 0 && (
        <div className="mt-16 space-y-8">
          <h2 className="text-2xl font-bold text-slate-800 text-left">{t('productDetails.relatedProducts')}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
