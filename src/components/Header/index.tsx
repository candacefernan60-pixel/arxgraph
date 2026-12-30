import { Link } from 'react-router-dom';
import DropdownMessage from './DropdownMessage';
import DropdownNotification from './DropdownNotification';
import DropdownUser from './DropdownUser';
import DarkModeSwitcher from './DarkModeSwitcher';
import LanguageSwitcher from '../Translation/LanguageSwitcher';
import { useLanguage } from '../Translation/LanguageContext';
import translations from '../Translation/translations';
import { FiSettings } from 'react-icons/fi';
import { TooltipComponent } from '@syncfusion/ej2-react-popups';
import { useEffect, useState } from 'react';
 import moment from 'jalali-moment';
const Header = (props: {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
}) => {
  const { language } = useLanguage();
  const [dateString, setDateString] = useState<string>('');
  const [timeString, setTimeString] = useState<string>('');

  // تابع جدید برای دریافت تاریخ بر اساس زبان


const fetchDate = async (lang: string) => {
  try {
    if (lang === 'fa') {
      // استفاده از کتابخانه محلی
      const now = moment();
      const jalaliDate = now.locale('fa').format('jYYYY - jMM - jDD');
      setDateString(jalaliDate);
    } else {
      // تاریخ میلادی
      const now = new Date();
      const date = now.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
      setDateString(date);
    }
  } catch (error) {
    console.error('خطا در تولید تاریخ:', error);
    
    // Fallback به تاریخ محلی
    const now = new Date();
    const date = lang === 'fa' 
      ? now.toLocaleDateString('fa-IR')
      : now.toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric'
        });
    
    setDateString(date);
  }
};

  // تابع جدید برای زمان بر اساس زبان
  const updateTime = (lang: string) => {
    const now = new Date();
    if (lang === 'fa') {
      setTimeString(now.toLocaleTimeString('fa-IR'));
    } else {
      setTimeString(now.toLocaleTimeString('en-US'));
    }
  };

  useEffect(() => {
    // بارگذاری اولیه
    fetchDate(language);
    updateTime(language);
    
    // به‌روزرسانی زمان هر ثانیه
    const timeInterval = setInterval(() => updateTime(language), 1000);
    
    return () => clearInterval(timeInterval);
  }, [language]);

  return (
    <header 
      className={`fixed top-0 z-50 w-full bg-boxdark dark:bg-boxdark shadow-md dark:shadow-none`}
      style={{ direction: language === 'fa' ? 'ltr' : 'rtl' }}
    >
      <div className="flex flex-wrap items-center justify-between px-2 py-3 shadow-2 md:px-4 2xl:px-6">
        {/* بخش بالایی - همبرگر و ابزارها */}
        <div className="flex w-full items-center justify-between">
          <div className="flex items-center gap-2 sm:gap-4 lg:hidden">
            <button
              aria-controls="sidebar"
              onClick={(e) => {
                e.stopPropagation();
                props.setSidebarOpen(!props.sidebarOpen);
              }}
              className="z-99999 block rounded-sm border border-stroke bg-boxdark p-1 shadow-sm dark:border-strokedark dark:bg-boxdark lg:hidden"
            >
              <span className="relative block h-5.5 w-5.5 cursor-pointer">
                <span className="block absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-4">
                  <span 
                    className={`block absolute h-0.5 w-full bg-white rounded-sm transform transition duration-300 ${
                      props.sidebarOpen ? 'rotate-45 top-0' : 'top-0 -translate-y-1.5'
                    }`}
                  ></span>
                  <span 
                    className={`block absolute h-0.5 w-full bg-white rounded-sm transition duration-300 ${
                      props.sidebarOpen ? 'opacity-0' : 'opacity-100'
                    }`}
                  ></span>
                  <span 
                    className={`block absolute h-0.5 w-full bg-white rounded-sm transform transition duration-300 ${
                      props.sidebarOpen ? '-rotate-45 top-0' : 'top-0 translate-y-1.5'
                    }`}
                  ></span>
                </span>
              </span>
            </button>
            <Link className="block flex-shrink-0 lg:hidden" to="/">
              {/* <img src={LogoIcon} alt="Logo" /> */}
            </Link>
          </div>

          {/* تاریخ و زمان در دسکتاپ */}
          <div className="hidden sm:flex items-center text-white">
            <span id="calendar" className="text-sm font-medium mr-4">{dateString}</span>
            <span id="time" className="text-sm font-medium mr-4">{timeString}</span>
          </div>

          <div className="flex items-center gap-3 2xsm:gap-7">
            <ul className="flex items-center gap-2 2xsm:gap-4">
              <div className="flex justify-center px-0 mr-0 text-center md:mx-[0px] relative">
                <LanguageSwitcher />
              </div>
              <DarkModeSwitcher />
              <DropdownNotification />
              {/* <DropdownMessage /> */}
            </ul>
            <DropdownUser />
          </div>
        </div>

        {/* تاریخ و زمان در موبایل (پایین) */}
        <div className="sm:hidden w-full mt-1 text-center">
          <div className="flex items-center justify-center text-white">
            <span id="calendar" className="text-xs font-medium mr-2">{dateString}</span>
            <span id="time" className="text-xs font-medium">{timeString}</span>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;