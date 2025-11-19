import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import AuthSession from '../utils/session';

export const useLanguage = (userLanguage?: string) => {
  const { i18n } = useTranslation();
  const hasInitialized = useRef(false);

  useEffect(() => {
    if (!hasInitialized.current) {
      const savedLanguage = AuthSession.getLanguage();
      
      let languageToUse: string = 'en';
      
      if (savedLanguage) {
        const lang = typeof savedLanguage === 'string' ? savedLanguage : String(savedLanguage);
        const cleanedLang = lang.replace(/^["']|["']$/g, '').trim().split('-')[0];
        if (cleanedLang === 'en' || cleanedLang === 'tr') {
          languageToUse = cleanedLang;
        }
      } else if (userLanguage && (userLanguage === 'en' || userLanguage === 'tr')) {
        languageToUse = userLanguage;
        AuthSession.setLanguage(userLanguage);
      }
      
      const currentLang = i18n.language?.split('-')[0] || 'en';
      if (currentLang !== languageToUse) {
        i18n.changeLanguage(languageToUse);
      }
      
      hasInitialized.current = true;
    }
  }, []);

  const changeLanguage = (language: 'en' | 'tr') => {
    i18n.changeLanguage(language);
    AuthSession.setLanguage(language);
  };

  return {
    currentLanguage: (i18n.language?.split('-')[0] || 'en') as 'en' | 'tr',
    changeLanguage,
  };
};
