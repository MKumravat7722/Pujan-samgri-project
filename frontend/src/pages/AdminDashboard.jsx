import React, { useEffect, useState } from 'react';
import { LayoutDashboard, ShoppingCart, List, Tag, Users, AlertCircle, Edit, Trash2, Check, RefreshCw } from 'lucide-react';
import api, { getBackendUrl } from '../utils/api';
import Loader from '../components/Loader';

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Resources lists
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [coupons, setCoupons] = useState([]);

  // Modals / forms state
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProductId, setEditingProductId] = useState(null);
  const [pName, setPName] = useState('');
  const [pDesc, setPDesc] = useState('');
  const [pPrice, setPPrice] = useState('');
  const [pComparePrice, setPComparePrice] = useState('');
  const [pSku, setPSku] = useState('');
  const [pStock, setPStock] = useState('');
  const [pCatId, setPCatId] = useState('');
  const [pFeatured, setPFeatured] = useState(false);
  const [pBestSelling, setPBestSelling] = useState(false);
  const [pStatus, setPStatus] = useState('active');
  const [pImages, setPImages] = useState([]);
  const [pExistingImageUrls, setPExistingImageUrls] = useState([]);
  const [clearImages, setClearImages] = useState(false);

  // Coupon form state
  const [showCouponForm, setShowCouponForm] = useState(false);
  const [editingCouponId, setEditingCouponId] = useState(null);
  const [cCode, setCCode] = useState('');
  const [cType, setCType] = useState('percentage');
  const [cValue, setCValue] = useState('');
  const [cLimit, setCLimit] = useState('');
  const [cActive, setCActive] = useState(true);

  // Selected Order Modal
  const [selectedOrder, setSelectedOrder] = useState(null);

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get('/admin/dashboard');
      setDashboardData(response.data);
    } catch (err) {
      setError('Failed to load dashboard statistics.');
    } finally {
      setLoading(false);
    }
  };

  const loadProducts = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/products');
      setProducts(res.data);
      const catRes = await api.get('/categories');
      // Flatten subcategories for selector
      const flatCats = [];
      catRes.data.forEach(c => {
        flatCats.push(c);
        if (c.subcategories) flatCats.push(...c.subcategories);
      });
      setCategories(flatCats);
    } catch {
      setError('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  const loadOrders = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/orders');
      setOrders(res.data);
    } catch {
      setError('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const loadCoupons = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/coupons');
      setCoupons(res.data);
    } catch {
      setError('Failed to load coupons');
    } finally {
      setLoading(false);
    }
  };

  const loadUsers = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/users');
      setUsers(res.data);
    } catch {
      setError('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  // Switch tab triggers
  const handleTabChange = (tabName) => {
    setActiveTab(tabName);
    setError('');
    if (tabName === 'dashboard') fetchDashboardStats();
    if (tabName === 'products') loadProducts();
    if (tabName === 'orders') loadOrders();
    if (tabName === 'coupons') loadCoupons();
    if (tabName === 'users') loadUsers();
  };

  // Product CRUD Handlers
  const handleSaveProduct = async (e) => {
    e.preventDefault();
    try {
      const formData = new FormData();
      formData.append('name', pName);
      formData.append('description', pDesc);
      formData.append('price', parseFloat(pPrice));
      if (pComparePrice) {
        formData.append('compare_at_price', parseFloat(pComparePrice));
      } else {
        formData.append('compare_at_price', '');
      }
      formData.append('sku', pSku);
      formData.append('inventory_quantity', parseInt(pStock));
      formData.append('category_id', pCatId);
      formData.append('featured', pFeatured);
      formData.append('best_selling', pBestSelling);
      formData.append('status', pStatus);

      if (editingProductId) {
        formData.append('clear_images', clearImages);
      }

      if (pImages && pImages.length > 0) {
        for (let i = 0; i < pImages.length; i++) {
          formData.append('images', pImages[i]);
        }
      }

      if (editingProductId) {
        await api.put(`/admin/products/${editingProductId}`, formData);
      } else {
        await api.post('/admin/products', formData);
      }

      setShowProductForm(false);
      resetProductForm();
      loadProducts();
    } catch (err) {
      console.error('Product save error:', err);
      const errorMsg = err.response?.data?.errors?.join(', ') || 
                       err.response?.data?.error ||
                       err.message ||
                       'Failed to save product';
      alert(`Error: ${errorMsg}`);
      setError(errorMsg);
    }
  };

  const handleEditProductClick = (p) => {
    setEditingProductId(p.id);
    setPName(p.name);
    setPDesc(p.description);
    setPPrice(p.price);
    setPComparePrice(p.compare_at_price || '');
    setPSku(p.sku);
    setPStock(p.inventory_quantity);
    setPCatId(p.category_id || '');
    setPFeatured(p.featured);
    setPBestSelling(p.best_selling);
    setPStatus(p.status);
    setPImages([]);
    setPExistingImageUrls(p.image_urls || []);
    setClearImages(false);
    setShowProductForm(true);
  };

  const handleDeleteProduct = async (pId) => {
    if (!window.confirm('Delete this product permanently?')) return;
    try {
      await api.delete(`/admin/products/${pId}`);
      loadProducts();
    } catch (err) {
      const errorMsg = err.response?.data?.errors?.join(', ') ||
        err.response?.data?.error ||
        err.message ||
        'Could not delete product';
      alert(errorMsg);
    }
  };

  const resetProductForm = () => {
    setEditingProductId(null);
    setPName('');
    setPDesc('');
    setPPrice('');
    setPComparePrice('');
    setPSku('');
    setPStock('');
    setPCatId('');
    setPFeatured(false);
    setPBestSelling(false);
    setPStatus('active');
    setPImages([]);
    setPExistingImageUrls([]);
    setClearImages(false);
  };

  // Coupon CRUD Handlers
  const handleSaveCoupon = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        code: cCode,
        discount_type: cType,
        discount_value: parseFloat(cValue),
        usage_limit: cLimit ? parseInt(cLimit) : null,
        active: cActive,
        start_date: new Date(),
        end_date: new Date(Date.now() + 365*24*60*60*1000) // 1 year validation
      };

      if (editingCouponId) {
        await api.put(`/admin/coupons/${editingCouponId}`, payload);
      } else {
        await api.post('/admin/coupons', payload);
      }

      setShowCouponForm(false);
      resetCouponForm();
      loadCoupons();
    } catch (err) {
      alert(err.response?.data?.errors?.join(', ') || 'Failed to save coupon');
    }
  };

  const handleEditCouponClick = (c) => {
    setEditingCouponId(c.id);
    setCCode(c.code);
    setCType(c.discount_type);
    setCValue(c.discount_value);
    setCLimit(c.usage_limit || '');
    setCActive(c.active);
    setShowCouponForm(true);
  };

  const handleDeleteCoupon = async (cId) => {
    if (!window.confirm('Delete this coupon?')) return;
    try {
      await api.delete(`/admin/coupons/${cId}`);
      loadCoupons();
    } catch {
      alert('Could not delete coupon');
    }
  };

  const resetCouponForm = () => {
    setEditingCouponId(null);
    setCCode('');
    setCType('percentage');
    setCValue('');
    setCLimit('');
    setCActive(true);
  };

  // Order Status Updates
  const handleUpdateOrderStatus = async (orderId, status) => {
    try {
      await api.put(`/admin/orders/${orderId}`, { status });
      loadOrders();
      if (selectedOrder && selectedOrder.order.id === orderId) {
        // Refresh details modal
        const detailRes = await api.get(`/admin/orders/${orderId}`);
        setSelectedOrder(detailRes.data);
      }
    } catch {
      alert('Failed to update status');
    }
  };

  const handleUpdatePaymentStatus = async (orderId, payment_status) => {
    try {
      await api.put(`/admin/orders/${orderId}`, { payment_status });
      loadOrders();
      if (selectedOrder && selectedOrder.order.id === orderId) {
        const detailRes = await api.get(`/admin/orders/${orderId}`);
        setSelectedOrder(detailRes.data);
      }
    } catch {
      alert('Failed to update payment status');
    }
  };

  const handleViewOrder = async (orderId) => {
    try {
      const res = await api.get(`/admin/orders/${orderId}`);
      setSelectedOrder(res.data);
    } catch {
      alert('Could not load order details');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-left">
      <div className="flex justify-between items-center mb-8 border-b border-orange-50/50 pb-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-800">Admin Control Center</h1>
          <p className="text-slate-500 text-sm mt-1">Manage products, process shipments, and view reports</p>
        </div>
        <button
          onClick={() => handleTabChange(activeTab)}
          className="p-2 border border-slate-200 hover:bg-slate-50 rounded-xl cursor-pointer"
          title="Refresh Current View"
        >
          <RefreshCw className="w-5 h-5 text-slate-500" />
        </button>
      </div>

      {error && (
        <div className="bg-red-50 text-red-700 text-xs p-4 rounded-xl border border-red-100 flex items-center gap-2 mb-6">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Tabs navigation */}
      <div className="flex overflow-x-auto pb-2 -mx-4 px-4 sm:mx-0 sm:px-0 sm:grid sm:grid-cols-5 gap-2.5 mb-8 scrollbar-none shrink-0">
        <button
          onClick={() => handleTabChange('dashboard')}
          className={`flex items-center justify-center gap-2 py-3 px-4 rounded-2xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
            activeTab === 'dashboard' ? 'bg-orange-600 text-white shadow-md' : 'bg-white border border-orange-50/50 text-slate-600 hover:bg-slate-50'
          }`}
        >
          <LayoutDashboard className="w-4.5 h-4.5" /> Dashboard
        </button>
        <button
          onClick={() => handleTabChange('products')}
          className={`flex items-center justify-center gap-2 py-3 px-4 rounded-2xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
            activeTab === 'products' ? 'bg-orange-600 text-white shadow-md' : 'bg-white border border-orange-50/50 text-slate-600 hover:bg-slate-50'
          }`}
        >
          <List className="w-4.5 h-4.5" /> Products
        </button>
        <button
          onClick={() => handleTabChange('orders')}
          className={`flex items-center justify-center gap-2 py-3 px-4 rounded-2xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
            activeTab === 'orders' ? 'bg-orange-600 text-white shadow-md' : 'bg-white border border-orange-50/50 text-slate-600 hover:bg-slate-50'
          }`}
        >
          <ShoppingCart className="w-4.5 h-4.5" /> Orders
        </button>
        <button
          onClick={() => handleTabChange('coupons')}
          className={`flex items-center justify-center gap-2 py-3 px-4 rounded-2xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
            activeTab === 'coupons' ? 'bg-orange-600 text-white shadow-md' : 'bg-white border border-orange-50/50 text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Tag className="w-4.5 h-4.5" /> Coupons
        </button>
        <button
          onClick={() => handleTabChange('users')}
          className={`flex items-center justify-center gap-2 py-3 px-4 rounded-2xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
            activeTab === 'users' ? 'bg-orange-600 text-white shadow-md' : 'bg-white border border-orange-50/50 text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Users className="w-4.5 h-4.5" /> Customers
        </button>
      </div>

      {loading ? (
        <Loader />
      ) : (
        <>
          {/* TAB 1: DASHBOARD STATS */}
          {activeTab === 'dashboard' && dashboardData && (
            <div className="space-y-8">
              {/* Stat boxes */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                <div className="bg-white border border-orange-50/50 p-6 rounded-3xl text-left shadow-xs">
                  <p className="text-slate-400 text-xxs font-bold uppercase tracking-wider mb-1">Total Sales</p>
                  <p className="text-2xl font-black text-orange-600">₹{parseFloat(dashboardData.stats.total_sales).toFixed(2)}</p>
                </div>
                <div className="bg-white border border-orange-50/50 p-6 rounded-3xl text-left shadow-xs">
                  <p className="text-slate-400 text-xxs font-bold uppercase tracking-wider mb-1">Total Orders</p>
                  <p className="text-2xl font-black text-slate-800">{dashboardData.stats.total_orders}</p>
                </div>
                <div className="bg-white border border-orange-50/50 p-6 rounded-3xl text-left shadow-xs">
                  <p className="text-slate-400 text-xxs font-bold uppercase tracking-wider mb-1">Total Customers</p>
                  <p className="text-2xl font-black text-slate-800">{dashboardData.stats.total_customers}</p>
                </div>
                <div className="bg-white border border-orange-50/50 p-6 rounded-3xl text-left shadow-xs">
                  <p className="text-slate-400 text-xxs font-bold uppercase tracking-wider mb-1">Products Listed</p>
                  <p className="text-2xl font-black text-slate-800">{dashboardData.stats.total_products}</p>
                </div>
              </div>

              {/* Warnings and recent logs */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Low stock alerts */}
                <div className="bg-white border border-orange-50/50 rounded-3xl p-6 shadow-xs">
                  <h3 className="font-bold text-slate-800 text-sm mb-4 flex items-center gap-1.5 text-amber-600">
                    <AlertCircle className="w-4.5 h-4.5" /> Low Stock Alerts (Stock &le; 5)
                  </h3>
                  {dashboardData.low_stock_products.length === 0 ? (
                    <p className="text-slate-400 text-xs py-8 text-center">All products are healthy in stock.</p>
                  ) : (
                    <div className="divide-y divide-slate-50">
                      {dashboardData.low_stock_products.map((p) => (
                        <div key={p.id} className="py-3 flex justify-between items-center text-xs">
                          <span className="font-semibold text-slate-700">{p.name}</span>
                          <span className="bg-red-50 text-red-600 font-bold px-2 py-0.5 rounded-full">
                            {p.inventory_quantity} Left
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Recent Orders log */}
                <div className="bg-white border border-orange-50/50 rounded-3xl p-6 shadow-xs">
                  <h3 className="font-bold text-slate-800 text-sm mb-4">Recent Orders</h3>
                  {dashboardData.recent_orders.length === 0 ? (
                    <p className="text-slate-400 text-xs py-8 text-center">No orders logged yet.</p>
                  ) : (
                    <div className="divide-y divide-slate-50">
                      {dashboardData.recent_orders.map((o) => (
                        <div key={o.id} className="py-3 flex justify-between items-center text-xs">
                          <div className="text-left">
                            <span className="font-bold text-slate-700">#{o.order_number}</span>
                            <p className="text-slate-400 text-xxs mt-0.5">{o.customer_name} • {o.item_count} items</p>
                          </div>
                          <span className="font-bold text-orange-600">₹{parseFloat(o.total_amount).toFixed(2)}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: PRODUCTS CRUD */}
          {activeTab === 'products' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center bg-white border border-orange-50/50 p-4 rounded-2xl">
                <span className="text-slate-700 font-bold text-sm">Product Inventory Catalog</span>
                <button
                  onClick={() => {
                    resetProductForm();
                    setShowProductForm(true);
                  }}
                  className="bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs px-4 py-2 rounded-xl cursor-pointer"
                >
                  Create Product
                </button>
              </div>

              {/* Product Creation Form Overlay/Inline */}
              {showProductForm && (
                <form onSubmit={handleSaveProduct} className="bg-white border border-orange-100 rounded-3xl p-6 space-y-4 text-xs max-w-2xl">
                  <h3 className="font-bold text-slate-800 text-sm mb-2">
                    {editingProductId ? 'Edit Product Fields' : 'Add New Product'}
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-slate-500 mb-1 font-semibold">Product Name</label>
                      <input
                        type="text"
                        required
                        className="w-full p-2 border border-slate-200 rounded-lg text-xs"
                        value={pName}
                        onChange={(e) => setPName(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="block text-slate-500 mb-1 font-semibold">SKU Code</label>
                      <input
                        type="text"
                        required
                        className="w-full p-2 border border-slate-200 rounded-lg text-xs"
                        value={pSku}
                        onChange={(e) => setPSku(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="block text-slate-500 mb-1 font-semibold">Price (₹)</label>
                      <input
                        type="number"
                        step="0.01"
                        required
                        className="w-full p-2 border border-slate-200 rounded-lg text-xs"
                        value={pPrice}
                        onChange={(e) => setPPrice(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="block text-slate-500 mb-1 font-semibold">Compare Price (₹)</label>
                      <input
                        type="number"
                        step="0.01"
                        placeholder="Optional comparison price"
                        className="w-full p-2 border border-slate-200 rounded-lg text-xs"
                        value={pComparePrice}
                        onChange={(e) => setPComparePrice(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="block text-slate-500 mb-1 font-semibold">Stock Quantity</label>
                      <input
                        type="number"
                        required
                        className="w-full p-2 border border-slate-200 rounded-lg text-xs"
                        value={pStock}
                        onChange={(e) => setPStock(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="block text-slate-500 mb-1 font-semibold">Category</label>
                      <select
                        required
                        className="w-full p-2 border border-slate-200 rounded-lg text-xs bg-white"
                        value={pCatId}
                        onChange={(e) => setPCatId(e.target.value)}
                      >
                        <option value="">Select category...</option>
                        {categories.map((c) => (
                          <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-slate-500 mb-1 font-semibold">Description</label>
                    <textarea
                      rows={3}
                      className="w-full p-2 border border-slate-200 rounded-lg text-xs"
                      value={pDesc}
                      onChange={(e) => setPDesc(e.target.value)}
                    />
                  </div>

                  <div className="border-t border-slate-100 pt-3">
                    <label className="block text-slate-700 font-bold text-xs mb-2">Product Images</label>
                    
                    {/* Existing Images */}
                    {editingProductId && pExistingImageUrls && pExistingImageUrls.length > 0 && (
                      <div className="mb-3 bg-slate-50 p-3 rounded-2xl border border-slate-100">
                        <p className="text-slate-500 font-semibold mb-2 text-xxs">Current Images:</p>
                        <div className="flex flex-wrap gap-2 mb-2">
                          {pExistingImageUrls.map((url, idx) => (
                            <div key={idx} className="relative group w-14 h-14 rounded-xl overflow-hidden border border-slate-200 bg-white">
                              <img
                                src={getBackendUrl(url)}
                                alt={`Existing ${idx}`}
                                className="w-full h-full object-cover"
                              />
                            </div>
                          ))}
                        </div>
                        <label className="flex items-center space-x-2 text-xxs font-bold text-red-600 cursor-pointer hover:text-red-700">
                          <input
                            type="checkbox"
                            checked={clearImages}
                            onChange={(e) => setClearImages(e.target.checked)}
                            className="rounded text-red-600 focus:ring-red-500"
                          />
                          <span>Delete all current images upon save</span>
                        </label>
                      </div>
                    )}

                    {/* Upload New Images */}
                    <div className="flex flex-col space-y-2">
                      <div className="flex items-center space-x-2">
                        <label className="bg-orange-50 hover:bg-orange-100 text-orange-700 border border-orange-200 font-bold text-xxs px-3 py-1.5 rounded-xl cursor-pointer transition-colors">
                          Choose Image Files
                          <input
                            type="file"
                            multiple
                            accept="image/*"
                            onChange={(e) => setPImages(Array.from(e.target.files))}
                            className="hidden"
                          />
                        </label>
                        <span className="text-slate-500 text-xxs">
                          {pImages.length > 0 ? `${pImages.length} files selected` : 'No files chosen'}
                        </span>
                      </div>
                      {pImages.length > 0 && (
                        <div className="bg-slate-50/50 p-2 rounded-xl border border-slate-100 text-xxs text-slate-600 space-y-1">
                          <p className="font-bold text-slate-700 text-xxs">Selected Files for Upload:</p>
                          <ul className="list-disc pl-4 space-y-0.5">
                            {pImages.map((file, idx) => (
                              <li key={idx} className="truncate max-w-xs">{file.name} ({(file.size / 1024).toFixed(1)} KB)</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-4 items-center pt-2">
                    <label className="flex items-center space-x-2 text-xs font-semibold text-slate-600 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={pFeatured}
                        onChange={(e) => setPFeatured(e.target.checked)}
                      />
                      <span>Featured Pick</span>
                    </label>
                    <label className="flex items-center space-x-2 text-xs font-semibold text-slate-600 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={pBestSelling}
                        onChange={(e) => setPBestSelling(e.target.checked)}
                      />
                      <span>Best Seller</span>
                    </label>
                    <div>
                      <label className="inline-block text-slate-500 font-semibold mr-2">Status:</label>
                      <select
                        value={pStatus}
                        onChange={(e) => setPStatus(e.target.value)}
                        className="p-1 border border-slate-200 rounded-md bg-white"
                      >
                        <option value="active">Active</option>
                        <option value="draft">Draft</option>
                        <option value="out_of_stock">Out of Stock</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex justify-end space-x-2 pt-2 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => {
                        setShowProductForm(false);
                        resetProductForm();
                      }}
                      className="px-4 py-2 border border-slate-200 rounded-lg font-bold text-slate-500 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 bg-orange-600 text-white rounded-lg font-bold hover:bg-orange-700 cursor-pointer"
                    >
                      Save Product
                    </button>
                  </div>
                </form>
              )}

              {/* Products Mobile Cards */}
              <div className="md:hidden space-y-4">
                {products.map((p) => (
                  <div key={p.id} className="bg-white border border-orange-50/50 rounded-2xl p-4 shadow-xs">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        {p.image_urls && p.image_urls.length > 0 ? (
                          <img
                            src={getBackendUrl(p.image_urls[0])}
                            alt={p.name}
                            className="w-12 h-12 object-cover rounded-xl border border-slate-100 shrink-0"
                          />
                        ) : (
                          <div className="w-12 h-12 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400 text-[10px] font-medium border border-dashed border-slate-200 shrink-0">
                            No Img
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="font-bold text-slate-800 text-sm truncate">{p.name}</p>
                          <p className="text-xxs text-slate-400 font-mono truncate">SKU: {p.sku}</p>
                        </div>
                      </div>
                      <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                        p.status === 'active' ? 'bg-green-50 text-green-700' : 'bg-slate-100 text-slate-500'
                      }`}>
                        {p.status}
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 mt-4 text-center">
                      <div className="bg-slate-50 rounded-xl py-2">
                        <p className="text-[10px] text-slate-400 uppercase tracking-wider">Category</p>
                        <p className="text-xs font-semibold text-slate-700 mt-1 truncate">{p.category_name || 'General'}</p>
                      </div>
                      <div className="bg-slate-50 rounded-xl py-2">
                        <p className="text-[10px] text-slate-400 uppercase tracking-wider">Price</p>
                        <p className="text-xs font-semibold text-orange-600 mt-1">₹{parseFloat(p.price).toFixed(2)}</p>
                      </div>
                      <div className="bg-slate-50 rounded-xl py-2">
                        <p className="text-[10px] text-slate-400 uppercase tracking-wider">Stock</p>
                        <p className="text-xs font-semibold text-slate-700 mt-1">{p.inventory_quantity}</p>
                      </div>
                    </div>

                    <div className="flex justify-end gap-2 mt-4">
                      <button
                        onClick={() => handleEditProductClick(p)}
                        className="px-3 py-2 text-xs font-bold text-orange-700 bg-orange-50 rounded-xl cursor-pointer flex items-center gap-1"
                      >
                        <Edit className="w-3.5 h-3.5" />
                        Edit
                      </button>
                      <button
                        onClick={() => handleDeleteProduct(p.id)}
                        className="px-3 py-2 text-xs font-bold text-red-600 bg-red-50 rounded-xl cursor-pointer flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Products Table */}
              <div className="hidden md:block bg-white border border-orange-50/50 rounded-3xl overflow-hidden shadow-xs">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="bg-orange-50/20 text-slate-500 font-semibold border-b border-orange-50/60">
                      <th className="p-4">SKU</th>
                      <th className="p-4">Product Name</th>
                      <th className="p-4">Category</th>
                      <th className="p-4">Price</th>
                      <th className="p-4">Stock</th>
                      <th className="p-4">Status</th>
                      <th className="p-4 text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {products.map((p) => (
                      <tr key={p.id} className="hover:bg-slate-50/30">
                        <td className="p-4 font-mono font-semibold">{p.sku}</td>
                        <td className="p-4 font-bold text-slate-800">
                          <div className="flex items-center gap-3">
                            {p.image_urls && p.image_urls.length > 0 ? (
                              <img
                                src={getBackendUrl(p.image_urls[0])}
                                alt={p.name}
                                className="w-10 h-10 object-cover rounded-xl border border-slate-100 shadow-xxs"
                              />
                            ) : (
                              <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400 text-[10px] font-medium border border-dashed border-slate-200">
                                No Img
                              </div>
                            )}
                            <span>{p.name}</span>
                          </div>
                        </td>
                        <td className="p-4">{p.category_name || 'General'}</td>
                        <td className="p-4 font-semibold text-orange-600">₹{parseFloat(p.price).toFixed(2)}</td>
                        <td className="p-4">
                          <span className={`font-bold px-2 py-0.5 rounded-full ${
                            p.inventory_quantity <= 5 ? 'bg-red-50 text-red-700' : 'bg-slate-100 text-slate-700'
                          }`}>
                            {p.inventory_quantity}
                          </span>
                        </td>
                        <td className="p-4 capitalize">
                          <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            p.status === 'active' ? 'bg-green-50 text-green-700' : 'bg-slate-100 text-slate-500'
                          }`}>
                            {p.status}
                          </span>
                        </td>
                        <td className="p-4 flex items-center justify-center space-x-2">
                          <button
                            onClick={() => handleEditProductClick(p)}
                            className="p-1.5 text-slate-400 hover:text-orange-600 bg-slate-50 rounded-lg cursor-pointer"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteProduct(p.id)}
                            className="p-1.5 text-slate-400 hover:text-red-500 bg-slate-50 rounded-lg cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: ORDERS MANAGEMENT */}
          {activeTab === 'orders' && (
            <div className="space-y-6">
              {/* Orders Table */}
              {/* Orders Mobile Cards */}
              <div className="md:hidden space-y-4">
                {orders.map((o) => (
                  <div key={o.id} className="bg-white border border-orange-50/50 rounded-2xl p-4 shadow-xs">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <span className="font-bold text-slate-800 text-sm">#{o.order_number}</span>
                        <p className="text-[10px] text-slate-400 mt-0.5">{o.customer_name} • {o.item_count} items</p>
                      </div>
                      <span className="font-bold text-orange-600 text-sm">₹{parseFloat(o.total_amount).toFixed(2)}</span>
                    </div>

                    <div className="grid grid-cols-2 gap-3 mb-4">
                      <div>
                        <label className="block text-[10px] text-slate-400 uppercase tracking-wider mb-1">Shipment</label>
                        <select
                          value={o.status}
                          onChange={(e) => handleUpdateOrderStatus(o.id, e.target.value)}
                          className="w-full p-1.5 border border-slate-200 rounded-lg bg-white text-xs cursor-pointer font-medium"
                        >
                          <option value="pending">Pending</option>
                          <option value="processing">Processing</option>
                          <option value="shipped">Shipped</option>
                          <option value="delivered">Delivered</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[10px] text-slate-400 uppercase tracking-wider mb-1">Payment</label>
                        <select
                          value={o.payment_status}
                          onChange={(e) => handleUpdatePaymentStatus(o.id, e.target.value)}
                          className="w-full p-1.5 border border-slate-200 rounded-lg bg-white text-xs cursor-pointer font-medium"
                        >
                          <option value="pending">Pending</option>
                          <option value="paid">Paid</option>
                          <option value="failed">Failed</option>
                          <option value="refunded">Refunded</option>
                        </select>
                      </div>
                    </div>

                    <div className="flex justify-end pt-2 border-t border-slate-50">
                      <button
                        onClick={() => handleViewOrder(o.id)}
                        className="w-full px-4 py-2 bg-orange-50 hover:bg-orange-100 text-orange-700 font-bold text-xs rounded-xl cursor-pointer text-center"
                      >
                        Inspect Order Details
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Orders Table - Desktop */}
              <div className="hidden md:block bg-white border border-orange-50/50 rounded-3xl overflow-hidden shadow-xs">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="bg-orange-50/20 text-slate-500 font-semibold border-b border-orange-50/60">
                      <th className="p-4">Order Number</th>
                      <th className="p-4">Customer</th>
                      <th className="p-4">Items Count</th>
                      <th className="p-4">Total Amount</th>
                      <th className="p-4">Shipment Status</th>
                      <th className="p-4">Payment Status</th>
                      <th className="p-4 text-center">Process</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {orders.map((o) => (
                      <tr key={o.id} className="hover:bg-slate-50/30">
                        <td className="p-4 font-bold text-slate-800">#{o.order_number}</td>
                        <td className="p-4 font-medium">{o.customer_name}</td>
                        <td className="p-4">{o.item_count} items</td>
                        <td className="p-4 font-semibold text-orange-600">₹{parseFloat(o.total_amount).toFixed(2)}</td>
                        <td className="p-4">
                          <select
                            value={o.status}
                            onChange={(e) => handleUpdateOrderStatus(o.id, e.target.value)}
                            className="p-1 border border-slate-200 rounded-md bg-white cursor-pointer"
                          >
                            <option value="pending">Pending</option>
                            <option value="processing">Processing</option>
                            <option value="shipped">Shipped</option>
                            <option value="delivered">Delivered</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                        </td>
                        <td className="p-4">
                          <select
                            value={o.payment_status}
                            onChange={(e) => handleUpdatePaymentStatus(o.id, e.target.value)}
                            className="p-1 border border-slate-200 rounded-md bg-white cursor-pointer"
                          >
                            <option value="pending">Pending</option>
                            <option value="paid">Paid</option>
                            <option value="failed">Failed</option>
                            <option value="refunded">Refunded</option>
                          </select>
                        </td>
                        <td className="p-4 text-center">
                          <button
                            onClick={() => handleViewOrder(o.id)}
                            className="px-3 py-1 bg-orange-50 hover:bg-orange-100 text-orange-700 font-bold rounded-lg cursor-pointer"
                          >
                            Inspect
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Order detail modal overlay */}
              {selectedOrder && (
                <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4">
                  <div className="bg-white rounded-3xl p-6 md:p-8 max-w-2xl w-full max-h-[85vh] overflow-y-auto space-y-6 text-xs text-left">
                    <div className="flex justify-between items-center pb-3 border-b border-slate-100">
                      <h3 className="font-extrabold text-slate-800 text-base">Order Inspector #{selectedOrder.order.order_number}</h3>
                      <button onClick={() => setSelectedOrder(null)} className="text-slate-400 hover:text-slate-600 font-bold text-sm cursor-pointer">
                        Close
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 border border-slate-100 rounded-2xl p-4">
                      <div>
                        <p className="font-bold text-slate-700 mb-1">Customer Account</p>
                        <p>Name: {selectedOrder.order.user.name}</p>
                        <p>Email: {selectedOrder.order.user.email}</p>
                        <p>Phone: {selectedOrder.order.user.phone_number}</p>
                      </div>
                      <div>
                        <p className="font-bold text-slate-700 mb-1">Shipping Destination</p>
                        <p>{selectedOrder.order.shipping_address.street_address}</p>
                        <p>{selectedOrder.order.shipping_address.city}, {selectedOrder.order.shipping_address.state}</p>
                        <p>PIN: {selectedOrder.order.shipping_address.postal_code}</p>
                      </div>
                    </div>

                    <div>
                      <p className="font-bold text-slate-700 mb-2">Itemized Products</p>
                      <div className="divide-y divide-slate-100">
                        {selectedOrder.order_items.map((it) => (
                          <div key={it.id} className="py-2.5 flex justify-between">
                            <span className="font-medium text-slate-700">{it.product_name} (x{it.quantity})</span>
                            <span className="font-semibold text-slate-800">₹{(parseFloat(it.price)*it.quantity).toFixed(2)}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="border-t border-slate-100 pt-4 flex justify-between font-bold text-slate-800 text-sm">
                      <span>Total Amount:</span>
                      <span className="text-orange-600">₹{parseFloat(selectedOrder.order.total_amount).toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: COUPONS CRUD */}
          {activeTab === 'coupons' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center bg-white border border-orange-50/50 p-4 rounded-2xl">
                <span className="text-slate-700 font-bold text-sm">Promo Coupons Manager</span>
                <button
                  onClick={() => {
                    resetCouponForm();
                    setShowCouponForm(true);
                  }}
                  className="bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs px-4 py-2 rounded-xl cursor-pointer"
                >
                  Create Coupon
                </button>
              </div>

              {/* Coupon Form inline */}
              {showCouponForm && (
                <form onSubmit={handleSaveCoupon} className="bg-white border border-orange-100 rounded-3xl p-6 space-y-4 text-xs max-w-lg">
                  <h3 className="font-bold text-slate-800 text-sm">
                    {editingCouponId ? 'Edit Coupon Code' : 'Add New Coupon'}
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-slate-500 mb-1 font-semibold">Coupon Code</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. PUJA50"
                        className="w-full p-2 border border-slate-200 rounded-lg text-xs"
                        value={cCode}
                        onChange={(e) => setCCode(e.target.value.toUpperCase())}
                      />
                    </div>
                    <div>
                      <label className="block text-slate-500 mb-1 font-semibold">Discount Type</label>
                      <select
                        value={cType}
                        onChange={(e) => setCType(e.target.value)}
                        className="w-full p-2 border border-slate-200 rounded-lg text-xs bg-white"
                      >
                        <option value="percentage">Percentage (%)</option>
                        <option value="flat">Flat Value (₹)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-slate-500 mb-1 font-semibold">Discount Value</label>
                      <input
                        type="number"
                        step="0.1"
                        required
                        className="w-full p-2 border border-slate-200 rounded-lg text-xs"
                        value={cValue}
                        onChange={(e) => setCValue(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="block text-slate-500 mb-1 font-semibold">Usage Limit</label>
                      <input
                        type="number"
                        placeholder="Unlimited if blank"
                        className="w-full p-2 border border-slate-200 rounded-lg text-xs"
                        value={cLimit}
                        onChange={(e) => setCLimit(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="flex items-center space-x-2 pt-2">
                    <input
                      type="checkbox"
                      id="cActive"
                      checked={cActive}
                      onChange={(e) => setCActive(e.target.checked)}
                    />
                    <label htmlFor="cActive" className="text-slate-600 font-semibold cursor-pointer">Active / Enabled</label>
                  </div>

                  <div className="flex justify-end space-x-2 pt-2 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => {
                        setShowCouponForm(false);
                        resetCouponForm();
                      }}
                      className="px-4 py-2 border border-slate-200 rounded-lg font-bold text-slate-500 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 bg-orange-600 text-white rounded-lg font-bold hover:bg-orange-700 cursor-pointer"
                    >
                      Save Coupon
                    </button>
                  </div>
                </form>
              )}

              {/* Coupons Mobile Cards */}
              <div className="md:hidden space-y-4">
                {coupons.map((c) => (
                  <div key={c.id} className="bg-white border border-orange-50/50 rounded-2xl p-4 shadow-xs">
                    <div className="flex items-center justify-between mb-3">
                      <span className="font-bold text-slate-800 text-sm font-mono bg-orange-50 text-orange-700 px-2.5 py-1 rounded-lg">
                        {c.code}
                      </span>
                      <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        c.active ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-500'
                      }`}>
                        {c.active ? 'Active' : 'Disabled'}
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 mt-3 text-center">
                      <div className="bg-slate-50 rounded-xl py-2">
                        <p className="text-[10px] text-slate-400 uppercase tracking-wider">Type</p>
                        <p className="text-xs font-semibold text-slate-700 mt-1 capitalize">{c.discount_type}</p>
                      </div>
                      <div className="bg-slate-50 rounded-xl py-2">
                        <p className="text-[10px] text-slate-400 uppercase tracking-wider">Value</p>
                        <p className="text-xs font-semibold text-orange-600 mt-1">
                          {c.discount_type === 'percentage' ? `${c.discount_value}%` : `₹${c.discount_value}`}
                        </p>
                      </div>
                      <div className="bg-slate-50 rounded-xl py-2">
                        <p className="text-[10px] text-slate-400 uppercase tracking-wider">Usage</p>
                        <p className="text-xs font-semibold text-slate-700 mt-1">
                          {c.usage_count} / {c.usage_limit || '∞'}
                        </p>
                      </div>
                    </div>

                    <div className="flex justify-end gap-2 mt-4 pt-2 border-t border-slate-50">
                      <button
                        onClick={() => handleEditCouponClick(c)}
                        className="px-3 py-2 text-xs font-bold text-orange-700 bg-orange-50 rounded-xl cursor-pointer flex items-center gap-1"
                      >
                        <Edit className="w-3.5 h-3.5" />
                        Edit
                      </button>
                      <button
                        onClick={() => handleDeleteCoupon(c.id)}
                        className="px-3 py-2 text-xs font-bold text-red-600 bg-red-50 rounded-xl cursor-pointer flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Coupons Table - Desktop */}
              <div className="hidden md:block bg-white border border-orange-50/50 rounded-3xl overflow-hidden shadow-xs">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="bg-orange-50/20 text-slate-500 font-semibold border-b border-orange-50/60">
                      <th className="p-4">Coupon Code</th>
                      <th className="p-4">Discount Type</th>
                      <th className="p-4">Value</th>
                      <th className="p-4">Usage Count / Limit</th>
                      <th className="p-4">Active</th>
                      <th className="p-4 text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {coupons.map((c) => (
                      <tr key={c.id} className="hover:bg-slate-50/30">
                        <td className="p-4 font-bold text-slate-800">{c.code}</td>
                        <td className="p-4 capitalize">{c.discount_type}</td>
                        <td className="p-4 font-semibold text-slate-800">
                          {c.discount_type === 'percentage' ? `${c.discount_value}%` : `₹${c.discount_value}`}
                        </td>
                        <td className="p-4">
                          {c.usage_count} / {c.usage_limit || 'Unlimited'}
                        </td>
                        <td className="p-4">
                          <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            c.active ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-500'
                          }`}>
                            {c.active ? 'Active' : 'Disabled'}
                          </span>
                        </td>
                        <td className="p-4 flex items-center justify-center space-x-2">
                          <button
                            onClick={() => handleEditCouponClick(c)}
                            className="p-1.5 text-slate-400 hover:text-orange-600 bg-slate-50 rounded-lg cursor-pointer"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteCoupon(c.id)}
                            className="p-1.5 text-slate-400 hover:text-red-500 bg-slate-50 rounded-lg cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 5: USERS CUSTOMER LIST */}
          {activeTab === 'users' && (
            <div className="space-y-6">
              {/* Customers Mobile Cards */}
              <div className="md:hidden space-y-4">
                {users.map((u) => (
                  <div key={u.id} className="bg-white border border-orange-50/50 rounded-2xl p-4 shadow-xs text-xs">
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <div>
                        <p className="font-bold text-slate-800 text-sm">{u.name}</p>
                        <p className="text-[10px] text-slate-400 mt-0.5">{u.email}</p>
                        {u.phone_number && <p className="text-[10px] text-slate-400 font-mono mt-0.5">{u.phone_number}</p>}
                      </div>
                      <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                        u.role === 'admin' ? 'bg-purple-50 text-purple-700' : 'bg-slate-100 text-slate-700'
                      }`}>
                        {u.role}
                      </span>
                    </div>

                    <div className="mt-3 pt-2.5 border-t border-slate-50 flex justify-between items-center">
                      <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Orders Placed</span>
                      <span className="font-bold text-orange-600 text-xs bg-orange-50 px-2.5 py-1 rounded-lg">
                        {u.order_count} Orders
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Customers Table - Desktop */}
              <div className="hidden md:block bg-white border border-orange-50/50 rounded-3xl overflow-hidden shadow-xs">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="bg-orange-50/20 text-slate-500 font-semibold border-b border-orange-50/60">
                      <th className="p-4">Customer Name</th>
                      <th className="p-4">Email</th>
                      <th className="p-4">Phone</th>
                      <th className="p-4">Role</th>
                      <th className="p-4 text-center">Orders Placed</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {users.map((u) => (
                      <tr key={u.id} className="hover:bg-slate-50/30">
                        <td className="p-4 font-bold text-slate-800">{u.name}</td>
                        <td className="p-4">{u.email}</td>
                        <td className="p-4 font-mono">{u.phone_number || '-'}</td>
                        <td className="p-4 capitalize">
                          <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            u.role === 'admin' ? 'bg-purple-50 text-purple-700' : 'bg-slate-100 text-slate-700'
                          }`}>
                            {u.role}
                          </span>
                        </td>
                        <td className="p-4 text-center font-bold text-orange-600">{u.order_count} Orders</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
