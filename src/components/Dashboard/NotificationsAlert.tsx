import React, { useState } from 'react';
import { useLanguage } from "../Translation/LanguageContext";
import translations from "../Translation/translations";

const NotificationsAlert: React.FC = () => {
  const [alerts, setAlerts] = useState([
    { id: 1, message: 'ولت با نام  رضا استعلام ناموفق بود', date: '2024-03-15', isRead: false },
    { id: 2, message: 'درخواست بررسی کیف پول با نام  ... انجام شد!', date: '2024-03-16', isRead: true },
    { id: 3, message: 'جهت اطلاع از تغییرات جدید کلیک کنید!', date: '2024-03-17', isRead: false },
  ]);

  const markAllAsRead = () => {
    setAlerts(alerts.map(alert => ({ ...alert, isRead: true })));
  };

  const { language } = useLanguage();

  return (
    <div className="rounded-xl border bg-white flex flex-col text-dark dark:text-white dark:bg-gray-800 dark:border-gray-600 h-63">
      <div className="dark:text-white p-4 rounded-xl shadow-lg w-full dark:bg-gray-800 dark:border-gray-600 h-full flex flex-col">
        <div className="notifications-alert flex-1">
          <h6 className="text-2xl font-semibold text-center mb-4">
            {translations[language].mainpage_box3_title}
          </h6>
          
          <div className="space-y-0 flex-1 overflow-y-auto  max-h-[110px]">
            {alerts.map((alert) => (
              <div 
                key={alert.id}
                className={`p-2 rounded-lg border text-sm ${
                  !alert.isRead 
                    ? 'bg-blue-50 border-blue-200 dark:bg-blue-900/20 dark:border-blue-800'
                    : 'bg-gray-50 border-gray-200 dark:bg-gray-900/20 dark:border-gray-700'
                }`}
              >
                <div className=" flex  justify-between items-start gap-20">
                  <span className={`${!alert.isRead ? 'font-semibold' : 'gap-5'} break-words gap-20`}>
                    {alert.message}
                  </span>
                  {!alert.isRead && (
                    <span className="h-2 w-2 bg-blue-500 inline rounded-full ml-2 mt-1.5 flex-shrink-0 gap-20" />
                  )}
                </div>
                <div className=" text-xs text-gray-500 inline dark:text-gray-400 mt-1 gap-20">
                  {alert.date}
                </div>
              </div>
            ))}
          </div>

          <button
            onClick={markAllAsRead}
            className="mt-4 w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition dark:bg-blue-700 dark:hover:bg-blue-800 text-sm md:text-base"
          >
            {translations[language].mainpage_box3_button}
          </button>
        </div>
      </div>
    </div>
  );
};

export default NotificationsAlert;