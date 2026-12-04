import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import ar from './ar';

const LanguageContext = createContext();
const STORAGE_KEY = 'language';

// Arabic is the primary experience and ships with the app; English loads on demand.
const dictionaries = { ar };
const lazyDictionaries = { en: () => import('./en') };

export function getInitialLanguage() {
  if (typeof window === 'undefined') return 'ar';
  return localStorage.getItem(STORAGE_KEY) === 'en' ? 'en' : 'ar';
}

export async function loadLanguage(language) {
  if (!dictionaries[language] && lazyDictionaries[language]) {
    dictionaries[language] = (await lazyDictionaries[language]()).default;
  }
}

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(getInitialLanguage);

  useEffect(() => {
    document.body.classList.remove('en', 'ar');
    document.body.classList.add(language);
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
  }, [language]);

  const toggleLanguage = useCallback(() => {
    const next = language === 'en' ? 'ar' : 'en';
    // Switch only once the dictionary is here, so the page never shows raw keys.
    return loadLanguage(next).then(() => {
      // Persist only an explicit choice, so a default never overwrites storage.
      localStorage.setItem(STORAGE_KEY, next);
      setLanguage(next);
    });
  }, [language]);

  const t = useCallback(
    (key) => dictionaries[language]?.[key] || dictionaries.ar[key] || key,
    [language],
  );
  const value = useMemo(() => ({ language, toggleLanguage, t }), [language, toggleLanguage, t]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return context;
}
