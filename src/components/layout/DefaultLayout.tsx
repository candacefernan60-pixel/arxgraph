import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Header from '../Header/index';
import Sidebar from '../Sidebar/index';
import { useLanguage } from '../Translation/LanguageContext';

const DefaultLayout: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { language } = useLanguage();

  return (
    <div className={`dark:bg-boxdark-2 dark:text-bodydark flex h-screen ${language === 'fa' ? 'text-right' : 'text-left'}`}>
      <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

      <div className="flex flex-col flex-1 overflow-hidden">
        <Header sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

        <main
          className={`flex-1 overflow-auto pt-16 transition-all duration-300 px-2 sm:px-6 md:px-8 lg:px-4 sm:mt-5  mt-8 lg:mt-0  ${
            language === 'fa' ? 'lg:pr-72' : 'lg:pl-72'
          }`}
        >
          <div
            className="mx-auto w-full 
              max-w-screen-xl 
              sm:max-w-screen-xl 
              md:max-w-screen-xl 
              lg:max-w-screen-2xl 
              2xl:max-w-screen-3xl 
              3xl:max-w-screen-4xl 
              4xl:max-w-screen-5xl"
          >
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default DefaultLayout;
