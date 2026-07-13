import React, { useEffect, useState } from 'react';
import { useParams, Link, useLocation } from 'react-router-dom';
import { CheckCircle2, ChevronRight, Package, MapPin, Receipt, ShieldAlert, Check } from 'lucide-react';
import api, { getBackendUrl } from '../utils/api';
import Loader from '../components/Loader';
import { useLocale } from '../context/LocaleContext';

export default function OrderDetails() {
  const { t } = useLocale();
  const { id } = useParams();
  const location = useLocation();
  const justPlaced = location.state?.orderPlaced || false;

  const [orderData, setOrderData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrderDetails();
  }, [id]);

  const fetchOrderDetails = async () => {
    setLoading(true);
    try {
      const response = await api.get(`/orders/${id}`);
      setOrderData(response.data);
    } catch (err) {
      console.error('Error fetching order details:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Loader fullPage />;

  if (!orderData) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <h2 className="text-2xl font-bold text-slate-800">{t('orderDetails.notFound')}</h2>
        <p className="text-slate-500 mt-2 mb-6">{t('orderDetails.notFoundDesc')}</p>
        <Link to="/orders" className="bg-orange-600 text-white px-6 py-2.5 rounded-full text-sm font-semibold">
          {t('orderDetails.myOrderHistory')}
        </Link>
      </div>
    );
  }

  const { order, order_items } = orderData;

  // Compute subtotal before discount/shipping
  const subtotal = order_items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  // Status mapping
  const statusSteps = ['pending', 'processing', 'shipped', 'delivered'];
  const currentStepIdx = statusSteps.indexOf(order.status);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-left">
      {/* Success checkout banner */}
      {justPlaced && (
        <div className="bg-emerald-50 border border-emerald-100 rounded-3xl p-6 mb-8 text-center space-y-3 max-w-2xl mx-auto">
          <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-7 h-7" />
          </div>
          <h2 className="text-xl font-bold text-emerald-950">{(t('orderDetails.thankYou'))}</h2>
          <p className="text-emerald-800 text-sm">
            {t('orderDetails.orderReceivedPre')} <strong>#{order.order_number}</strong> {t('orderDetails.orderReceivedPost')}
          </p>
        </div>
      )}

      {/* Breadcrumbs */}
      <div className="flex items-center space-x-2 text-xs text-slate-400 mb-6">
        <Link to="/orders" className="hover:text-slate-600">{t('orderDetails.breadcrumbOrders')}</Link>
        <ChevronRight className="w-3 h-3" />
        <span className="text-slate-600 font-medium">Order #{order.order_number}</span>
      </div>

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-800">{t('orderDetails.title')}</h1>
          <p className="text-slate-500 text-sm mt-1">
            {t('orderDetails.placedOn')} {new Date(order.created_at).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}
          </p>
        </div>
        <span className="bg-orange-100 text-orange-800 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
          {t('orderDetails.payment')}: {order.payment_status}
        </span>
      </div>

      {/* Shipment progress tracker */}
      {order.status !== 'cancelled' ? (
        <div className="bg-white border border-orange-50/50 rounded-3xl p-6 mb-8">
          <h3 className="font-bold text-slate-800 text-sm mb-6 flex items-center gap-2">
            <Package className="w-5 h-5 text-orange-600" />
            {t('orderDetails.shipmentTracker')}
          </h3>
          <div className="relative flex justify-between items-center max-w-3xl mx-auto py-4">
            
            {/* Line connector */}
            <div className="absolute left-0 right-0 top-[28px] h-1 bg-slate-100 -z-10"></div>
            <div
              className="absolute left-0 top-[28px] h-1 bg-orange-600 transition-all duration-500 -z-10"
              style={{ width: `${(currentStepIdx / 3) * 100}%` }}
            ></div>

            {statusSteps.map((step, idx) => {
              const isActive = idx <= currentStepIdx;
              const isCurrent = idx === currentStepIdx;

              return (
                <div key={step} className="flex flex-col items-center space-y-2 shrink-0">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center border-2 transition-all ${
                      isCurrent
                        ? 'bg-orange-600 border-orange-600 text-white ring-4 ring-orange-100'
                        : isActive
                        ? 'bg-orange-600 border-orange-600 text-white'
                        : 'bg-white border-slate-200 text-slate-400'
                    }`}
                  >
                    {isActive ? <Check className="w-4 h-4" /> : <span className="text-xs font-bold">{idx + 1}</span>}
                  </div>
                  <span className={`text-[10px] font-bold uppercase tracking-wider capitalize ${
                    isCurrent ? 'text-orange-600 font-extrabold' : 'text-slate-500'
                  }`}>
                    {t(`common.status.${step}`)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="bg-red-50 border border-red-100 rounded-3xl p-6 mb-8 flex items-center gap-3 text-red-800">
          <ShieldAlert className="w-6 h-6 shrink-0" />
          <div>
            <p className="font-bold">{t('orderDetails.orderCancelled')}</p>
            <p className="text-xs">{t('orderDetails.orderCancelledDesc')}</p>
          </div>
        </div>
      )}

      {/* Grid: Addresses vs Items */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Side: Items & Billing */}
        <div className="lg:col-span-2 space-y-6">
          {/* Order Items */}
          <div className="bg-white border border-orange-50/50 rounded-2xl p-6">
            <h3 className="font-bold text-slate-800 text-sm mb-4">{t('orderDetails.orderedItems')}</h3>
            <div className="divide-y divide-slate-50">
              {order_items.map((item) => (
                <div key={item.id} className="py-4 first:pt-0 last:pb-0 flex items-center justify-between gap-4">
                  <div className="flex items-center space-x-4 min-w-0">
                    {item.image_url && (
                      <div className="w-14 h-14 rounded-lg overflow-hidden shrink-0 border border-slate-100 bg-slate-50">
                        <img src={getBackendUrl(item.image_url)} alt="" className="w-full h-full object-cover" />
                      </div>
                    )}
                    <div className="min-w-0 text-left">
                      <p className="font-bold text-slate-800 text-sm truncate">{item.product_name}</p>
                      <p className="text-xxs text-slate-400">SKU: {item.product_sku}</p>
                      <p className="text-xs text-slate-500 mt-1">{t('orderDetails.qty')}: {item.quantity} @ ₹{parseFloat(item.price).toFixed(2)}</p>
                    </div>
                  </div>
                  <span className="font-bold text-slate-800 text-sm">
                    ₹{(parseFloat(item.price) * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Delivery & Billing Address */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {order.shipping_address && (
              <div className="bg-white border border-orange-50/50 rounded-2xl p-6">
                <h3 className="font-bold text-slate-800 text-sm mb-3 flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-orange-600" />
                  {t('orderDetails.deliveryAddress')}
                </h3>
                <div className="text-xs text-slate-600 space-y-1">
                  <p className="font-bold text-slate-800">{order.shipping_address.street_address}</p>
                  <p>{order.shipping_address.city}, {order.shipping_address.state} - {order.shipping_address.postal_code}</p>
                  <p>{order.shipping_address.country}</p>
                </div>
              </div>
            )}

            {order.billing_address && (
              <div className="bg-white border border-orange-50/50 rounded-2xl p-6">
                <h3 className="font-bold text-slate-800 text-sm mb-3 flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-orange-600" />
                  {t('orderDetails.billingAddress')}
                </h3>
                <div className="text-xs text-slate-600 space-y-1">
                  <p className="font-bold text-slate-800">{order.billing_address.street_address}</p>
                  <p>{order.billing_address.city}, {order.billing_address.state} - {order.billing_address.postal_code}</p>
                  <p>{order.billing_address.country}</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Totals invoice summary */}
        <div className="lg:col-span-1">
          <div className="bg-white border border-orange-50/50 rounded-2xl p-6 space-y-4">
            <h3 className="font-bold text-slate-800 text-sm pb-3 border-b border-orange-50/65 flex items-center gap-2">
              <Receipt className="w-4.5 h-4.5 text-orange-600" />
              {t('orderDetails.invoiceSummary')}
            </h3>

            <div className="space-y-3.5 text-xs text-slate-600">
              <div className="flex justify-between">
                <span>{t('orderDetails.itemsSubtotal')}</span>
                <span className="font-bold text-slate-800">₹{subtotal.toFixed(2)}</span>
              </div>

              {parseFloat(order.discount_amount) > 0 && (
                <div className="flex justify-between text-green-600 font-medium">
                  <span>{t('orderDetails.discountApplied')}</span>
                  <span>-₹{parseFloat(order.discount_amount).toFixed(2)}</span>
                </div>
              )}

              <div className="flex justify-between">
                <span>{t('orderDetails.shippingFee')}</span>
                <span className="font-bold text-slate-800">
                  {parseFloat(order.shipping_fee) === 0 ? t('common.free') : `₹${parseFloat(order.shipping_fee).toFixed(2)}`}
                </span>
              </div>

              <div className="border-t border-slate-100 pt-3.5 flex justify-between font-bold text-sm text-slate-800">
                <span>{t('orderDetails.totalAmount')}</span>
                <span className="text-orange-600 text-base">₹{parseFloat(order.total_amount).toFixed(2)}</span>
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-100 rounded-xl p-3 text-xxs text-slate-500 mt-6 text-center leading-relaxed">
              <p>{t('orderDetails.returnNoticePre')} <Link to="/return" className="text-orange-600 font-bold hover:underline">{t('orderDetails.returnNoticeLink')}</Link>.</p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
