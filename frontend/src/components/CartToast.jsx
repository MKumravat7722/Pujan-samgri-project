import React from 'react';
import { Link } from 'react-router-dom';
import { X, CheckCircle, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useLocale } from '../context/LocaleContext';

export default function CartToast() {
  const { toast, closeToast } = useCart();
  const { t } = useLocale();

  if (!toast.show) return null;

  return (
    <div className="fixed top-20 right-4 left-4 md:left-auto md:w-96 z-[9999] animate-slide-in">
      <div className="bg-white border border-orange-100 rounded-2xl shadow-xl p-4 md:p-5 flex flex-col gap-3 relative overflow-hidden bg-gradient-to-br from-white to-orange-50/10">
        
        {/* Decorative background accent */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-orange-500 to-amber-400" />
        
        <button
          onClick={closeToast}
          className="absolute top-3 right-3 text-slate-400 hover:text-slate-600 focus:outline-none transition-colors"
          aria-label="Close notification"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-start gap-3 mt-1">
          <div className="bg-green-50 text-green-600 p-2 rounded-xl shrink-0">
            <CheckCircle className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-extrabold text-slate-800 text-sm leading-tight">
              {t('cart.addedSuccess')}
            </h4>
            {toast.productName && (
              <p className="text-slate-700 font-bold text-xs mt-1 italic truncate max-w-[240px]">
                {toast.productName}
              </p>
            )}
            <p className="text-slate-500 text-xxs mt-1.5 leading-relaxed">
              {t('cart.checkoutNotice')}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 mt-2 border-t border-slate-100/60 pt-3">
          <Link
            to="/cart"
            onClick={closeToast}
            className="flex-1 flex items-center justify-center gap-1.5 bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-700 hover:to-amber-600 text-white font-bold text-xs py-2 px-4 rounded-xl transition-all shadow-sm"
          >
            <ShoppingBag className="w-4 h-4" />
            {t('cart.viewCart')}
          </Link>
          <button
            onClick={closeToast}
            className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-500 hover:text-slate-700 font-bold text-xs rounded-xl transition-colors cursor-pointer"
          >
            {t('contact.messageSuccess') ? 'Close' : 'बंद करें'}
          </button>
        </div>
      </div>
    </div>
  );
}
