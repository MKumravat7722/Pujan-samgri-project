import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { CreditCard, Truck, MapPin, Plus, CheckCircle2, ChevronRight, AlertCircle } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useLocale } from '../context/LocaleContext';
import api from '../utils/api';
import Loader from '../components/Loader';

export default function Checkout() {
  const { t } = useLocale();
  const { cart, cartSubtotal, cartItemCount, clearCart } = useCart();
  const location = useLocation();
  const navigate = useNavigate();

  // Load state from Cart.jsx (coupon details)
  const couponCode = location.state?.couponCode || null;
  const discountAmount = location.state?.discountAmount || 0.0;

  const [addresses, setAddresses] = useState([]);
  const [selectedShippingId, setSelectedShippingId] = useState(null);
  const [selectedBillingId, setSelectedBillingId] = useState(null);

  // Address creation form state
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [newStreet, setNewStreet] = useState('');
  const [newCity, setNewCity] = useState('');
  const [newState, setNewState] = useState('');
  const [newZip, setNewZip] = useState('');
  const [newCountry, setNewCountry] = useState('India');
  const [newType, setNewType] = useState('shipping');
  const [newDefault, setNewDefault] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('cod'); // temporarily fixed to COD
  const [placingOrder, setPlacingOrder] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const shippingFee = cartSubtotal > 500.0 ? 0.0 : 50.0;
  const totalAmount = Math.max(0.0, cartSubtotal - discountAmount + shippingFee);

  useEffect(() => {
    if (cartItemCount === 0) {
      navigate('/cart');
      return;
    }
    fetchAddresses();
  }, []);

  const fetchAddresses = async () => {
    setLoading(true);
    try {
      const response = await api.get('/addresses');
      setAddresses(response.data);
      
      // Auto select default address
      const defaultAddr = response.data.find(addr => addr.is_default);
      if (defaultAddr) {
        setSelectedShippingId(defaultAddr.id);
        setSelectedBillingId(defaultAddr.id);
      } else if (response.data.length > 0) {
        setSelectedShippingId(response.data[0].id);
        setSelectedBillingId(response.data[0].id);
      }
    } catch (err) {
      console.error('Error fetching addresses:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const response = await api.post('/addresses', {
        street_address: newStreet,
        city: newCity,
        state: newState,
        postal_code: newZip,
        country: newCountry,
        address_type: newType,
        is_default: newDefault
      });
      
      setAddresses([...addresses, response.data]);
      setSelectedShippingId(response.data.id);
      setSelectedBillingId(response.data.id);
      
      // Clear form
      setShowAddressForm(false);
      setNewStreet('');
      setNewCity('');
      setNewState('');
      setNewZip('');
      setNewDefault(false);
    } catch (err) {
      setError(err.response?.data?.errors?.join(', ') || 'Failed to add address');
    }
  };

  const handlePlaceOrder = async () => {
    if (!selectedShippingId) {
      setError('Please select or add a shipping address.');
      return;
    }

    setPlacingOrder(true);
    setError('');

    try {
      const response = await api.post('/orders', {
        shipping_address_id: selectedShippingId,
        billing_address_id: selectedBillingId || selectedShippingId,
        coupon_code: couponCode,
        // temporary: payment_method is forced to COD while online payments are disabled
        payment_method: 'cod'
      });

      // Clear local cart state
      clearCart();

      // Redirect to success
      navigate(`/orders/${response.data.order_number || response.data.order.id}`, {
        state: { orderPlaced: true }
      });
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to place order. Out of stock or invalid data.');
    } finally {
      setPlacingOrder(false);
    }
  };

  if (loading) return <Loader fullPage />;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-left">
      {/* Breadcrumbs */}
      <div className="flex items-center space-x-2 text-xs text-slate-400 mb-6">
        <Link to="/cart" className="hover:text-slate-600">{t('checkout.breadcrumbCart')}</Link>
        <ChevronRight className="w-3 h-3" />
        <span className="text-slate-600 font-medium">{t('checkout.breadcrumbCheckout')}</span>
      </div>

      <h1 className="text-3xl font-extrabold text-slate-800 mb-4">{t('checkout.heading')}</h1>
      <div className="bg-orange-50 text-orange-800 p-4 rounded-2xl border border-orange-200 mb-8 break-words leading-6 text-sm sm:text-base">
        <p className="font-semibold mb-1">{t('checkout.codNoticeTitle')}</p>
        <p>{t('checkout.codNoticeDescription')}</p>
      </div>

      {error && (
        <div className="bg-red-50 text-red-700 text-sm p-4 rounded-xl border border-red-100 flex items-start gap-3 mb-6">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Shipping & Payment forms */}
        <div className="lg:col-span-2 space-y-6">
          {/* Shipping Address Selection */}
          <div className="bg-white border border-orange-50/50 rounded-2xl p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-slate-800 text-base flex items-center gap-2">
                <MapPin className="w-5 h-5 text-orange-600" />
                  {t('checkout.shippingAddress')}
              </h3>
              <button
                onClick={() => setShowAddressForm(!showAddressForm)}
                className="text-xs font-bold text-orange-600 hover:text-orange-700 flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-4 h-4" /> {t('checkout.addAddress')}
              </button>
            </div>

            {/* Address Form inline */}
            {showAddressForm && (
              <form onSubmit={handleAddAddress} className="bg-slate-50 border border-slate-100 rounded-xl p-4 mb-4 space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block font-semibold mb-1 text-slate-600">{t('checkout.streetAddress')}</label>
                    <input
                      type="text"
                      required
                        placeholder={t('checkout.streetAddressPlaceholder')}
                      className="w-full p-2 border border-slate-200 rounded-lg text-xs"
                      value={newStreet}
                      onChange={(e) => setNewStreet(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1 text-slate-600">{t('checkout.city')}</label>
                    <input
                      type="text"
                      required
                        placeholder={t('checkout.cityPlaceholder')}
                      className="w-full p-2 border border-slate-200 rounded-lg text-xs"
                      value={newCity}
                      onChange={(e) => setNewCity(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1 text-slate-600">{t('checkout.state')}</label>
                    <input
                      type="text"
                      required
                        placeholder={t('checkout.statePlaceholder')}
                      className="w-full p-2 border border-slate-200 rounded-lg text-xs"
                      value={newState}
                      onChange={(e) => setNewState(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1 text-slate-600">{t('checkout.postalCode')}</label>
                    <input
                      type="text"
                      required
                        placeholder={t('checkout.postalCodePlaceholder')}
                      className="w-full p-2 border border-slate-200 rounded-lg text-xs"
                      value={newZip}
                      onChange={(e) => setNewZip(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1 text-slate-600">{t('checkout.country')}</label>
                    <input
                      type="text"
                      required
                      className="w-full p-2 border border-slate-200 rounded-lg text-xs bg-slate-100"
                      value={newCountry}
                      disabled
                    />
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="isDefault"
                    checked={newDefault}
                    onChange={(e) => setNewDefault(e.target.checked)}
                    className="rounded text-orange-600 focus:ring-orange-500"
                  />
                  <label htmlFor="isDefault" className="text-slate-600 font-semibold cursor-pointer">
                    {t('checkout.setAsDefault')}
                  </label>
                </div>

                <div className="flex justify-end space-x-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowAddressForm(false)}
                    className="px-3 py-1.5 border border-slate-200 rounded-lg font-bold text-slate-500 cursor-pointer"
                  >
                    {t('checkout.cancel')}
                  </button>
                  <button
                    type="submit"
                    className="px-3 py-1.5 bg-orange-600 text-white rounded-lg font-bold hover:bg-orange-700 cursor-pointer"
                  >
                    {t('checkout.saveAddress')}
                  </button>
                </div>
              </form>
            )}

            {/* Address List */}
            {addresses.length === 0 ? (
              <p className="text-sm text-slate-500 bg-slate-50 p-4 rounded-xl text-center border border-dashed border-slate-200">
                {t('checkout.noAddressFound')}
              </p>
            ) : (
              <div className="space-y-3">
                {addresses.map((addr) => (
                  <label
                    key={addr.id}
                    className={`flex items-start p-4 border rounded-xl cursor-pointer transition-colors ${
                      selectedShippingId === addr.id
                        ? 'border-orange-500 bg-orange-50/20'
                        : 'border-slate-100 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <input
                      type="radio"
                      name="shippingAddress"
                      className="mt-1 text-orange-600 focus:ring-orange-500"
                      checked={selectedShippingId === addr.id}
                      onChange={() => setSelectedShippingId(addr.id)}
                    />
                    <div className="ml-3 text-xs text-slate-600">
                      <p className="font-bold text-slate-800">{addr.street_address}</p>
                      <p>{addr.city}, {addr.state} - {addr.postal_code}</p>
                      <p>{addr.country}</p>
                      {addr.is_default && (
                        <span className="inline-block bg-orange-100 text-orange-800 text-[10px] font-bold px-1.5 py-0.5 rounded mt-1.5">
                            {t('checkout.default')}
                        </span>
                      )}
                    </div>
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Payment Method Selector */}
          {/* Online payment options are temporarily disabled; only COD is available. */}
          <div className="bg-white border border-orange-50/50 rounded-2xl p-6">
            <h3 className="font-bold text-slate-800 text-base flex items-center gap-2 mb-4">
              <CreditCard className="w-5 h-5 text-orange-600" />
              {t('checkout.paymentMethod')}
            </h3>
            <div className="bg-orange-50 border border-orange-200 rounded-2xl p-4 text-slate-800 text-sm">
              <p className="font-bold mb-2">{t('checkout.paymentMethod')}</p>
              <p className="mb-1">{t('checkout.codOnlyNotice')}</p>
              <p className="text-slate-600">{t('checkout.codDescription')}</p>
            </div>

            {/*
              Temporarily hiding online payment choices while COD is the only available option.
              Restore the payment option UI below when online payments are re-enabled.
            */}
            {/*
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label
                  className={`flex items-center p-4 border rounded-xl cursor-pointer transition-colors ${
                    paymentMethod === 'cod' ? 'border-orange-500 bg-orange-50/20' : 'border-slate-100 hover:bg-slate-50'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === 'cod'}
                    onChange={() => setPaymentMethod('cod')}
                    className="text-orange-600 focus:ring-orange-500"
                  />
                  <div className="ml-3 text-left">
                    <p className="font-bold text-slate-800 text-xs">Cash on Delivery (COD)</p>
                    <p className="text-xxs text-slate-500">Pay cash upon delivery</p>
                  </div>
                </label>

                <label
                  className={`flex items-center p-4 border rounded-xl cursor-pointer transition-colors ${
                    paymentMethod === 'card' ? 'border-orange-500 bg-orange-50/20' : 'border-slate-100 hover:bg-slate-50'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === 'card'}
                    onChange={() => setPaymentMethod('card')}
                    className="text-orange-600 focus:ring-orange-500"
                  />
                  <div className="ml-3 text-left">
                    <p className="font-bold text-slate-800 text-xs">Card / UPI Payment</p>
                    <p className="text-xxs text-slate-500">Simulate online cards payment</p>
                  </div>
                </label>
              </div>

              {paymentMethod === 'card' && (
                <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 mt-4 space-y-3 text-xs">
                  <p className="text-slate-500 mb-2 font-medium">Card Simulation</p>
                  <div>
                    <label className="block text-slate-500 mb-1">Card Number</label>
                    <input
                      type="text"
                      placeholder="4242 4242 4242 4242"
                      className="w-full p-2 border border-slate-200 rounded-lg text-xs"
                      defaultValue="4242424242424242"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-slate-500 mb-1">Expiry Date</label>
                      <input
                        type="text"
                        placeholder="MM/YY"
                        className="w-full p-2 border border-slate-200 rounded-lg text-xs"
                        defaultValue="12/28"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-500 mb-1">CVV</label>
                      <input
                        type="password"
                        placeholder="***"
                        className="w-full p-2 border border-slate-200 rounded-lg text-xs"
                        defaultValue="123"
                      />
                    </div>
                  </div>
                </div>
              )}
            */}
          </div>
        </div>

        {/* Right column: Order Items & Pricing Details */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white border border-orange-50/50 rounded-2xl p-6">
            <h3 className="font-bold text-slate-800 text-sm pb-3 border-b border-orange-50/65">{t('cart.orderSummary')}</h3>
            <div className="divide-y divide-slate-50 max-h-[220px] overflow-y-auto pr-2 mb-4">
              {cart.map((item) => (
                <div key={item.id} className="py-3 flex justify-between items-center text-xs">
                  <div className="min-w-0 pr-4 text-left">
                    <p className="font-bold text-slate-800 truncate">{item.product.name}</p>
                    <p className="text-slate-400">{t('cart.itemsLabel')}: {item.quantity}</p>
                  </div>
                  <span className="font-bold text-slate-700">₹{(item.product.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>

            <div className="space-y-3.5 text-xs text-slate-600 border-t border-slate-100 pt-4">
              <div className="flex justify-between">
                <span>{t('checkout.subtotal')}</span>
                <span className="font-bold text-slate-800">₹{cartSubtotal.toFixed(2)}</span>
              </div>

              {discountAmount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>{t('cart.couponDiscount')} ({couponCode})</span>
                  <span>-₹{discountAmount.toFixed(2)}</span>
                </div>
              )}

              <div className="flex justify-between">
                <span>{t('checkout.shippingFee')}</span>
                <span className="font-bold text-slate-800">
                  {shippingFee === 0 ? t('common.free') : `₹${shippingFee.toFixed(2)}`}
                </span>
              </div>

              <div className="border-t border-slate-100 pt-3.5 flex justify-between font-bold text-sm text-slate-800">
                <span>{t('checkout.grandTotal')}</span>
                <span className="text-orange-600 text-base">₹{totalAmount.toFixed(2)}</span>
              </div>
            </div>

            <button
              onClick={handlePlaceOrder}
              disabled={placingOrder || addresses.length === 0}
              className="w-full bg-orange-600 hover:bg-orange-700 text-white font-bold py-3.5 rounded-full text-sm mt-6 flex items-center justify-center space-x-2 shadow-md transition-all hover:scale-[1.01] disabled:opacity-50 cursor-pointer"
            >
              <span>{placingOrder ? t('common.processing') : t('checkout.placeOrder')}</span>
            </button>
            <p className="mt-3 text-center text-xs text-orange-700 sm:text-sm">{t('checkout.codOnlyNote')}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
