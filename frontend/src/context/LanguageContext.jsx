import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { api } from '../services/api';

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const { i18n, t } = useTranslation();
  const [language, setLanguageState] = useState(() => {
    const saved = localStorage.getItem('kisanmitra_lang');
    return ['en', 'hi', 'or'].includes(saved) ? saved : 'en';
  });

  useEffect(() => {
    if (i18n.language !== language) {
      i18n.changeLanguage(language);
    }
    document.documentElement.lang = language;
  }, [language, i18n]);

  const setLanguage = useCallback(
    async (lang, { syncProfile = true } = {}) => {
      const valid = ['en', 'hi', 'or'].includes(lang) ? lang : 'en';
      setLanguageState(valid);
      localStorage.setItem('kisanmitra_lang', valid);
      document.documentElement.lang = valid;
      await i18n.changeLanguage(valid);

      if (syncProfile && localStorage.getItem('kisanmitra_token')) {
        try {
          await api.put('/profile', { preferredLanguage: valid });
        } catch {
          // Non-blocking profile preference sync
        }
      }
    },
    [i18n]
  );

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used inside LanguageProvider');
  return ctx;
}
