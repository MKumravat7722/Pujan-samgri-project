import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, ChevronRight, Search, X } from 'lucide-react';
import api from '../utils/api';
import ProductCard from '../components/ProductCard';
import Loader from '../components/Loader';
import { useLocale } from '../context/LocaleContext';

export default function ProductListing() {
  const { t } = useLocale();
  const [searchParams, setSearchParams] = useSearchParams();
  
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalCount, setTotalCount] = useState(0);

  // Filters State
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || '');
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');
  const [minPrice, setMinPrice] = useState(searchParams.get('min_price') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('max_price') || '');
  const [sortBy, setSortBy] = useState(searchParams.get('sort') || 'newest');
  
  // Custom quick filters
  const [isFeatured, setIsFeatured] = useState(searchParams.get('featured') === 'true');
  const [isBestSelling, setIsBestSelling] = useState(searchParams.get('best_selling') === 'true');
  const [isNewArrival, setIsNewArrival] = useState(searchParams.get('new_arrival') === 'true');

  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Sync params with local state
  useEffect(() => {
    setSelectedCategory(searchParams.get('category') || '');
    setSearchQuery(searchParams.get('search') || '');
    setMinPrice(searchParams.get('min_price') || '');
    setMaxPrice(searchParams.get('max_price') || '');
    setSortBy(searchParams.get('sort') || 'newest');
    setIsFeatured(searchParams.get('featured') === 'true');
    setIsBestSelling(searchParams.get('best_selling') === 'true');
    setIsNewArrival(searchParams.get('new_arrival') === 'true');
  }, [searchParams]);

  // Load Categories & Products
  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [selectedCategory, searchQuery, minPrice, maxPrice, sortBy, isFeatured, isBestSelling, isNewArrival]);

  const fetchCategories = async () => {
    try {
      const response = await api.get('/categories');
      setCategories(response.data);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params = {};
      if (selectedCategory) params.category = selectedCategory;
      if (searchQuery) params.search = searchQuery;
      if (minPrice) params.min_price = minPrice;
      if (maxPrice) params.max_price = maxPrice;
      if (sortBy) params.sort = sortBy;
      if (isFeatured) params.featured = 'true';
      if (isBestSelling) params.best_selling = 'true';
      if (isNewArrival) params.new_arrival = 'true';

      const response = await api.get('/products', { params });
      setProducts(response.data.products);
      setTotalCount(response.data.total_count);
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key, value) => {
    const newParams = new URLSearchParams(searchParams);
    if (value) {
      newParams.set(key, value);
    } else {
      newParams.delete(key);
    }
    setSearchParams(newParams);
  };

  const clearAllFilters = () => {
    setSearchParams({});
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-left">
      {/* Breadcrumbs / Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <div className="flex items-center space-x-2 text-xs text-slate-400 mb-2">
            <span>{t('productListing.breadcrumbHome')}</span>
            <ChevronRight className="w-3 h-3" />
            <span className="text-slate-600 font-medium">{t('productListing.breadcrumbShop')}</span>
          </div>
          <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">
            {searchQuery ? t('productListing.searchResults').replace('{{query}}', searchQuery) : t('productListing.ourCollection')}
          </h1>
          <p className="text-slate-500 text-sm mt-1">{totalCount} {t('productListing.itemsFound')}</p>
        </div>

        {/* Sort and mobile filter button */}
        <div className="flex items-center space-x-3 w-full md:w-auto">
          <button
            onClick={() => setMobileFiltersOpen(true)}
            className="flex items-center space-x-2 border border-slate-200 bg-white px-4 py-2 rounded-xl text-sm font-medium text-slate-700 md:hidden cursor-pointer"
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>{t('productListing.filters')}</span>
          </button>

          <select
            value={sortBy}
            onChange={(e) => handleFilterChange('sort', e.target.value)}
            className="bg-white border border-slate-200 rounded-xl px-4 py-2 text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-orange-500 cursor-pointer"
          >
            <option value="newest">{t('productListing.sortNewest')}</option>
            <option value="price_asc">{t('productListing.sortPriceLowHigh')}</option>
            <option value="price_desc">{t('productListing.sortPriceHighLow')}</option>
            <option value="rating">{t('productListing.sortRating')}</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Desktop Sidebar Filters */}
        <aside className="hidden lg:block space-y-6">
          <div className="bg-white border border-orange-50/50 rounded-2xl p-6 space-y-6">
            <div className="flex justify-between items-center pb-4 border-b border-orange-50/60">
              <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-orange-600" />
                {t('productListing.filterOptions')}
              </h3>
              <button
                onClick={clearAllFilters}
                className="text-xxs font-bold text-orange-600 hover:text-orange-700 uppercase tracking-wider cursor-pointer"
              >
                {t('productListing.clearAll')}
              </button>
            </div>

            {/* Categories */}
            <div>
              <h4 className="font-semibold text-slate-800 text-xs uppercase tracking-wider mb-3">{t('productListing.categories')}</h4>
              <div className="space-y-1">
                <button
                  onClick={() => handleFilterChange('category', '')}
                  className={`block w-full text-left text-sm py-1.5 px-3 rounded-lg font-medium cursor-pointer ${
                    !selectedCategory ? 'bg-orange-50 text-orange-800' : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {t('productListing.allCategories')}
                </button>
                {categories.map((cat) => (
                  <div key={cat.id} className="space-y-0.5 pl-1">
                    <button
                      onClick={() => handleFilterChange('category', cat.slug)}
                      className={`block w-full text-left text-sm py-1.5 px-3 rounded-lg font-medium cursor-pointer ${
                        selectedCategory === cat.slug ? 'bg-orange-50 text-orange-800' : 'text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {cat.name}
                    </button>
                    {/* Subcategories */}
                    {cat.subcategories && cat.subcategories.length > 0 && (
                      <div className="pl-4 space-y-0.5 border-l border-orange-100 ml-3">
                        {cat.subcategories.map((sub) => (
                          <button
                            key={sub.id}
                            onClick={() => handleFilterChange('category', sub.slug)}
                            className={`block w-full text-left text-xs py-1 px-2.5 rounded-md font-medium cursor-pointer ${
                              selectedCategory === sub.slug ? 'bg-amber-50 text-amber-900' : 'text-slate-500 hover:bg-slate-50'
                            }`}
                          >
                            {sub.name}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Price Filter */}
            <div className="pt-4 border-t border-orange-50/60">
              <h4 className="font-semibold text-slate-800 text-xs uppercase tracking-wider mb-3">{t('productListing.price')}</h4>
              <div className="flex items-center space-x-2">
                <input
                  type="number"
                  placeholder={t('productListing.min')}
                  className="w-full text-sm px-3 py-1.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-orange-500"
                  value={minPrice}
                  onChange={(e) => handleFilterChange('min_price', e.target.value)}
                />
                <span className="text-slate-400">-</span>
                <input
                  type="number"
                  placeholder={t('productListing.max')}
                  className="w-full text-sm px-3 py-1.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-orange-500"
                  value={maxPrice}
                  onChange={(e) => handleFilterChange('max_price', e.target.value)}
                />
              </div>
            </div>

            {/* Quick Badges Filter */}
            <div className="pt-4 border-t border-orange-50/60 space-y-3">
              <h4 className="font-semibold text-slate-800 text-xs uppercase tracking-wider mb-1">{t('productListing.quickSelect')}</h4>
              <label className="flex items-center space-x-2 text-sm text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => handleFilterChange('featured', e.target.checked ? 'true' : '')}
                  className="rounded border-slate-300 text-orange-600 focus:ring-orange-500"
                />
                <span>{t('productListing.featuredPicks')}</span>
              </label>
              <label className="flex items-center space-x-2 text-sm text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isBestSelling}
                  onChange={(e) => handleFilterChange('best_selling', e.target.checked ? 'true' : '')}
                  className="rounded border-slate-300 text-orange-600 focus:ring-orange-500"
                />
                <span>{t('productListing.bestSellers')}</span>
              </label>
              <label className="flex items-center space-x-2 text-sm text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isNewArrival}
                  onChange={(e) => handleFilterChange('new_arrival', e.target.checked ? 'true' : '')}
                  className="rounded border-slate-300 text-orange-600 focus:ring-orange-500"
                />
                <span>{t('productListing.newArrivals')}</span>
              </label>
            </div>
          </div>
        </aside>

        {/* Product Grid Area */}
        <main className="lg:col-span-3">
          {loading ? (
            <Loader />
          ) : products.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-100 p-12 text-center">
              <Search className="w-12 h-12 mx-auto text-slate-300 mb-3" />
              <h3 className="text-lg font-bold text-slate-800 mb-1">{t('productListing.noProducts')}</h3>
              <p className="text-slate-500 text-sm mb-6">{t('productListing.noProductsDesc')}</p>
              <button
                onClick={clearAllFilters}
                className="bg-orange-600 hover:bg-orange-700 text-white font-semibold px-6 py-2 rounded-lg text-sm cursor-pointer"
              >
                {t('productListing.resetFilters')}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </main>
      </div>

      {/* Mobile Filter Modal */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex justify-end">
          <div className="bg-white w-80 h-full p-6 overflow-y-auto flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-center pb-4 border-b border-slate-100 mb-6">
                <h3 className="font-bold text-slate-800 text-base">{t('productListing.filters')}</h3>
                <button onClick={() => setMobileFiltersOpen(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                  <X className="w-6 h-6" />
                </button>
              </div>

              {/* Mobile Filter Content */}
              <div className="space-y-6">
                {/* Categories */}
                <div>
                  <h4 className="font-semibold text-slate-800 text-xs uppercase tracking-wider mb-3">{t('productListing.categories')}</h4>
                  <div className="space-y-1">
                    <button
                      onClick={() => {
                        handleFilterChange('category', '');
                        setMobileFiltersOpen(false);
                      }}
                      className={`block w-full text-left text-sm py-1.5 px-3 rounded-lg font-medium ${
                        !selectedCategory ? 'bg-orange-50 text-orange-800' : 'text-slate-600'
                      }`}
                    >
                      {t('productListing.allCategories')}
                    </button>
                    {categories.map((cat) => (
                      <button
                        key={cat.id}
                        onClick={() => {
                          handleFilterChange('category', cat.slug);
                          setMobileFiltersOpen(false);
                        }}
                        className={`block w-full text-left text-sm py-1.5 px-3 rounded-lg font-medium ${
                          selectedCategory === cat.slug ? 'bg-orange-50 text-orange-800' : 'text-slate-600'
                        }`}
                      >
                        {cat.name}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Price range */}
                <div>
                  <h4 className="font-semibold text-slate-800 text-xs uppercase tracking-wider mb-3">{t('productListing.price')}</h4>
                  <div className="flex items-center space-x-2">
                    <input
                      type="number"
                      placeholder={t('productListing.min')}
                      className="w-full text-sm px-3 py-1.5 border border-slate-200 rounded-lg focus:outline-none"
                      value={minPrice}
                      onChange={(e) => handleFilterChange('min_price', e.target.value)}
                    />
                    <span className="text-slate-400">-</span>
                    <input
                      type="number"
                      placeholder={t('productListing.max')}
                      className="w-full text-sm px-3 py-1.5 border border-slate-200 rounded-lg focus:outline-none"
                      value={maxPrice}
                      onChange={(e) => handleFilterChange('max_price', e.target.value)}
                    />
                  </div>
                </div>
              </div>
            </div>

            <button
              onClick={() => setMobileFiltersOpen(false)}
              className="w-full bg-orange-600 hover:bg-orange-700 text-white font-semibold py-3 rounded-xl text-sm"
            >
              {t('productListing.applyFilters')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
