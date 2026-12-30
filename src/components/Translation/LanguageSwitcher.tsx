
import { useLanguage } from './LanguageContext.tsx';

const LanguageSwitcher = () => {
  const { language, setLanguage } = useLanguage();

  return (
    <div className="relative group">
      <div className="flex items-center transition-all duration-300">
        <button
          onClick={() => setLanguage(language === 'fa' ? 'en' : 'fa')}
          className={`px-3 py-1 rounded-full flex items-center space-x-2 transition-all duration-300 ${
            language === 'en' 
              ? 'bg-blue-800 text-white' 
              : 'bg-blue-800 text-white'
          }`}
        >
          <span className="flex items-center">
            <span className="block group-hover:hidden">
              {language === 'en' ? 'EN' : 'FA'}
            </span>
            <span className="hidden group-hover:block">
              {language === 'en' ? 'فارسی' : 'English'}
            </span>
          </span>
        </button>
      </div>

      <div 
        className="absolute top-full mt-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 text-xs bg-gray-800 text-white px-2 py-1 rounded whitespace-nowrap"
        style={{ 
          left: '50%',
          transform: 'translateX(-50%)'
        }}
      >
        {language === 'fa' ? 'Switch to English' : 'تغییر به زبان فارسی'}
      </div>
    </div>
  );
};

export default LanguageSwitcher;