import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardList, ArrowRight, Package, Calendar, Receipt } from 'lucide-react';
import api from '../utils/api';
import Loader from '../components/Loader';
import { useLocale } from '../context/LocaleContext';

export default function OrderHistory() {
  const { t } = useLocale();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const response = await api.get('/orders');
      setOrders(response.data);
    } catch (err) {
      console.error('Error fetching order history:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Loader fullPage />;

  if (orders.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <div className="bg-white border border-slate-100 rounded-3xl p-12 max-w-lg mx-auto space-y-6">
          <ClipboardList className="w-16 h-16 mx-auto text-slate-300" />
          <h2 className="text-2xl font-bold text-slate-800">{t('orderHistory.noOrders')}</h2>
          <p className="text-slate-500 text-sm">
            {t('orderHistory.noOrdersDescription')}
          </p>
          <Link
            to="/products"
            className="inline-block bg-orange-600 hover:bg-orange-700 text-white font-semibold px-8 py-3 rounded-full text-sm shadow-md"
          >
            {t('orderHistory.startShopping')}
          </Link>
        </div>
      </div>
    );
  }

  // Helper function for status pills
  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'bg-amber-100 text-amber-800';
      case 'processing': return 'bg-blue-100 text-blue-800';
      case 'shipped': return 'bg-indigo-100 text-indigo-800';
      case 'delivered': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-slate-100 text-slate-800';
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-left">
      <h1 className="text-3xl font-extrabold text-slate-800 mb-8 flex items-center gap-2">
        <ClipboardList className="w-7 h-7 text-orange-600" />
        {t('orderHistory.title')}
      </h1>

      <div className="space-y-4">
        {orders.map((order) => (
          <div
            key={order.id}
            className="bg-white border border-orange-50/50 rounded-2xl p-6 hover:shadow-xs transition-shadow flex flex-col md:flex-row md:items-center justify-between gap-6"
          >
            {/* Left side info */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 md:gap-8 flex-1">
              <div>
                <p className="text-slate-400 text-xxs font-bold uppercase tracking-wider mb-1 flex items-center gap-1">
                  <Receipt className="w-3.5 h-3.5 text-slate-400" />
                  {t('orderHistory.orderNumber')}
                </p>
                <p className="font-bold text-slate-800 text-sm">#{order.order_number}</p>
              </div>

              <div>
                <p className="text-slate-400 text-xxs font-bold uppercase tracking-wider mb-1 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  {t('orderHistory.datePlaced')}
                </p>
                <p className="font-semibold text-slate-700 text-sm">
                  {new Date(order.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                </p>
              </div>

              <div>
                <p className="text-slate-400 text-xxs font-bold uppercase tracking-wider mb-1">{t('orderHistory.totalPaid')}</p>
                <p className="font-bold text-orange-600 text-sm">₹{parseFloat(order.total_amount).toFixed(2)}</p>
              </div>

              <div>
                <p className="text-slate-400 text-xxs font-bold uppercase tracking-wider mb-1 flex items-center gap-1">
                  <Package className="w-3.5 h-3.5 text-slate-400" />
                  {t('orderHistory.shipmentStatus')}
                </p>
                <span className={`inline-block text-xxs font-bold px-2.5 py-0.5 rounded-full capitalize ${getStatusColor(order.status)}`}>
                  {t(`common.status.${order.status}`)}
                </span>
              </div>
            </div>

            {/* View Details CTA */}
            <Link
              to={`/orders/${order.order_number}`}
              className="bg-orange-50 hover:bg-orange-100 text-orange-700 font-bold text-xs px-5 py-2.5 rounded-full flex items-center justify-center gap-1 transition-colors shrink-0"
            >
              <span>{t('orderHistory.viewDetails')}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
