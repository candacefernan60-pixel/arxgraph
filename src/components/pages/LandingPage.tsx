import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import HeroBg from '../../css/images/hero-bg2.webp';
import ForceDirectedGraph from '../Authentication/ForceDirectedGraph';
import { useLanguage } from '../Translation/LanguageContext';
import translations from '../Translation/translations';
import LanguageSwitcher from '../Translation/LanguageSwitcher';

const LandingPage: React.FC = () => {
  const { language } = useLanguage();
  const t = translations[language];
  const [isOpen, setIsOpen] = useState(false);
  const toggleNavbar = () => setIsOpen(!isOpen);

  return (
    <div
      className="relative w-full h-screen overflow-hidden text-white"
      style={{ direction: language === 'fa' ? 'ltr' : 'rtl' }}
    >
      {/* بک‌گراند */}
      <div className="absolute inset-0 -z-10">
        <img
          src={HeroBg}
          alt="Background"
          className="w-full h-full object-cover"
        />
      </div>

      {/* ناوبری */}
      <nav className="flex items-center justify-between px-4 py-4 lg:px-10 "  style={{ direction: language === 'fa' ? 'rtl' : 'ltr' }}>
        {/* برند */}
        <Link to="/" className="text-xl font-bold text-white hover:text-blue-300">
          {t.brandName}
        </Link>

        {/* دکمه موبایل */}
        <button
          onClick={toggleNavbar}
          className="text-white focus:outline-none lg:hidden"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={2}
            viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round"
              d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>

        {/* آیتم‌های منو */}
        <ul className={`transition-all duration-300 z-50 lg:flex gap-6 text-sm font-light items-center
          ${isOpen
              ? 'flex flex-col absolute top-16 right-4 bg-black/80 px-6 py-4 rounded-md w-48'
              : 'hidden'
            }
          lg:static lg:bg-transparent lg:flex-row lg:w-auto`} style={{ direction: language === 'fa' ? 'ltr' : 'rtl' }}>
          <li><LanguageSwitcher /></li>
          {/* <li><Link to="/learnpage" className="hover:text-blue-300">{t.learn}</Link></li> */}
          <li><Link to="/auth/signin" className="hover:text-blue-300">{t.signin}</Link></li>
          {/* <li><Link to="/auth/signup" className="hover:text-blue-300">{t.signup}</Link></li> */}
 
        </ul>
      </nav>

      {/* محتوای اصلی */}
      <section className="flex flex-col lg:flex-row items-center justify-center h-[calc(100%-80px)] px-6 lg:px-20 gap-6 lg:gap-4 xl:gap-10">
        {/* گراف */}
        <div className="hidden lg:block lg:w-1/2  justify-center">
          <div className="w-full max-w-[600px] 2xl:max-w-[700px]">
            <ForceDirectedGraph />
          </div>
        </div>

        {/* عنوان و دکمه‌ها */}
        <div className="flex flex-col items-center text-center w-full lg:w-1/2 max-w-xl space-y-6">
          <h1 className={`text-2xl sm:text-3xl lg:text-4xl font-bold leading-snug`}>
            {t.title}
          </h1>

          <div className="flex flex-col sm:flex-row gap-4 w-full justify-center">
            {/* <Link
              to="/auth/signup"
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-md transition w-full sm:w-auto text-center"
            >
              {t.signup}
            </Link> */}
            <Link
              to="/auth/signin"
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-md transition w-full sm:w-auto text-center"
            >
              {t.signin}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;