import { createContext, useContext, useEffect, useState } from 'react';

const LangContext = createContext();

export const LangProvider = ({ children }) => {
  // Get browser locale and default to Arabic if not supported
  const getInitialLang = () => {
    const savedLang = localStorage.getItem('lang');
    if (savedLang) return savedLang;
    
    const browserLang = navigator.language || navigator.languages[0];
    return browserLang.startsWith('ar') ? 'ar' : 'en';
  };

  const [lang, setLang] = useState(getInitialLang);
  const dir = lang === 'ar' ? 'rtl' : 'ltr';

  useEffect(() => {
    document.documentElement.dir = dir;
    document.documentElement.lang = lang;
    localStorage.setItem('lang', lang);
  }, [lang, dir]);

  const toggleLang = () => setLang((prev) => (prev === 'ar' ? 'en' : 'ar'));

  return (
    <LangContext.Provider value={{ lang, dir, toggleLang }}>
      {children}
    </LangContext.Provider>
  );
};

export const useLang = () => {
  const context = useContext(LangContext);
  if (!context) {
    throw new Error('useLang must be used within a LangProvider');
  }
  return context;
};
