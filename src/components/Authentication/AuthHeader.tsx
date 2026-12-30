import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../Translation/LanguageContext';
import translations from '../Translation/translations';
import LanguageSwitcher from '../Translation/LanguageSwitcher';
import DarkModeSwitcher from '../Header/DarkModeSwitcher';
import { Menu, X } from 'lucide-react';

const AuthHeader: React.FC = () => {
  const { language } = useLanguage();
  const t = translations[language];
  const [isOpen, setIsOpen] = useState(false);

  const toggleMenu = () => setIsOpen(!isOpen);

  const linkClasses =
    "text-sm text-white hover:text-gray-200 dark:text-gray-300 dark:hover:text-white transition";

  return (
    <header
      className="bg-[rgb(23,11,100)] p-4 md:px-6 flex flex-col md:flex-row justify-between items-center relative"
      style={{ direction: language === 'fa' ? 'rtl' : 'ltr' }}
    >

      <div className="w-full flex justify-between items-center md:w-auto">
        <Link to="/" className="text-white font-semibold text-lg">
          {t.brandName}
        </Link>
        <button
          onClick={toggleMenu}
          className="md:hidden text-white focus:outline-none transition"
        >
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>


      <nav
        className={`
          w-full md:w-auto md:flex md:items-center
          flex-col md:flex-row 
          absolute md:static left-0 top-full z-40 
          bg-[rgb(23,11,100)] md:bg-transparent 
          transition-all duration-300 ease-in-out
          ${isOpen ? 'opacity-100 max-h-screen py-4 px-6' : 'hidden'}
          md:opacity-100 md:max-h-full md:flex md:gap-6
        `}
      >
        <ul className="flex flex-col md:flex-row gap-4 md:gap-6 items-start md:items-center">
          {/* <li><Link to="/learnpage" className={linkClasses}>{t.learn}</Link></li> */}
          <li><Link to="/auth/signin" className={linkClasses}>{t.signin}</Link></li>
          {/* <li><Link to="/auth/signup" className={linkClasses}>{t.signup}</Link></li> */}
          <li className="flex gap-3 mt-2 md:mt-0">
            <DarkModeSwitcher />
            <LanguageSwitcher />
          </li>
        </ul>
      </nav>
    </header>
  );
};

export default AuthHeader;