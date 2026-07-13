import React, { useEffect, useState } from 'react';
import { User, Mail, Phone, Lock, MapPin, Plus, Trash2, Edit2, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import Loader from '../components/Loader';
import { useLocale } from '../context/LocaleContext';

export default function Profile() {
  const { t } = useLocale();
  const { user, updateProfile } = useAuth();
  
  // Profile update form state
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone_number || '');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [profileSuccess, setProfileSuccess] = useState(false);
  const [profileError, setProfileError] = useState('');
  const [updatingProfile, setUpdatingProfile] = useState(false);

  // Address List states
  const [addresses, setAddresses] = useState([]);
  const [loadingAddresses, setLoadingAddresses] = useState(true);

  // Address form states
  const [showAddrForm, setShowAddrForm] = useState(false);
  const [editingAddrId, setEditingAddrId] = useState(null);
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [zip, setZip] = useState('');
  const [country, setCountry] = useState('India');
  const [isDefault, setIsDefault] = useState(false);
  const [addrError, setAddrError] = useState('');

  useEffect(() => {
    fetchAddresses();
  }, []);

  const fetchAddresses = async () => {
    setLoadingAddresses(true);
    try {
      const response = await api.get('/addresses');
      setAddresses(response.data);
    } catch (err) {
      console.error('Error loading addresses:', err);
    } finally {
      setLoadingAddresses(false);
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setProfileError('');
    setProfileSuccess(false);
    setUpdatingProfile(true);

    try {
      const payload = { name, email, phone_number: phone };
      if (password) {
        payload.password = password;
        payload.password_confirmation = passwordConfirmation;
      }

      await updateProfile(payload);
      setProfileSuccess(true);
      setPassword('');
      setPasswordConfirmation('');
    } catch (err) {
      setProfileError(err.response?.data?.error || err.response?.data?.errors?.join(', ') || 'Failed to update profile');
    } finally {
      setUpdatingProfile(false);
    }
  };

  const handleSaveAddress = async (e) => {
    e.preventDefault();
    setAddrError('');

    try {
      const payload = {
        street_address: street,
        city,
        state,
        postal_code: zip,
        country,
        is_default: isDefault,
        address_type: 'shipping'
      };

      if (editingAddrId) {
        // Edit Address
        await api.put(`/addresses/${editingAddrId}`, payload);
      } else {
        // Add New Address
        await api.post('/addresses', payload);
      }

      await fetchAddresses();
      resetAddressForm();
    } catch (err) {
      setAddrError(err.response?.data?.errors?.join(', ') || 'Failed to save address');
    }
  };

  const handleEditAddrClick = (addr) => {
    setEditingAddrId(addr.id);
    setStreet(addr.street_address);
    setCity(addr.city);
    setState(addr.state);
    setZip(addr.postal_code);
    setCountry(addr.country);
    setIsDefault(addr.is_default);
    setShowAddrForm(true);
  };

  const handleDeleteAddr = async (addrId) => {
    if (!window.confirm(t('profile.deleteAddressConfirm'))) return;
    try {
      await api.delete(`/addresses/${addrId}`);
      await fetchAddresses();
    } catch (err) {
      console.error('Error deleting address:', err);
    }
  };

  const resetAddressForm = () => {
    setShowAddrForm(false);
    setEditingAddrId(null);
    setStreet('');
    setCity('');
    setState('');
    setZip('');
    setIsDefault(false);
    setAddrError('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-left">
      <h1 className="text-3xl font-extrabold text-slate-800 mb-8 flex items-center gap-2">
        <User className="w-7 h-7 text-orange-600" />
        {t('profile.settings')}
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Side: Personal Info Form */}
        <div className="lg:col-span-1 bg-white border border-orange-50/50 rounded-2xl p-6 h-fit space-y-6">
          <h3 className="font-bold text-slate-800 text-base pb-3 border-b border-orange-50/65">
            {t('profile.personalInformation')}
          </h3>

          <form onSubmit={handleUpdateProfile} className="space-y-4 text-xs">
            {profileSuccess && (
              <div className="bg-green-50 text-green-700 p-3 rounded-lg border border-green-100 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{t('profile.profileUpdated')}</span>
              </div>
            )}
            {profileError && (
              <div className="bg-red-50 text-red-700 p-3 rounded-lg border border-red-100">
                {profileError}
              </div>
            )}

            <div>
              <label className="block text-slate-500 mb-1 font-semibold">{t('profile.fullName')}</label>
              <div className="relative">
                <input
                  type="text"
                  required
                  className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg text-xs"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
                <User className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
              </div>
            </div>

            <div>
              <label className="block text-slate-500 mb-1 font-semibold">{t('profile.email')}</label>
              <div className="relative">
                <input
                  type="email"
                  required
                  className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg text-xs"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                <Mail className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
              </div>
            </div>

            <div>
              <label className="block text-slate-500 mb-1 font-semibold">{t('profile.phoneNumber')}</label>
              <div className="relative">
                <input
                  type="tel"
                  required
                  className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg text-xs"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
                <Phone className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
              </div>
            </div>

            <div className="border-t border-slate-50 pt-4 space-y-4">
              <p className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">{t('profile.changePasswordHint')}</p>
              
              <div>
                <label className="block text-slate-500 mb-1 font-semibold">{t('profile.newPassword')}</label>
                <div className="relative">
                  <input
                    type="password"
                    placeholder="Leave blank to keep current"
                    className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg text-xs"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <Lock className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                </div>
              </div>

              {password && (
                <div>
                  <label className="block text-slate-500 mb-1 font-semibold">{t('profile.confirmPassword')}</label>
                  <div className="relative">
                    <input
                      type="password"
                      required
                      placeholder="Repeat new password"
                      className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg text-xs"
                      value={passwordConfirmation}
                      onChange={(e) => setPasswordConfirmation(e.target.value)}
                    />
                    <Lock className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                  </div>
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={updatingProfile}
              className="w-full bg-orange-600 hover:bg-orange-700 text-white font-bold py-2 rounded-lg transition-colors cursor-pointer"
            >
              {updatingProfile ? t('common.processing') : t('profile.saveChanges')}
            </button>
          </form>
        </div>

        {/* Right Side: Address Management */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white border border-orange-50/50 rounded-2xl p-6">
            <div className="flex justify-between items-center mb-6 pb-3 border-b border-orange-50/65">
              <h3 className="font-bold text-slate-800 text-base flex items-center gap-2">
                <MapPin className="w-5 h-5 text-orange-600" />
                {t('profile.addressBook')}
              </h3>
              <button
                onClick={() => {
                  resetAddressForm();
                  setShowAddrForm(true);
                }}
                className="text-xs font-bold text-orange-600 hover:text-orange-700 flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-4 h-4" /> {t('profile.addNewAddress')}
              </button>
            </div>

            {/* Address Form inline */}
            {showAddrForm && (
              <form onSubmit={handleSaveAddress} className="bg-slate-50 border border-slate-100 rounded-xl p-4 mb-6 space-y-4 text-xs">
                <h4 className="font-bold text-slate-700 text-sm">
                  {editingAddrId ? t('profile.editAddress') : t('profile.addNewAddress')}
                </h4>
                {addrError && <p className="text-red-600 font-medium">{addrError}</p>}
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block font-semibold mb-1 text-slate-600">{t('checkout.streetAddress')}</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. 12, Mandir Marg"
                      className="w-full p-2 border border-slate-200 rounded-lg text-xs"
                      value={street}
                      onChange={(e) => setStreet(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1 text-slate-600">{t('checkout.city')}</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. New Delhi"
                      className="w-full p-2 border border-slate-200 rounded-lg text-xs"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1 text-slate-600">{t('checkout.state')}</label>
                    <input
                      type="text"
                      required
                      placeholder={t('checkout.statePlaceholder')}
                      className="w-full p-2 border border-slate-200 rounded-lg text-xs"
                      value={state}
                      onChange={(e) => setState(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1 text-slate-600">{t('checkout.postalCode')}</label>
                    <input
                      type="text"
                      required
                      placeholder={t('checkout.postalCodePlaceholder')}
                      className="w-full p-2 border border-slate-200 rounded-lg text-xs"
                      value={zip}
                      onChange={(e) => setZip(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1 text-slate-600">{t('checkout.country')}</label>
                    <input
                      type="text"
                      required
                      className="w-full p-2 border border-slate-200 rounded-lg text-xs bg-slate-100"
                      value={country}
                      disabled
                    />
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="isDefaultAddr"
                    checked={isDefault}
                    onChange={(e) => setIsDefault(e.target.checked)}
                    className="rounded text-orange-600"
                  />
                  <label htmlFor="isDefaultAddr" className="text-slate-600 font-semibold cursor-pointer">
                    {t('checkout.setDefaultAddress')}
                  </label>
                </div>

                <div className="flex justify-end space-x-2 pt-2">
                  <button
                    type="button"
                    onClick={resetAddressForm}
                    className="px-3 py-1.5 border border-slate-200 rounded-lg font-bold text-slate-500 cursor-pointer"
                  >
                    {t('checkout.cancel')}
                  </button>
                  <button
                    type="submit"
                    className="px-3 py-1.5 bg-orange-600 text-white rounded-lg font-bold hover:bg-orange-700 cursor-pointer"
                  >
                    {t('profile.saveAddress')}
                  </button>
                </div>
              </form>
            )}

            {/* Address List */}
            {loadingAddresses ? (
              <Loader />
            ) : addresses.length === 0 ? (
              <p className="text-sm text-slate-500 bg-slate-50 p-4 rounded-xl text-center border border-dashed border-slate-200">
                {t('profile.noAddressFound')}
              </p>
            ) : (
              <div className="space-y-4">
                {addresses.map((addr) => (
                  <div
                    key={addr.id}
                    className="flex justify-between items-start p-4 border border-slate-100 rounded-xl bg-slate-50/50"
                  >
                    <div className="text-xs text-slate-600 text-left">
                      <p className="font-bold text-slate-800">{addr.street_address}</p>
                      <p>{addr.city}, {addr.state} - {addr.postal_code}</p>
                      <p>{addr.country}</p>
                      {addr.is_default && (
                        <span className="inline-block bg-orange-100 text-orange-800 text-[10px] font-bold px-1.5 py-0.5 rounded mt-1.5">
                          {t('checkout.default')}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleEditAddrClick(addr)}
                        className="p-1.5 text-slate-400 hover:text-orange-600 bg-white border border-slate-100 rounded-lg transition-colors cursor-pointer"
                        title={t('profile.editAddress')}
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteAddr(addr.id)}
                        className="p-1.5 text-slate-400 hover:text-red-500 bg-white border border-slate-100 rounded-lg transition-colors cursor-pointer"
                        title={t('profile.deleteAddressConfirm')}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
