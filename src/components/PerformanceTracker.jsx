import { useState, useEffect, useMemo } from 'react';
import { useLang } from '../context/LangContext';
import { useTheme } from '../context/ThemeContext';
import { translations } from '../i18n/translations';

const PerformanceTracker = ({ tasks }) => {
  const [dailyTargetHours, setDailyTargetHours] = useState(8);
  const { lang, dir } = useLang();
  const { theme } = useTheme();
  const t = translations[lang];

  // Load daily target hours from localStorage on component mount
  useEffect(() => {
    const savedTargetHours = localStorage.getItem('dailyTargetHours');
    if (savedTargetHours) {
      setDailyTargetHours(parseFloat(savedTargetHours));
    }
  }, []);

  // Save daily target hours to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('dailyTargetHours', dailyTargetHours.toString());
  }, [dailyTargetHours]);

  // Calculate productivity metrics
  const { totalHours, productivity, status, statusColor, statusIcon } = useMemo(() => {
    const total = tasks.reduce((sum, task) => sum + task.hours, 0);
    const productivityValue = dailyTargetHours > 0 ? (total / dailyTargetHours) * 100 : 0;
    
    let statusText, color, icon;
    if (productivityValue >= 100) {
      statusText = t.excellent || "ممتاز";
      color = "text-green-600 dark:text-green-400";
      icon = "✅";
    } else if (productivityValue >= 80) {
      statusText = t.good || "جيد";
      color = "text-yellow-600 dark:text-yellow-400";
      icon = "🟡";
    } else {
      statusText = t.low || "منخفض";
      color = "text-red-600 dark:text-red-400";
      icon = "🔴";
    }

    return {
      totalHours: total,
      productivity: productivityValue,
      status: statusText,
      statusColor: color,
      statusIcon: icon
    };
  }, [tasks, dailyTargetHours, t]);

  const handleTargetHoursChange = (e) => {
    const value = parseFloat(e.target.value);
    if (!isNaN(value) && value > 0) {
      setDailyTargetHours(value);
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-4 sm:p-6 lg:sticky lg:top-6" dir={dir}>
      <h2 className="text-lg sm:text-xl font-semibold text-gray-800 dark:text-gray-200 mb-3 sm:mb-4 flex items-center gap-2">
        <span>📊</span>
        {t.dailyProductivityReport || 'تقرير الإنتاجية اليومية'}
      </h2>
      
      {/* Daily Target Hours Input */}
      <div className="mb-4 sm:mb-6">
        <label htmlFor="dailyTargetHours" className="block text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          {t.dailyTarget || 'الهدف اليومي'} ({t.hours || 'ساعات'})
        </label>
        <input
          type="number"
          id="dailyTargetHours"
          value={dailyTargetHours}
          onChange={handleTargetHoursChange}
          min="0.5"
          step="0.5"
          className="responsive-input w-full px-2 sm:px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
        />
      </div>

      {/* Performance Stats */}
      <div className="space-y-3 sm:space-y-4">
        {/* Total Hours Completed */}
        <div className="flex justify-between items-center p-2 sm:p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
          <span className="text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300">{t.totalHoursCompleted || 'إجمالي الساعات المنجزة'}:</span>
          <span className="text-base sm:text-lg font-bold text-gray-900 dark:text-gray-100">{totalHours.toFixed(1)}h</span>
        </div>

        {/* Daily Target */}
        <div className="flex justify-between items-center p-2 sm:p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
          <span className="text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300">{t.dailyTarget || 'الهدف اليومي'}:</span>
          <span className="text-base sm:text-lg font-bold text-gray-900 dark:text-gray-100">{dailyTargetHours}h</span>
        </div>

        {/* Productivity Percentage */}
        <div className="flex justify-between items-center p-2 sm:p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
          <span className="text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300">{t.productivity || 'الإنتاجية'}:</span>
          <div className="flex items-center gap-1 sm:gap-2">
            <span className="text-base sm:text-lg font-bold text-gray-900 dark:text-gray-100">{productivity.toFixed(0)}%</span>
            <span className="text-xs sm:text-sm">
              {productivity >= 100 ? "🔺" : productivity >= 80 ? "🔻" : "🔻"}
            </span>
            <span className="text-xs text-gray-500 dark:text-gray-400 hidden sm:inline">
              {productivity >= 100 ? (t.moreThanExpected || "(أكثر من المتوقع)") : productivity >= 80 ? (t.lessThanExpected || "(أقل من المتوقع)") : (t.lessThanExpected || "(أقل من المتوقع)")}
            </span>
          </div>
        </div>

        {/* Status */}
        <div className="flex justify-between items-center p-2 sm:p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
          <span className="text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300">{t.status || 'الحالة'}:</span>
          <div className="flex items-center gap-1 sm:gap-2">
            <span className="text-base sm:text-lg">{statusIcon}</span>
            <span className={`text-base sm:text-lg font-bold ${statusColor}`}>{status}</span>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mt-4 sm:mt-6">
        <div className="flex justify-between text-xs sm:text-sm text-gray-600 dark:text-gray-400 mb-2">
          <span>{t.progress || 'التقدم'}</span>
          <span>{productivity.toFixed(0)}%</span>
        </div>
        <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-2 sm:h-3">
          <div 
            className={`h-2 sm:h-3 rounded-full transition-all duration-300 ${
              productivity >= 100 ? 'bg-green-500 dark:bg-green-400' : 
              productivity >= 80 ? 'bg-yellow-500 dark:bg-yellow-400' : 'bg-red-500 dark:bg-red-400'
            }`}
            style={{ width: `${Math.min(productivity, 100)}%` }}
          ></div>
        </div>
      </div>

      {/* Additional Stats */}
      <div className="mt-4 sm:mt-6 pt-3 sm:pt-4 border-t border-gray-200 dark:border-gray-600">
        <div className="grid grid-cols-2 gap-3 sm:gap-4 text-center">
          <div>
            <div className="text-lg sm:text-2xl font-bold text-blue-600 dark:text-blue-400">{tasks.length}</div>
            <div className="text-xs text-gray-500 dark:text-gray-400">{t.totalTasks || 'إجمالي المهام'}</div>
          </div>
          <div>
            <div className="text-lg sm:text-2xl font-bold text-green-600 dark:text-green-400">
              {tasks.filter(task => task.status === 'Done' || task.status === 'Closed').length}
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400">{t.completedTasks || 'مهام مكتملة'}</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PerformanceTracker;
