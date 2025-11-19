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

// Get language from localStorage, default to 'en'
// This ensures the saved language preference persists after page refresh
const getInitialLanguage = () => {
  try {
    const savedLanguage = AuthSession.getLanguage();
    
    if (savedLanguage) {
      // Handle both string values and parsed JSON strings
      const language = typeof savedLanguage === 'string' ? savedLanguage : String(savedLanguage);
      // Remove quotes if present (from JSON stringification) and get base code
      const cleanedLang = language.replace(/^["']|["']$/g, '').trim().split('-')[0];
      
      if (cleanedLang === 'en' || cleanedLang === 'tr') {
        return cleanedLang;
      }
    }
  } catch (error) {
    // If there's any error reading language, default to 'en'
    console.warn('Error reading language from storage:', error);
  }
  // Default to English if no saved preference found
  return 'en';
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: getInitialLanguage(),
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false, // React already escapes values
    },
    // Don't use LanguageDetector since we handle language storage manually
    // This prevents conflicts with our custom storage implementation
  });

// Watch for language changes in session storage
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === AuthSession.sessionKey_language && e.newValue) {
      try {
        // Try to parse JSON, if it fails use the value as-is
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
