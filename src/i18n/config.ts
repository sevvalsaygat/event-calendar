import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import enTranslations from './locales/en.json';
import trTranslations from './locales/tr.json';
import AuthSession from '../utils/session';

const resources = {
  en: {
    translation: enTranslations,
  },
  tr: {
    translation: trTranslations,
  },
};

const getInitialLanguage = () => {
  try {
    const savedLanguage = AuthSession.getLanguage();
    
    if (savedLanguage) {
      const language = typeof savedLanguage === 'string' ? savedLanguage : String(savedLanguage);
      const cleanedLang = language.replace(/^["']|["']$/g, '').trim().split('-')[0];
      
      if (cleanedLang === 'en' || cleanedLang === 'tr') {
        return cleanedLang;
      }
    }
  } catch (error) {
    console.warn('Error reading language from storage:', error);
  }
  return 'en';
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: getInitialLanguage(),
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false,
    },
  });

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === AuthSession.sessionKey_language && e.newValue) {
      try {
        let language = e.newValue;
        try {
          language = JSON.parse(e.newValue);
        } catch {
          // Already a plain string, use as-is
        }
        if (language === 'en' || language === 'tr') {
          i18n.changeLanguage(language);
        }
      } catch (error) {
        console.warn('Error handling language change from storage:', error);
      }
    }
  });
}

export default i18n;
