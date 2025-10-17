import React, { useState } from 'react';
import { useLang } from '../context/LangContext';
import { translations } from '../i18n/translations';

const DateDisplay = ({ dateString, className = "" }) => {
  const [dateLanguage, setDateLanguage] = useState('ar'); // Default to Arabic
  const { lang } = useLang();
  const t = translations[lang];

  const formatDate = (dateStr, language) => {
    const date = new Date(dateStr);
    
    if (language === 'ar') {
      // Arabic formatting
      const dayNames = {
        0: t.sunday,
        1: t.monday,
        2: t.tuesday,
        3: t.wednesday,
        4: t.thursday,
        5: t.friday,
        6: t.saturday
      };
      
      const monthNames = {
        0: t.january,
        1: t.february,
        2: t.march,
        3: t.april,
        4: t.may,
        5: t.june,
        6: t.july,
        7: t.august,
        8: t.september,
        9: t.october,
        10: t.november,
        11: t.december
      };
      
      const dayName = dayNames[date.getDay()];
      const monthName = monthNames[date.getMonth()];
      const day = date.getDate();
      const year = date.getFullYear();
      
      return `${dayName}، ${day} ${monthName} ${year}`;
    } else {
      // English formatting
      return date.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    }
  };

  const toggleDateLanguage = () => {
    setDateLanguage(prev => prev === 'ar' ? 'en' : 'ar');
  };

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <span className="text-gray-600 dark:text-gray-400 text-sm sm:text-base">
        {formatDate(dateString, dateLanguage)}
      </span>
      <button
        onClick={toggleDateLanguage}
        className="px-2 py-1 text-xs bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded transition-colors duration-200"
        title={dateLanguage === 'ar' ? t.switchToEnglish : t.switchToArabic}
      >
        {dateLanguage === 'ar' ? 'EN' : 'عربي'}
      </button>
    </div>
  );
};

export default DateDisplay;


