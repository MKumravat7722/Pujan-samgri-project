import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { getTranslation } from '../i18n/translations';

const LocaleContext = createContext();

export function LocaleProvider({ children }) {
  const [locale, setLocale] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('locale') || 'hi';
    }
    return 'hi';
  });

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('locale', locale);
    }
  }, [locale]);

  const t = (key) => {
    const value = getTranslation(locale, key) ?? getTranslation('en', key) ?? key;
    return value;
  };

  const contextValue = useMemo(
    () => ({ locale, setLocale, t }),
    [locale],
  );

  return <LocaleContext.Provider value={contextValue}>{children}</LocaleContext.Provider>;
}

export function useLocale() {
  return useContext(LocaleContext);
}
