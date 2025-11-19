import { useTranslation } from "react-i18next";
import AuthSession from "../../utils/session";
import "../profileCalendar.scss";

const LanguageSelector = () => {
  const { t, i18n } = useTranslation();

  // Get base language code (e.g., 'tr' from 'tr-TR' or 'tr')
  const currentLang = i18n.language.split('-')[0];

  const handleLanguageChange = (lang: 'en' | 'tr') => {
    i18n.changeLanguage(lang).catch((err) => {
      console.error('Error changing language:', err);
    });
    AuthSession.setLanguage(lang);
  };

  return (
    <div className="language-selector">
      <button
        className={`language-button ${currentLang === 'tr' ? 'active' : ''}`}
        onClick={() => handleLanguageChange('tr')}
        aria-label={t("turkish")}
        title={t("turkish")}
      >
        TR
      </button>
      <button
        className={`language-button ${currentLang === 'en' ? 'active' : ''}`}
        onClick={() => handleLanguageChange('en')}
        aria-label={t("english")}
        title={t("english")}
      >
        EN
      </button>
    </div>
  );
};

export default LanguageSelector;
