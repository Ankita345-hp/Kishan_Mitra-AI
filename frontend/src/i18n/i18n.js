import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import enTranslation from './locales/en/translation.json';
import hiTranslation from './locales/hi/translation.json';
import orTranslation from './locales/or/translation.json';

const savedLang = (() => {
  try {
    const val = localStorage.getItem('kisanmitra_lang');
    return ['en', 'hi', 'or'].includes(val) ? val : 'en';
  } catch {
    return 'en';
  }
})();

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: enTranslation },
    hi: { translation: hiTranslation },
    or: { translation: orTranslation },
  },
  lng: savedLang,
  fallbackLng: 'en',
  supportedLngs: ['en', 'hi', 'or'],
  interpolation: {
    escapeValue: false,
  },
  saveMissing: import.meta.env.DEV,
  missingKeyHandler(lngs, ns, key) {
    if (import.meta.env.DEV) {
      console.warn(`[i18n] Missing translation key "${key}" for language(s): ${lngs.join(', ')}`);
    }
  },
});

export default i18n;
