import { useMemo } from 'react';
import { useLang } from '../context/LangContext';
import { useTheme } from '../context/ThemeContext';
import { translations } from '../i18n/translations';
import { calculateElapsedTime } from '../utils/plannerStore';

const PlannerSummary = ({ tasks }) => {
  const { lang, dir } = useLang();
  const { theme } = useTheme();
  const t = translations[lang];

  const summary = useMemo(() => {
    let totalPlannedHours = 0;
    let totalActualMinutes = 0;
    let completedTasks = 0;
    let inProgressTasks = 0;
    let notStartedTasks = 0;

    tasks.forEach(task => {
      totalPlannedHours += task.plannedHours;
      
      // Add stored actual minutes
      totalActualMinutes += task.actualMinutes;
      
      // Add current elapsed time if timer is running
      if (task.timer.running) {
        totalActualMinutes += calculateElapsedTime(task);
      }
      
      // Count tasks by status
      switch (task.status) {
        case 'Done':
          completedTasks++;
          break;
        case 'InProgress':
          inProgressTasks++;
          break;
        case 'NotStarted':
          notStartedTasks++;
          break;
      }
    });

    const totalActualHours = totalActualMinutes / 60;
    const difference = totalActualHours - totalPlannedHours;
    const completionRate = totalPlannedHours > 0 ? (totalActualHours / totalPlannedHours) * 100 : 0;

    return {
      totalPlannedHours,
      totalActualHours,
      difference,
      completionRate,
      completedTasks,
      inProgressTasks,
      notStartedTasks,
      totalTasks: tasks.length
    };
  }, [tasks]);

  const getCompletionColor = (rate) => {
    if (rate >= 100) return 'text-green-600 dark:text-green-400';
    if (rate >= 80) return 'text-yellow-600 dark:text-yellow-400';
    return 'text-red-600 dark:text-red-400';
  };

  const getCompletionBgColor = (rate) => {
    if (rate >= 100) return 'bg-green-500';
    if (rate >= 80) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  const getDifferenceColor = (diff) => {
    if (diff > 0) return 'text-red-600 dark:text-red-400';
    if (diff < 0) return 'text-green-600 dark:text-green-400';
    return 'text-gray-600 dark:text-gray-400';
  };

  const getDifferenceIcon = (diff) => {
    if (diff > 0) return '⏰';
    if (diff < 0) return '⚡';
    return '✅';
  };

  const formatHours = (hours) => {
    if (hours < 1) {
      // Convert to minutes if less than 1 hour
      const minutes = Math.round(hours * 60);
      return `${minutes}min`;
    }
    // For hours >= 1, show in hours:minutes format
    const wholeHours = Math.floor(hours);
    const minutes = Math.round((hours - wholeHours) * 60);
    if (minutes === 0) {
      return `${wholeHours}h`;
    }
    return `${wholeHours}h ${minutes}min`;
  };

  const getPerformanceMessage = (rate) => {
    if (rate >= 100) return t.excellent;
    if (rate >= 80) return t.good;
    if (rate >= 50) return t.average;
    return t.poor;
  };

  if (tasks.length === 0) {
    return null;
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-4 sm:p-6 mb-4 sm:mb-6" dir={dir}>
      <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-3 sm:mb-4">{t.dailySummary}</h2>
      
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6">
        {/* Time Summary */}
        <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3 sm:p-4">
          <h3 className="text-xs sm:text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">{t.plannedTime}</h3>
          <p className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-900 dark:text-gray-100">{formatHours(summary.totalPlannedHours)}</p>
        </div>
        
        <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3 sm:p-4">
          <h3 className="text-xs sm:text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">{t.actualTime}</h3>
          <p className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-900 dark:text-gray-100">{formatHours(summary.totalActualHours)}</p>
        </div>
        
        <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3 sm:p-4">
          <h3 className="text-xs sm:text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">{t.difference}</h3>
          <div className="flex items-center gap-1 sm:gap-2">
            <span className="text-sm sm:text-lg">{getDifferenceIcon(summary.difference)}</span>
            <p className={`text-lg sm:text-xl lg:text-2xl font-bold ${getDifferenceColor(summary.difference)}`}>
              {summary.difference > 0 ? '+' : ''}{formatHours(Math.abs(summary.difference))}
            </p>
          </div>
        </div>
        
        <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3 sm:p-4">
          <h3 className="text-xs sm:text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">{t.completionRate}</h3>
          <p className={`text-lg sm:text-xl lg:text-2xl font-bold ${getCompletionColor(summary.completionRate)}`}>
            {summary.completionRate.toFixed(1)}%
          </p>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mt-4 sm:mt-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300">{t.todaysProgress}</span>
          <span className={`text-xs sm:text-sm font-medium ${getCompletionColor(summary.completionRate)}`}>
            {summary.completionRate.toFixed(1)}%
          </span>
        </div>
        <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-2 sm:h-3">
          <div 
            className={`h-2 sm:h-3 rounded-full transition-all duration-500 ${getCompletionBgColor(summary.completionRate)}`}
            style={{ width: `${Math.min(summary.completionRate, 100)}%` }}
          ></div>
        </div>
      </div>

      {/* Task Status Summary */}
      <div className="mt-4 sm:mt-6 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="text-center">
          <div className="text-lg sm:text-xl lg:text-2xl font-bold text-green-600 dark:text-green-400">{summary.completedTasks}</div>
          <div className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">{t.completed}</div>
        </div>
        <div className="text-center">
          <div className="text-lg sm:text-xl lg:text-2xl font-bold text-blue-600 dark:text-blue-400">{summary.inProgressTasks}</div>
          <div className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">{t.inProgress}</div>
        </div>
        <div className="text-center">
          <div className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-600 dark:text-gray-400">{summary.notStartedTasks}</div>
          <div className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">{t.notStarted}</div>
        </div>
        <div className="text-center">
          <div className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-900 dark:text-gray-100">{summary.totalTasks}</div>
          <div className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">{t.total}</div>
        </div>
      </div>

      {/* Performance Insights */}
      <div className="mt-4 sm:mt-6 p-3 sm:p-4 bg-blue-50 dark:bg-blue-900 border border-blue-200 dark:border-blue-700 rounded-lg">
        <h4 className="text-xs sm:text-sm font-medium text-blue-800 dark:text-blue-200 mb-2">💡 {t.performanceAnalysis}</h4>
        <div className="text-xs sm:text-sm text-blue-700 dark:text-blue-300">
          <p>{getPerformanceMessage(summary.completionRate)}</p>
        </div>
      </div>
    </div>
  );
};

export default PlannerSummary;

