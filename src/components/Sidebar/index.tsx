import React, { useEffect, useRef, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import SidebarLinkGroup from './SidebarLinkGroup';
import { useLanguage } from '../Translation/LanguageContext';
import translations from '../Translation/translations';

interface SidebarProps {
  sidebarOpen: boolean;
  setSidebarOpen: (arg: boolean) => void;
}

const Sidebar = ({ sidebarOpen, setSidebarOpen }: SidebarProps) => {
  const location = useLocation();
  const { pathname } = location;

  const trigger = useRef<any>(null);
  const sidebar = useRef<any>(null);
  const { language } = useLanguage();
  const t = translations[language]  
  const storedSidebarExpanded = localStorage.getItem('sidebar-expanded');
  const [sidebarExpanded, setSidebarExpanded] = useState(
    storedSidebarExpanded === null ? false : storedSidebarExpanded === 'true'
  );

  // close on click outside
  useEffect(() => {
    const clickHandler = ({ target }: MouseEvent) => {
      if (!sidebar.current || !trigger.current) return;
      if (
        !sidebarOpen ||
        sidebar.current.contains(target) ||
        trigger.current.contains(target)
      )
        return;
      setSidebarOpen(false);
    };
    document.addEventListener('click', clickHandler);
    return () => document.removeEventListener('click', clickHandler);
  });

  // close if the esc key is pressed
  useEffect(() => {
    const keyHandler = ({ keyCode }: KeyboardEvent) => {
      if (!sidebarOpen || keyCode !== 27) return;
      setSidebarOpen(false);
    };
    document.addEventListener('keydown', keyHandler);
    return () => document.removeEventListener('keydown', keyHandler);
  });

  useEffect(() => {
    localStorage.setItem('sidebar-expanded', sidebarExpanded.toString());
    if (sidebarExpanded) {
      document.querySelector('body')?.classList.add('sidebar-expanded');
    } else {
      document.querySelector('body')?.classList.remove('sidebar-expanded');
    }
  }, [sidebarExpanded]);

  return (
    <aside
    ref={sidebar}
    className={` fixed z-50 w-64 overflow-y-auto  ease-in-out
            top-19.5  
            lg:top-14 
            md:top-14 
            sm:top-19 h-screen transform  bg-boxdark transition-all duration-300  dark:bg-boxdark lg:translate-x-2 
     ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} 
    ${language === 'fa' ? 'lg:right-0 ' : 'lg:left-[-10px]'}`}
  style={{ direction: language === 'fa' ? 'rtl' : 'ltr' }}
>
      {/* <!-- SIDEBAR HEADER --> */}
      <div className="flex items-center justify-between gap-0 px-5 py-2 lg:py-3 sm:py-5 ">
        <NavLink to="/dashboard"> <span className="block text-2x1 text-center justiy-center  font-bold hover:text-gray-500   text-gray-100 ">
          {t.brandName}
        </span>
        
        </NavLink>

        <button
          ref={trigger}
          onClick={() => setSidebarOpen(!sidebarOpen)}
          aria-controls="sidebar"
          aria-expanded={sidebarOpen}
          className="block lg:hidden"
        >
          <svg
            className="fill-current"
            width="20"
            height="18"
            viewBox="0 0 20 18"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M19 8.175H2.98748L9.36248 1.6875C9.69998 1.35 9.69998 0.825 9.36248 0.4875C9.02498 0.15 8.49998 0.15 8.16248 0.4875L0.399976 8.3625C0.0624756 8.7 0.0624756 9.225 0.399976 9.5625L8.16248 17.4375C8.31248 17.5875 8.53748 17.7 8.76248 17.7C8.98748 17.7 9.17498 17.625 9.36248 17.475C9.69998 17.1375 9.69998 16.6125 9.36248 16.275L3.02498 9.8625H19C19.45 9.8625 19.825 9.4875 19.825 9.0375C19.825 8.55 19.45 8.175 19 8.175Z"
              fill=""
            />
          </svg>
        </button>
      </div>
      {/* <!-- SIDEBAR HEADER --> */}

      <div className="no-scrollbar flex flex-col overflow-auto lg:mt-[-20px] sm:mt-[30px] duration-300 ease-linear ">
        {/* <!-- Sidebar Menu --> */}
        <nav className="mt-0 py-0 px-3 lg:mt-9 lg:px-1 text-center ">
          {/* <!-- Menu Group --> */}
          <div>
            <h3 className="mb-2 text-center text-sm font-semibold text-bodydark2">
              {t.Sidebar_text1}
            </h3>

            <ul className="mb-6 flex flex-col gap-1.5">
              {/* <!-- Menu Item Dashboard --> */}
              <SidebarLinkGroup
                activeCondition={
                  pathname === '/' || pathname.includes('dashboard')
                }
              >
                {(handleClick, open) => {
                  return (
                    <React.Fragment>
                      <NavLink
                        to="#"
                        className={`group relative flex items-center gap-2.5 rounded-sm px-4 py-2 font-medium text-bodydark1 duration-300 ease-in-out hover:bg-graydark dark:hover:bg-meta-4 ${
                          (pathname === '/' ||
                            pathname.includes('dashboard')) &&
                          'bg-graydark dark:bg-meta-4'
                        }`}
                        onClick={(e) => {
                          e.preventDefault();
                          sidebarExpanded
                            ? handleClick()
                            : setSidebarExpanded(true);
                        }}
                      >
                        <svg
                          className="fill-current"
                          width="18"
                          height="18"
                          viewBox="0 0 18 18"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            d="M6.10322 0.956299H2.53135C1.5751 0.956299 0.787598 1.7438 0.787598 2.70005V6.27192C0.787598 7.22817 1.5751 8.01567 2.53135 8.01567H6.10322C7.05947 8.01567 7.84697 7.22817 7.84697 6.27192V2.72817C7.8751 1.7438 7.0876 0.956299 6.10322 0.956299ZM6.60947 6.30005C6.60947 6.5813 6.38447 6.8063 6.10322 6.8063H2.53135C2.2501 6.8063 2.0251 6.5813 2.0251 6.30005V2.72817C2.0251 2.44692 2.2501 2.22192 2.53135 2.22192H6.10322C6.38447 2.22192 6.60947 2.44692 6.60947 2.72817V6.30005Z"
                            fill=""
                          />
                          <path
                            d="M15.4689 0.956299H11.8971C10.9408 0.956299 10.1533 1.7438 10.1533 2.70005V6.27192C10.1533 7.22817 10.9408 8.01567 11.8971 8.01567H15.4689C16.4252 8.01567 17.2127 7.22817 17.2127 6.27192V2.72817C17.2127 1.7438 16.4252 0.956299 15.4689 0.956299ZM15.9752 6.30005C15.9752 6.5813 15.7502 6.8063 15.4689 6.8063H11.8971C11.6158 6.8063 11.3908 6.5813 11.3908 6.30005V2.72817C11.3908 2.44692 11.6158 2.22192 11.8971 2.22192H15.4689C15.7502 2.22192 15.9752 2.44692 15.9752 2.72817V6.30005Z"
                            fill=""
                          />
                          <path
                            d="M6.10322 9.92822H2.53135C1.5751 9.92822 0.787598 10.7157 0.787598 11.672V15.2438C0.787598 16.2001 1.5751 16.9876 2.53135 16.9876H6.10322C7.05947 16.9876 7.84697 16.2001 7.84697 15.2438V11.7001C7.8751 10.7157 7.0876 9.92822 6.10322 9.92822ZM6.60947 15.272C6.60947 15.5532 6.38447 15.7782 6.10322 15.7782H2.53135C2.2501 15.7782 2.0251 15.5532 2.0251 15.272V11.7001C2.0251 11.4188 2.2501 11.1938 2.53135 11.1938H6.10322C6.38447 11.1938 6.60947 11.4188 6.60947 11.7001V15.272Z"
                            fill=""
                          />
                          <path
                            d="M15.4689 9.92822H11.8971C10.9408 9.92822 10.1533 10.7157 10.1533 11.672V15.2438C10.1533 16.2001 10.9408 16.9876 11.8971 16.9876H15.4689C16.4252 16.9876 17.2127 16.2001 17.2127 15.2438V11.7001C17.2127 10.7157 16.4252 9.92822 15.4689 9.92822ZM15.9752 15.272C15.9752 15.5532 15.7502 15.7782 15.4689 15.7782H11.8971C11.6158 15.7782 11.3908 15.5532 11.3908 15.272V11.7001C11.3908 11.4188 11.6158 11.1938 11.8971 11.1938H15.4689C15.7502 11.1938 15.9752 11.4188 15.9752 11.7001V15.272Z"
                            fill=""
                          />
                        </svg>
                       {t.Sidebar_btn1}
                       <svg
    className={`shrink-0 transform transition-transform  left-2 duration-200 ${
      open ? 'rotate-180' : ''
    }`}
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M6 9L12 15L18 9"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
                      </NavLink>
                      {/* <!-- Dropdown Menu Start --> */}
                      <div
  className={`transform transition-all duration-300 ease-in-out ${
    !open ? 'max-h-0 opacity-0' : 'max-h-96 opacity-100'
  } `}
>
  {/* overflow-hidden */}
<ul className="mt-2 p-1 flex flex-col gap-3 pl-6">
  <li>
    <NavLink
      to="/dashboard"
      className={({ isActive }) =>
        `group relative flex items-center gap-3 rounded-lg px-4 py-2 text-sm transition-all duration-200 ${
          isActive 
         ? 'bg-primary text-white shadow-md' 
            : 'text-bodydark2 hover:bg-gray-100 dark:hover:bg-meta-4'}`
      }
    >
      <span className="h-1 w-1 rounded-full bg-bodydark2 ml-2" />
      {t.Sidebar_btn2_1}
    </NavLink>
  </li>
</ul>
                      </div>
                      {/* <!-- Dropdown Menu End --> */}
                    </React.Fragment>
                  );
                }}
              </SidebarLinkGroup>
             {/* Wallet Tracking */}
  <SidebarLinkGroup activeCondition={pathname.includes('/wallets')}>
    {(handleClick, open) => (
      <React.Fragment>
      <NavLink
  to="#"
  className={`group relative flex items-center gap-3 rounded-lg px-4 py-3 font-medium text-bodydark1 duration-200 ease-in-out hover:bg-graydark dark:hover:bg-meta-4 ${
    pathname.includes('/wallets') ? 'bg-graydark dark:bg-meta-4' : ''
  }`}
  onClick={(e) => {
    e.preventDefault();
    sidebarExpanded ? handleClick() : setSidebarExpanded(true);
  }}
>
<svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
 <path d="M16.5 14H16.51M3 5V19C3 20.1046 3.89543 21 5 21H19C20.1046 21 21 20.1046 21 19V9C21 7.89543 20.1046 7 19 7L5 7C3.89543 7 3 6.10457 3 5ZM3 5C3 3.89543 3.89543 3 5 3H17M17 14C17 14.2761 16.7761 14.5 16.5 14.5C16.2239 14.5 16 14.2761 16 14C16 13.7239 16.2239 13.5 16.5 13.5C16.7761 13.5 17 13.7239 17 14Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"/>
 </svg>
  
  <span className="flex-1">{t.Sidebar_btn2}</span>
  
  <svg
    className={`shrink-0 transform transition-transform  left-2 duration-200 ${
      open ? 'rotate-180' : ''
    }`}
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M6 9L12 15L18 9"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
</NavLink>

<div
  className={`transform overflow-hidden transition-all duration-200 ease-out ${
    !open ? 'max-h-0 opacity-0' : 'max-h-48 opacity-100'
  }`}
>
  <ul className="mt-2 space-y-1.5 pl-4">
    <li>
      <NavLink
        to="/wallethistory"
        className={({isActive}) => 
          `flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm transition-colors 
          ${isActive 
            ? 'bg-primary text-white shadow-md' 
            : 'text-bodydark2 hover:bg-gray-100 dark:hover:bg-meta-4'}`
        }
      >
        <span className="h-1.5 w-1.5 rounded-full bg-current opacity-60" />
        {t.Sidebar_btn1_link}
      </NavLink>
    </li>
    <li>
     
    </li>
  </ul>
</div>
      </React.Fragment>
    )}
  </SidebarLinkGroup>



<SidebarLinkGroup activeCondition={pathname.includes('/graph')}>
  {(handleClick, open) => (
    <React.Fragment>
      <NavLink
        to="graphshow1"
        className={`group relative flex items-center gap-3 rounded-lg px-4 py-3 font-medium text-bodydark1 transition-all duration-200 hover:bg-graydark dark:hover:bg-meta-4 ${
          pathname.includes('/graph') ? 'bg-graydark dark:bg-meta-4' : ''
        }`}
        onClick={(e) => {
          e.preventDefault();
          handleClick();
        }}
      >
        <svg
          className="shrink-0 fill-current"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M3 13.125C3 12.504 3.504 12 4.125 12H6C6.621 12 7.125 12.504 7.125 13.125V19.875C7.125 20.496 6.621 21 6 21H4.125C3.504 21 3 20.496 3 19.875V13.125Z"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <path
            d="M10.125 6.375C10.125 5.754 10.629 5.25 11.25 5.25H13.125C13.746 5.25 14.25 5.754 14.25 6.375V19.875C14.25 20.496 13.746 21 13.125 21H11.25C10.629 21 10.125 20.496 10.125 19.875V6.375Z"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <path
            d="M17.25 2.625C17.25 2.004 17.754 1.5 18.375 1.5H20.25C20.871 1.5 21.375 2.004 21.375 2.625V19.875C21.375 20.496 20.871 21 20.25 21H18.375C17.754 21 17.25 20.496 17.25 19.875V2.625Z"
            stroke="currentColor"
            strokeWidth="1.5"
          />
        </svg>

        <span className="flex-1">{t.Sidebar_btn4}</span> 
        <svg
          className={`shrink-0 transform transition-transform duration-200 ${
            open ? 'rotate-180' : ''
          }`}
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M6 9L12 15L18 9"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </NavLink>

      <div
        className={`transform overflow-hidden transition-all duration-200 ease-out ${
          !open ? 'max-h-0 opacity-0' : 'max-h-48 opacity-100'
        }`}
      >
        <ul className="mt-2 space-y-1.5 pl-4">
      
          <li>
            <NavLink
              to="walletdetails"
              className={({isActive}) => 
                `flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm transition-colors
                ${isActive 
                  ? 'bg-primary text-white shadow-md' 
            : 'text-bodydark2 hover:bg-gray-100 dark:hover:bg-meta-4'}`
              }
            >
              <span className="h-1.5 w-1.5 rounded-full bg-current opacity-60" />
              {t.Sidebar_btn4_1}
            </NavLink>
          </li>
           <li>
            <NavLink
              to="graphview"
              className={({isActive}) => 
                `flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm transition-colors
                ${isActive 
                  ? 'bg-primary text-white shadow-md' 
            : 'text-bodydark2 hover:bg-gray-100 dark:hover:bg-meta-4'}`
              }
            >
              <span className="h-1.5 w-1.5 rounded-full bg-current opacity-60" />
              {t.Sidebar_btn4_2}
            </NavLink>
          </li>
        </ul>
      </div>
    </React.Fragment>
  )}
</SidebarLinkGroup>

            </ul>
          </div>
        </nav>
        {/* <!-- Sidebar Menu --> */}
      </div>
    </aside>
  );
};

export default Sidebar;
