import { useState, useEffect } from 'react';
import { useLang } from '../context/LangContext';
import { useTheme } from '../context/ThemeContext';
import { translations } from '../i18n/translations';
import { 
  startTaskTimer, 
  pauseTaskTimer, 
  markTaskDone, 
  calculateElapsedTime 
} from '../utils/plannerStore';

const PlannerTaskRow = ({ task, onDelete, currentDate, onTaskUpdate }) => {
  const [elapsedTime, setElapsedTime] = useState(0);
  const { lang, dir } = useLang();
  const { theme } = useTheme();
  const t = translations[lang];

  // Update elapsed time for running timers
  useEffect(() => {
    let interval;
    
    if (task.timer.running) {
      interval = setInterval(() => {
        setElapsedTime(calculateElapsedTime(task));
      }, 1000);
    } else {
      setElapsedTime(0);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [task.timer.running, task.timer.startedAt]);

  const handleStart = () => {
    startTaskTimer(currentDate, task.id);
    if (onTaskUpdate) onTaskUpdate();
  };

  const handlePause = () => {
    pauseTaskTimer(currentDate, task.id);
    if (onTaskUpdate) onTaskUpdate();
  };

  const handleDone = () => {
    markTaskDone(currentDate, task.id);
    if (onTaskUpdate) onTaskUpdate();
  };

  const handleDelete = () => {
    onDelete(task.id);
  };

  const formatTime = (minutes) => {
    const hours = Math.floor(minutes / 60);
    const mins = Math.floor(minutes % 60);
    return `${hours}:${mins.toString().padStart(2, '0')}`;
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

  // Calculate remaining time for running tasks
  const getRemainingTime = () => {
    if (!task.timer.running) return null;
    
    const plannedMinutes = task.plannedHours * 60;
    const elapsedMinutes = (Date.now() - task.timer.startedAt) / 60000;
    const remainingMinutes = plannedMinutes - elapsedMinutes;
    
    return Math.max(0, remainingMinutes);
  };

  // Check if task needs visual alert
  const needsTimeAlert = () => {
    const remainingMinutes = getRemainingTime();
    return remainingMinutes !== null && remainingMinutes <= 30 && remainingMinutes > 0;
  };

  // Check if task time is up
  const isTimeUp = () => {
    const remainingMinutes = getRemainingTime();
    return remainingMinutes !== null && remainingMinutes <= 0;
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Done': return 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200';
      case 'InProgress': return 'bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200';
      case 'NotStarted': return 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200';
      case 'Dropped': return 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200';
      default: return 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'Done': return t.done;
      case 'InProgress': return t.inProgress;
      case 'NotStarted': return t.notStarted;
      case 'Dropped': return t.dropped;
      default: return 'غير معروف';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'Critical': return 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200';
      case 'High': return 'bg-orange-100 dark:bg-orange-900 text-orange-800 dark:text-orange-200';
      case 'Medium': return 'bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200';
      case 'Low': return 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200';
      default: return 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200';
    }
  };

  const getPriorityText = (priority) => {
    switch (priority) {
      case 'Critical': return t.critical;
      case 'High': return t.high;
      case 'Medium': return t.medium;
      case 'Low': return t.low;
      default: return 'غير معروف';
    }
  };

  // Calculate total actual time (stored + current elapsed)
  const totalActualMinutes = task.actualMinutes + elapsedTime;
  const totalActualHours = totalActualMinutes / 60;

  return (
    <tr className={`hover:bg-gray-50 dark:hover:bg-gray-700 ${needsTimeAlert() ? 'bg-yellow-50 dark:bg-yellow-900/20 border-l-4 border-yellow-500' : ''} ${isTimeUp() ? 'bg-red-50 dark:bg-red-900/20 border-l-4 border-red-500' : ''}`} dir={dir}>
      <td className="px-3 sm:px-6 py-2 sm:py-4 whitespace-nowrap">
        <div className="text-xs sm:text-sm font-medium text-gray-900 dark:text-gray-100">
          {task.taskNumber || '-'}
        </div>
      </td>
      
      <td className="px-3 sm:px-6 py-2 sm:py-4">
        <div className="flex items-center gap-2">
          <div className="text-xs sm:text-sm font-medium text-gray-900 dark:text-gray-100 break-words">{task.title}</div>
          {needsTimeAlert() && (
            <span className="text-yellow-600 dark:text-yellow-400 text-lg animate-pulse" title="الوقت يقترب من الانتهاء!">
              ⚠️
            </span>
          )}
          {isTimeUp() && (
            <span className="text-red-600 dark:text-red-400 text-lg animate-pulse" title="انتهى الوقت المخطط!">
              🚨
            </span>
          )}
        </div>
      </td>
      
      <td className="px-3 sm:px-6 py-2 sm:py-4 whitespace-nowrap mobile-hidden sm:table-cell">
        <span className={`inline-flex px-1 sm:px-2 py-1 text-xs font-semibold rounded-full ${getPriorityColor(task.priority)}`}>
          {getPriorityText(task.priority)}
        </span>
      </td>
      
      <td className="px-3 sm:px-6 py-2 sm:py-4 whitespace-nowrap text-xs sm:text-sm text-gray-900 dark:text-gray-100 mobile-hidden sm:table-cell">
        {formatHours(task.plannedHours)}
      </td>
      
      <td className="px-3 sm:px-6 py-2 sm:py-4 whitespace-nowrap text-xs sm:text-sm text-gray-900 dark:text-gray-100 mobile-hidden sm:table-cell">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-1 sm:gap-2">
          <span>{formatHours(totalActualHours)}</span>
          {task.timer.running && (
            <span className="text-blue-600 dark:text-blue-400 font-mono text-xs">
              ({formatTime(elapsedTime)})
            </span>
          )}
          {task.timer.running && getRemainingTime() !== null && (
            <div className="text-xs">
              {needsTimeAlert() && (
                <span className="text-yellow-600 dark:text-yellow-400 font-semibold">
                  ⏰ {Math.ceil(getRemainingTime())}م متبقي
                </span>
              )}
              {isTimeUp() && (
                <span className="text-red-600 dark:text-red-400 font-semibold">
                  ⏰ انتهى الوقت!
                </span>
              )}
            </div>
          )}
        </div>
      </td>
      
      <td className="px-3 sm:px-6 py-2 sm:py-4 whitespace-nowrap">
        <span className={`inline-flex px-1 sm:px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(task.status)}`}>
          {getStatusText(task.status)}
        </span>
      </td>
      
      <td className="px-3 sm:px-6 py-2 sm:py-4 whitespace-nowrap text-xs sm:text-sm font-medium">
        <div className="flex items-center gap-1 sm:gap-2">
          {task.status !== 'Done' && (
            <>
              {!task.timer.running ? (
                <button
                  onClick={handleStart}
                  className="text-green-600 hover:text-green-900 dark:hover:text-green-300 bg-green-50 hover:bg-green-100 dark:bg-green-900 dark:hover:bg-green-800 px-1 sm:px-2 py-1 rounded text-xs transition-colors duration-200"
                  title={t.startTimer}
                >
                  ▶️
                </button>
              ) : (
                <button
                  onClick={handlePause}
                  className="text-yellow-600 hover:text-yellow-900 dark:hover:text-yellow-300 bg-yellow-50 hover:bg-yellow-100 dark:bg-yellow-900 dark:hover:bg-yellow-800 px-1 sm:px-2 py-1 rounded text-xs transition-colors duration-200"
                  title={t.pauseTimer}
                >
                  ⏸️
                </button>
              )}
              
              <button
                onClick={handleDone}
                className="text-blue-600 hover:text-blue-900 dark:hover:text-blue-300 bg-blue-50 hover:bg-blue-100 dark:bg-blue-900 dark:hover:bg-blue-800 px-1 sm:px-2 py-1 rounded text-xs transition-colors duration-200"
                title={t.completeTask}
              >
                ✅
              </button>
            </>
          )}
          
          <button
            onClick={handleDelete}
            className="text-red-600 hover:text-red-900 dark:hover:text-red-300 bg-red-50 hover:bg-red-100 dark:bg-red-900 dark:hover:bg-red-800 px-1 sm:px-2 py-1 rounded text-xs transition-colors duration-200"
            title={t.deleteTask}
          >
            🗑️
          </button>
        </div>
      </td>
    </tr>
  );
};

export default PlannerTaskRow;
