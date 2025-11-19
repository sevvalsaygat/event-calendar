import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import AuthSession from '../utils/session';

export const useLanguage = (userLanguage?: string) => {
  const { i18n } = useTranslation();
  const hasInitialized = useRef(false);

  useEffect(() => {
    // Only run once on mount
    // Priority: saved language from localStorage > userLanguage from auth > default 'en'
    if (!hasInitialized.current) {
      // Check localStorage first - this is the source of truth for user preference
      const savedLanguage = AuthSession.getLanguage();
      
      // Normalize saved language value
      let languageToUse: string = 'en'; // Default to English
      
      if (savedLanguage) {
        const lang = typeof savedLanguage === 'string' ? savedLanguage : String(savedLanguage);
        const cleanedLang = lang.replace(/^["']|["']$/g, '').trim().split('-')[0];
        if (cleanedLang === 'en' || cleanedLang === 'tr') {
          languageToUse = cleanedLang;
        }
      } else if (userLanguage && (userLanguage === 'en' || userLanguage === 'tr')) {
        // Only use auth language if no saved preference exists
        languageToUse = userLanguage;
        // Save it to localStorage for persistence
        AuthSession.setLanguage(userLanguage);
      }
      
      // Apply the language if different from current
      const currentLang = i18n.language?.split('-')[0] || 'en';
      if (currentLang !== languageToUse) {
        i18n.changeLanguage(languageToUse);
      }
      
      hasInitialized.current = true;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Empty deps - only run once on mount

  const changeLanguage = (language: 'en' | 'tr') => {
    i18n.changeLanguage(language);
    // Always save to localStorage when language changes
    AuthSession.setLanguage(language);
  };

  return {
    currentLanguage: (i18n.language?.split('-')[0] || 'en') as 'en' | 'tr',
    changeLanguage,
  };
};
