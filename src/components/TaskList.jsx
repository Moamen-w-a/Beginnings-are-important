import { useLang } from '../context/LangContext';
import { useTheme } from '../context/ThemeContext';
import { translations } from '../i18n/translations';

const TaskList = ({ tasks, onDeleteTask }) => {
  const { lang, dir } = useLang();
  const { theme } = useTheme();
  const t = translations[lang];

  const getStatusColor = (status) => {
    switch (status) {
      case 'New':
        return 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200';
      case 'Testing':
        return 'bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200';
      case 'Done':
        return 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200';
      case 'Closed':
        return 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200';
      default:
        return 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'Low':
        return 'bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200';
      case 'Medium':
        return 'bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200';
      case 'High':
        return 'bg-orange-100 dark:bg-orange-900 text-orange-800 dark:text-orange-200';
      case 'Critical':
        return 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200';
      default:
        return 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200';
    }
  };

  const getPriorityIcon = (priority) => {
    switch (priority) {
      case 'Low':
        return '🔵';
      case 'Medium':
        return '🟡';
      case 'High':
        return '🟠';
      case 'Critical':
        return '🔴';
      default:
        return '⚪';
    }
  };

  const formatHours = (hours) => {
    if (hours < 1) {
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

  if (tasks.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-4 sm:p-6 mb-4 sm:mb-6" dir={dir}>
        <h2 className="text-lg sm:text-xl font-semibold text-gray-800 dark:text-gray-200 mb-3 sm:mb-4">📋 {t.taskList}</h2>
        <div className="text-center py-6 sm:py-8 text-gray-500 dark:text-gray-400">
          <p className="text-sm sm:text-base">{t.noTasksAdded}</p>
          <p className="text-xs sm:text-sm mt-2">{t.addNewTaskToStart}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-4 sm:p-6 mb-4 sm:mb-6" dir={dir}>
      <h2 className="text-lg sm:text-xl font-semibold text-gray-800 dark:text-gray-200 mb-3 sm:mb-4">📋 {t.taskList}</h2>
      
      <div className="space-y-2 sm:space-y-3">
        {tasks.map((task) => (
          <div key={task.id} className="bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg p-3 sm:p-4 hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors duration-200">
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-1 sm:gap-2 sm:gap-3 mb-2">
                  <h3 className="font-semibold text-gray-800 dark:text-gray-200 text-sm sm:text-base truncate">{task.project}</h3>
                  <span className="bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300 px-1 sm:px-2 py-1 rounded text-xs sm:text-sm font-mono">
                    #{task.tfs}
                  </span>
                  <span className={`px-1 sm:px-2 py-1 rounded text-xs sm:text-sm font-medium ${getStatusColor(task.status)}`}>
                    {task.status}
                  </span>
                  <span className={`px-1 sm:px-2 py-1 rounded text-xs sm:text-sm font-medium ${getPriorityColor(task.priority || 'Medium')}`}>
                    {getPriorityIcon(task.priority || 'Medium')} <span className="hidden sm:inline">{task.priority || 'Medium'}</span>
                  </span>
                  <span className="bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 px-1 sm:px-2 py-1 rounded text-xs sm:text-sm font-medium">
                    {formatHours(task.hours)}
                  </span>
                </div>
                <p className="text-gray-700 dark:text-gray-300 text-xs sm:text-sm break-words">{task.desc}</p>
              </div>
              
              <button
                onClick={() => onDeleteTask(task.id)}
                className="text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-900 p-1 sm:p-2 rounded-lg transition-colors duration-200 flex-shrink-0"
                title={t.deleteTask}
              >
                🗑️
              </button>
            </div>
          </div>
        ))}
      </div>
      
      <div className="mt-3 sm:mt-4 pt-3 sm:pt-4 border-t border-gray-200 dark:border-gray-600">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-1 sm:gap-0 text-xs sm:text-sm text-gray-600 dark:text-gray-400">
          <span>{t.totalTasks}: {tasks.length}</span>
          <span>{t.totalTime}: {formatHours(tasks.reduce((sum, task) => sum + task.hours, 0))}</span>
        </div>
      </div>
    </div>
  );
};

export default TaskList;
