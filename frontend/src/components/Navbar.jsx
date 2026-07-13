import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, Heart, Search, User, Menu, X, LogOut, LayoutDashboard, MapPin } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useLocale } from '../context/LocaleContext';

export default function Navbar() {
  const { user, logout, isAdmin, isAuthenticated } = useAuth();
  const { cartItemCount } = useCart();
  const { wishlist } = useWishlist();
  const { locale, setLocale, t } = useLocale();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  const handleMobileMenuClick = () => {
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery)}`);
      handleMobileMenuClick();
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-white border-b border-orange-100 sticky top-0 z-50 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <span className="text-2xl font-bold bg-gradient-to-r from-orange-600 to-amber-500 bg-clip-text text-transparent">
              Kumrawat Store
            </span>
            <span className="text-xs bg-orange-100 text-orange-800 font-medium px-2 py-0.5 rounded-full hidden sm:inline">
              {t('navbar.poojaGroceries')}
            </span>
          </Link>

          {/* Search bar Desktop */}
          <form onSubmit={handleSearchSubmit} className="hidden md:flex flex-1 max-w-md mx-8 relative">
            <input
              type="text"
              placeholder={t('navbar.searchPlaceholder')}
              className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-full focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <Search className="absolute left-3 top-2.5 text-slate-400 w-4 h-4" />
          </form>

          {/* Action Icons Desktop */}
          <div className="hidden md:flex items-center space-x-6">
            <Link to="/products" className="text-slate-600 hover:text-orange-600 font-medium text-sm">
              {t('navbar.allProducts')}
            </Link>
            <Link to="/blog" className="text-slate-600 hover:text-orange-600 font-medium text-sm">
              {t('navbar.blog')}
            </Link>

            <Link to="/wishlist" className="relative text-slate-600 hover:text-orange-600 transition-colors">
              <Heart className="w-6 h-6" />
              {wishlist.length > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-orange-600 text-white text-xxs font-bold w-5 h-5 rounded-full flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </Link>

            <Link to="/cart" className="relative text-slate-600 hover:text-orange-600 transition-colors">
              <ShoppingCart className="w-6 h-6" />
              {cartItemCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-amber-500 text-white text-xxs font-bold w-5 h-5 rounded-full flex items-center justify-center">
                  {cartItemCount}
                </span>
              )}
            </Link>

            <select
              value={locale}
              onChange={(e) => setLocale(e.target.value)}
              className="border border-slate-200 rounded-full text-slate-600 text-xs px-3 py-1 bg-white focus:outline-none focus:ring-2 focus:ring-orange-500"
              aria-label={t('common.languageLabel')}
            >
              <option value="en">{t('common.english')}</option>
              <option value="hi">{t('common.hindi')}</option>
            </select>

            {/* Profile Dropdown */}
            {isAuthenticated ? (
              <div className="relative">
                <button
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="flex items-center space-x-1 text-slate-600 hover:text-orange-600 focus:outline-none cursor-pointer"
                >
                  <User className="w-6 h-6" />
                  <span className="text-sm font-medium max-w-[100px] truncate">{user.name}</span>
                </button>

                {userDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white border border-slate-100 rounded-lg shadow-lg py-1 z-50">
                    {isAdmin && (
                      <Link
                        to="/admin"
                        onClick={() => setUserDropdownOpen(false)}
                        className="flex items-center px-4 py-2 text-sm text-slate-700 hover:bg-orange-50 hover:text-orange-700"
                      >
                        <LayoutDashboard className="w-4 h-4 mr-2" />
                        {t('navbar.adminPanel')}
                      </Link>
                    )}
                    <Link
                      to="/profile"
                      onClick={() => setUserDropdownOpen(false)}
                      className="flex items-center px-4 py-2 text-sm text-slate-700 hover:bg-orange-50 hover:text-orange-700"
                    >
                      <User className="w-4 h-4 mr-2" />
                      {t('navbar.myProfile')}
                    </Link>
                    <Link
                      to="/orders"
                      onClick={() => setUserDropdownOpen(false)}
                      className="flex items-center px-4 py-2 text-sm text-slate-700 hover:bg-orange-50 hover:text-orange-700"
                    >
                      <MapPin className="w-4 h-4 mr-2" />
                      {t('navbar.orderHistory')}
                    </Link>
                    <hr className="border-slate-100" />
                    <button
                      onClick={() => {
                        setUserDropdownOpen(false);
                        handleLogout();
                      }}
                      className="flex w-full items-center px-4 py-2 text-sm text-red-600 hover:bg-red-50 text-left cursor-pointer"
                    >
                      <LogOut className="w-4 h-4 mr-2" />
                      {t('navbar.logOut')}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/login"
                className="bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-700 hover:to-amber-600 text-white px-5 py-2 rounded-full text-sm font-medium transition-all shadow-xs"
              >
                {t('navbar.signIn')}
              </Link>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center space-x-4">
            <Link to="/wishlist" className="relative text-slate-600 hover:text-orange-600">
              <Heart className="w-6 h-6" />
              {wishlist.length > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-orange-600 text-white text-xxs font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </Link>
            <Link to="/cart" className="relative text-slate-600 hover:text-orange-600">
              <ShoppingCart className="w-6 h-6" />
              {cartItemCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-amber-500 text-white text-xxs font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {cartItemCount}
                </span>
              )}
            </Link>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="text-slate-600 hover:text-orange-600 focus:outline-none"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-slate-100 px-4 pt-2 pb-4 space-y-3">
          {/* Mobile Search */}
          <form onSubmit={handleSearchSubmit} className="relative w-full">
            <input
              type="text"
              placeholder={t('navbar.searchPlaceholderMobile')}
              className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-full focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <Search className="absolute left-3 top-2.5 text-slate-400 w-4 h-4" />
          </form>

          <Link
            to="/products"
            onClick={handleMobileMenuClick}
            className="block text-slate-600 hover:text-orange-600 font-medium py-1.5 text-sm"
          >
            {t('navbar.allProducts')}
          </Link>
          <Link
            to="/blog"
            onClick={handleMobileMenuClick}
            className="block text-slate-600 hover:text-orange-600 font-medium py-1.5 text-sm"
          >
            {t('navbar.blog')}
          </Link>

          <div className="border border-slate-200 rounded-full overflow-hidden">
            <select
              value={locale}
              onChange={(e) => {
                setLocale(e.target.value);
                handleMobileMenuClick();
              }}
              className="w-full text-slate-600 text-sm px-3 py-2 bg-white"
              aria-label={t('common.languageLabel')}
            >
              <option value="en">{t('common.english')}</option>
              <option value="hi">{t('common.hindi')}</option>
            </select>
          </div>

          {isAuthenticated ? (
            <>
              {isAdmin && (
                <Link
                  to="/admin"
                  onClick={handleMobileMenuClick}
                  className="block text-orange-600 font-medium py-1.5 text-sm"
                >
                  {t('navbar.adminPanel')}
                </Link>
              )}
              <Link
                to="/profile"
                onClick={handleMobileMenuClick}
                className="block text-slate-600 hover:text-orange-600 font-medium py-1.5 text-sm"
              >
                {t('navbar.myProfile')}
              </Link>
              <Link
                to="/orders"
                onClick={handleMobileMenuClick}
                className="block text-slate-600 hover:text-orange-600 font-medium py-1.5 text-sm"
              >
                {t('navbar.orderHistory')}
              </Link>
              <button
                onClick={() => {
                  handleMobileMenuClick();
                  handleLogout();
                }}
                className="block w-full text-left text-red-600 font-medium py-1.5 text-sm cursor-pointer"
              >
                {t('navbar.logOut')}
              </button>
            </>
          ) : (
            <Link
              to="/login"
              onClick={handleMobileMenuClick}
              className="block text-center bg-orange-600 text-white py-2 rounded-full text-sm font-medium"
            >
              {t('navbar.signIn')}
            </Link>
          )}
        </div>
      )}
    </nav>
  );
}
