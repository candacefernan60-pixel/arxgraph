
import { createContext, useState, ReactNode, useContext, useEffect } from 'react';
import { LanguageKey } from "./translations";

type LanguageContextType = {
  language: LanguageKey;
  setLanguage: (lang: LanguageKey) => void;
};

const LanguageContext = createContext<LanguageContextType>({
  language: "en",
  setLanguage: () => {},
});

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const [language, setLanguage] = useState<LanguageKey>(() => {
    const savedLanguage = localStorage.getItem("language");
    
    return (savedLanguage as LanguageKey) || "fa"; 
  });

  useEffect(() => {
    localStorage.setItem("language", language);
    document.documentElement.dir = language === "fa" ? "ltr" : "ltr";
    document.documentElement.lang = language; 
  }, [language]);
  return (
    <LanguageContext.Provider value={{ language, setLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};