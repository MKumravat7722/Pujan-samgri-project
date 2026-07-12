import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { User, Mail, Phone, Lock, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLocale } from '../context/LocaleContext';

export default function Register() {
  const { t } = useLocale();
  const { register } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect') || '/';

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password !== passwordConfirmation) {
      setError(t('register.passwordsNotMatch'));
      return;
    }

    setLoading(true);
    try {
      await register(name, email, password, passwordConfirmation, phone);
      navigate(redirect);
    } catch (err) {
      setError(err.response?.data?.errors?.join(', ') || err.response?.data?.error || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 sm:px-6 lg:px-8 py-12">
      <div className="max-w-md w-full space-y-8 bg-white p-8 border border-orange-50/50 rounded-3xl shadow-xs text-left">
        <div className="text-center">
          <h2 className="text-3xl font-extrabold text-slate-800">{t('register.createAccount')}</h2>
          <p className="mt-2 text-sm text-slate-500">
            {t('register.description')}
          </p>
        </div>

        {error && (
          <div className="bg-red-50 text-red-700 text-xs p-3 rounded-lg border border-red-100">
            {error}
          </div>
        )}

        <form className="mt-8 space-y-6 text-xs" onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div>
              <label className="block text-slate-500 mb-1 font-semibold">{t('register.fullName')}</label>
              <div className="relative">
                <input
                  type="text"
                  required
                    placeholder={t('register.namePlaceholder')}
                  className="w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-orange-500 focus:outline-none"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
                <User className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
              </div>
            </div>

            <div>
              <label className="block text-slate-500 mb-1 font-semibold">{t('register.email')}</label>
              <div className="relative">
                <input
                  type="email"
                  required
                    placeholder={t('register.emailPlaceholder')}
                  className="w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-orange-500 focus:outline-none"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                <Mail className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
              </div>
            </div>

            <div>
              <label className="block text-slate-500 mb-1 font-semibold">{t('register.phoneNumber')}</label>
              <div className="relative">
                <input
                  type="tel"
                  required
                    placeholder={t('register.phonePlaceholder')}
                  className="w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-orange-500 focus:outline-none"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
                <Phone className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
              </div>
            </div>

            <div>
              <label className="block text-slate-500 mb-1 font-semibold">{t('register.password')}</label>
              <div className="relative">
                <input
                  type="password"
                  required
                    placeholder={t('register.passwordPlaceholder')}
                  className="w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-orange-500 focus:outline-none"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <Lock className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
              </div>
            </div>

            <div>
              <label className="block text-slate-500 mb-1 font-semibold">{t('register.confirmPassword')}</label>
              <div className="relative">
                <input
                  type="password"
                  required
                    placeholder={t('register.confirmPasswordPlaceholder')}
                  className="w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-orange-500 focus:outline-none"
                  value={passwordConfirmation}
                  onChange={(e) => setPasswordConfirmation(e.target.value)}
                />
                <Lock className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-orange-600 hover:bg-orange-700 text-white font-bold py-3 rounded-full text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <UserPlus className="w-4.5 h-4.5" />
            <span>{loading ? t('common.processing') : t('register.register')}</span>
          </button>
        </form>

        <div className="text-center pt-4 border-t border-slate-50">
          <p className="text-xs text-slate-500">
            {t('register.alreadyHave')}{' '}
            <Link to={`/login?redirect=${encodeURIComponent(redirect)}`} className="text-orange-600 font-bold hover:underline">
              {t('register.signIn')}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
