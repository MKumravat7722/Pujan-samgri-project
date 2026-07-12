import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, ShoppingBag, Plus, Minus, ArrowRight, Ticket, Percent } from 'lucide-react';
import { useLocale } from '../context/LocaleContext';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import api, { getBackendUrl } from '../utils/api';

export default function Cart() {
  const { cart, updateQuantity, removeFromCart, cartSubtotal, cartItemCount } = useCart();
  const { isAuthenticated } = useAuth();
  const { t } = useLocale();
  const navigate = useNavigate();

  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponError, setCouponError] = useState('');
  const [couponSuccess, setCouponSuccess] = useState('');
  const [validatingCoupon, setValidatingCoupon] = useState(false);

  const shippingFee = cartSubtotal > 500.0 || cartItemCount === 0 ? 0.0 : 50.0;
  const discountAmount = appliedCoupon ? parseFloat(appliedCoupon.discount_amount) : 0.0;
  const totalAmount = Math.max(0.0, cartSubtotal - discountAmount + shippingFee);

  const handleValidateCoupon = async (e) => {
    e.preventDefault();
    setCouponError('');
    setCouponSuccess('');
    setAppliedCoupon(null);

    if (!couponCode.trim()) return;
    if (!isAuthenticated) {
      setCouponError('Please sign in to apply coupon codes.');
      return;
    }

    setValidatingCoupon(true);
    try {
      const response = await api.post('/coupons/validate', {
        code: couponCode,
        subtotal: cartSubtotal,
      });

      if (response.data.valid) {
        setAppliedCoupon(response.data);
        setCouponSuccess(`Coupon "${response.data.code}" applied successfully!`);
      } else {
        setCouponError(response.data.error || 'Invalid coupon code');
      }
    } catch (err) {
      setCouponError('Failed to validate coupon. Please try again.');
    } finally {
      setValidatingCoupon(false);
    }
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    setCouponCode('');
    setCouponSuccess('');
    setCouponError('');
  };

  const handleProceedToCheckout = () => {
    if (!isAuthenticated) {
      navigate('/login?redirect=checkout');
    } else {
      navigate('/checkout', {
        state: {
          couponCode: appliedCoupon?.code || null,
          discountAmount: discountAmount
        }
      });
    }
  };

  // Image helpers
  const getPlaceholderImage = (productName) => {
    if (productName.toLowerCase().includes('rice') || productName.toLowerCase().includes('atta') || productName.toLowerCase().includes('oil')) {
      return 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=150&q=85';
    }
    if (productName.toLowerCase().includes('hawan') || productName.toLowerCase().includes('diya') || productName.toLowerCase().includes('agarbatti')) {
      return 'https://images.unsplash.com/photo-1609137144814-7e9b06857997?auto=format&fit=crop&w=150&q=85';
    }
    return 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=150&q=85';
  };

  if (cartItemCount === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <div className="bg-white border border-slate-100 rounded-3xl p-12 max-w-lg mx-auto space-y-6">
          <ShoppingBag className="w-16 h-16 mx-auto text-slate-300" />
          <h2 className="text-2xl font-bold text-slate-800">{t('cart.emptyTitle')}</h2>
          <p className="text-slate-500 text-sm">
            {t('cart.emptyDescription')}
          </p>
          <Link
            to="/products"
            className="inline-block bg-orange-600 hover:bg-orange-700 text-white font-semibold px-8 py-3 rounded-full text-sm shadow-md"
          >
            {t('cart.startShopping')}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-left">
      <h1 className="text-3xl font-extrabold text-slate-800 mb-8 flex items-center gap-2">
        <ShoppingBag className="w-7 h-7 text-orange-600" />
        {t('cart.title')} ({cartItemCount} {t('cart.itemsLabel')})
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart Items List */}
        <div className="lg:col-span-2 space-y-4">
          {cart.map((item) => {
            const product = item.product;
            const imageUrl = product.image_urls && product.image_urls.length > 0
              ? getBackendUrl(product.image_urls[0])
              : getPlaceholderImage(product.name);

            return (
              <div
                key={item.id}
                className="bg-white border border-orange-50/50 rounded-2xl p-4 flex items-center space-x-4 hover:shadow-xs transition-shadow"
              >
                {/* Product Image */}
                <div className="w-20 h-20 rounded-xl overflow-hidden shrink-0 bg-slate-50 relative">
                  <img src={imageUrl} alt={product.name} className="absolute inset-0 w-full h-full object-cover" />
                </div>

                {/* Details */}
                <div className="flex-1 min-w-0">
                  <Link
                    to={`/products/${product.slug || product.id}`}
                    className="font-bold text-slate-800 text-sm hover:text-orange-600 line-clamp-1"
                  >
                    {product.name}
                  </Link>
                  <p className="text-xxs text-slate-400 mt-0.5">SKU: {product.sku}</p>
                  <p className="text-sm font-semibold text-slate-700 mt-2">₹{parseFloat(product.price).toFixed(2)}</p>
                </div>

                {/* Qty Controls */}
                <div className="flex items-center space-x-2 border border-slate-100 rounded-lg bg-slate-50 p-1">
                  <button
                    onClick={() => updateQuantity(item.id, product.id, item.quantity - 1)}
                    className="p-1 hover:bg-slate-200 rounded-md cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5 text-slate-600" />
                  </button>
                  <span className="px-2.5 text-xs font-bold text-slate-800">{item.quantity}</span>
                  <button
                    onClick={() => updateQuantity(item.id, product.id, item.quantity + 1)}
                    className="p-1 hover:bg-slate-200 rounded-md cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5 text-slate-600" />
                  </button>
                </div>

                {/* Remove Button */}
                <button
                  onClick={() => removeFromCart(item.id, product.id)}
                  className="p-2 text-slate-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors cursor-pointer"
                  title={t('cart.removeItem')}
                >
                  <Trash2 className="w-4.5 h-4.5" />
                </button>
              </div>
            );
          })}
        </div>

        {/* Cart Totals Summary */}
        <div className="lg:col-span-1 space-y-6">
          {/* Coupon form */}
          <div className="bg-white border border-orange-50/50 rounded-2xl p-6">
            <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2 mb-4">
              <Ticket className="w-4 h-4 text-orange-600" />
              {t('cart.applyCoupon')}
            </h3>
            {appliedCoupon ? (
              <div className="bg-green-50 border border-green-100 rounded-xl p-3.5 flex justify-between items-center text-xs text-green-700">
                <div className="flex items-center gap-2">
                  <Percent className="w-4 h-4" />
                  <div>
                    <p className="font-bold">Code: {appliedCoupon.code}</p>
                    <p className="text-xxs">Saved ₹{discountAmount.toFixed(2)}</p>
                  </div>
                </div>
                <button onClick={removeCoupon} className="text-slate-400 hover:text-red-500 font-semibold cursor-pointer">
                  {t('cart.remove')}
                </button>
              </div>
            ) : (
              <form onSubmit={handleValidateCoupon} className="space-y-3">
                <div className="flex space-x-2">
                  <input
                    type="text"
                    required
                    placeholder={t('cart.couponCodePlaceholder')}
                    className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-orange-500"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                  />
                  <button
                    type="submit"
                    disabled={validatingCoupon}
                    className="bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs px-4 py-2 rounded-lg disabled:opacity-50 cursor-pointer"
                  >
                    {t('cart.apply')}
                  </button>
                </div>
                {couponError && <p className="text-xxs text-red-600 font-medium">{couponError}</p>}
                {couponSuccess && <p className="text-xxs text-green-600 font-medium">{couponSuccess}</p>}
              </form>
            )}
          </div>

          {/* Pricing summary */}
          <div className="bg-white border border-orange-50/50 rounded-2xl p-6 space-y-4">
            <h3 className="font-bold text-slate-800 text-sm pb-3 border-b border-orange-50/65">{t('cart.orderSummary')}</h3>

            <div className="space-y-3.5 text-sm text-slate-600">
              <div className="flex justify-between">
                <span>{t('cart.subtotal')}</span>
                <span className="font-bold text-slate-800">₹{cartSubtotal.toFixed(2)}</span>
              </div>

              {discountAmount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>{t('cart.couponDiscount')}</span>
                  <span>-₹{discountAmount.toFixed(2)}</span>
                </div>
              )}

              <div className="flex justify-between">
                <span>{t('cart.shippingFee')}</span>
                <span className="font-bold text-slate-800">
                  {shippingFee === 0 ? t('common.free') : `₹${shippingFee.toFixed(2)}`}
                </span>
              </div>
              {shippingFee > 0 && (
                <p className="text-xxs text-slate-400 text-right">Add ₹{(500 - cartSubtotal).toFixed(2)} more for Free Shipping</p>
              )}

              <div className="border-t border-slate-100 pt-3.5 flex justify-between font-bold text-base text-slate-800">
                <span>{t('cart.totalPayable')}</span>
                <span className="text-orange-600">₹{totalAmount.toFixed(2)}</span>
              </div>
            </div>

            <button
              onClick={handleProceedToCheckout}
              className="w-full bg-orange-600 hover:bg-orange-700 text-white font-bold py-3.5 rounded-full text-sm flex items-center justify-center space-x-2 shadow-md transition-transform hover:scale-[1.01] mt-6 cursor-pointer"
            >
              <span>{t('cart.proceedToCheckout')}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
