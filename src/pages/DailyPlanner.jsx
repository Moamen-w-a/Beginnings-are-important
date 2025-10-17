import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Header from '../components/Header';
import PlannerTaskRow from '../components/PlannerTaskRow';
import PlannerSummary from '../components/PlannerSummary';
import Notification from '../components/Notification';
import DateDisplay from '../components/DateDisplay';
import { useLang } from '../context/LangContext';
import { useTheme } from '../context/ThemeContext';
import { translations } from '../i18n/translations';
import { useTimeAlerts } from '../hooks/useTimeAlerts';
import { 
  getTodayDate, 
  loadPlannerTasks, 
  addPlannerTask, 
  deletePlannerTask,
  getDoneTasks,
  convertToTrackerTask,
  estimatePlannedHours,
  handlePageReload
} from '../utils/plannerStore';
import { 
  loadProjectFromStorage, 
  loadTasksFromStorage,
  saveTasksToStorage,
  loadProjectsFromStorage,
  addProjectToList,
  removeProjectFromList
} from '../utils/helpers';

const DailyPlanner = () => {
  const [tasks, setTasks] = useState([]);
  const [projectName, setProjectName] = useState('');
  const [savedProjects, setSavedProjects] = useState([]);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskNumber, setNewTaskNumber] = useState('');
  const [newTaskPriority, setNewTaskPriority] = useState('Medium');
  const [newTaskPlannedHours, setNewTaskPlannedHours] = useState(1);
  const [estimatedHours, setEstimatedHours] = useState(null);
  const [notification, setNotification] = useState(null);
  const [currentDate] = useState(getTodayDate());
  const [searchTerm, setSearchTerm] = useState('');
  
  const { lang, dir } = useLang();
  const { theme } = useTheme();
  const t = translations[lang];

  // Initialize time alerts hook
  const {
    notificationsEnabled,
    supportsNotifications,
    enableNotifications,
    disableNotifications,
    getRemainingTime,
    shouldAlertTask,
    isTaskTimeUp
  } = useTimeAlerts(tasks, 5); // 5 minutes alert threshold

  // Load data on component mount
  useEffect(() => {
    const savedProject = loadProjectFromStorage();
    const projects = loadProjectsFromStorage();
    
    // Handle page reload - update running timers
    const savedTasks = handlePageReload(currentDate);
    
    if (savedProject) {
      setProjectName(savedProject);
    }
    
    if (projects.length > 0) {
      setSavedProjects(projects);
    }
    
    setTasks(savedTasks);
  }, [currentDate]);

  // Update estimated hours when title changes
  useEffect(() => {
    if (newTaskTitle.trim() && projectName) {
      const historyTasks = loadTasksFromStorage();
      const estimate = estimatePlannedHours(newTaskTitle, projectName, historyTasks);
      setEstimatedHours(estimate);
    } else {
      setEstimatedHours(null);
    }
  }, [newTaskTitle, projectName]);

  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  // Handle notification toggle
  const handleToggleNotifications = async () => {
    if (notificationsEnabled) {
      disableNotifications();
      showNotification(t.notificationDisabled, 'success');
    } else {
      const success = await enableNotifications();
      if (success) {
        showNotification(t.notificationEnabled, 'success');
      } else {
        showNotification(t.notificationPermission, 'warning');
      }
    }
  };

  const handleAddTask = () => {
    if (!newTaskTitle.trim()) {
      showNotification(t.pleaseEnterTaskTitle, 'error');
      return;
    }

    if (!projectName) {
      showNotification(t.pleaseSelectProject, 'error');
      return;
    }

    if (newTaskPlannedHours <= 0) {
      showNotification(t.pleaseEnterValidTime, 'error');
      return;
    }

    const newTask = addPlannerTask(currentDate, {
      project: projectName,
      title: newTaskTitle.trim(),
      taskNumber: newTaskNumber.trim(),
      priority: newTaskPriority,
      plannedHours: newTaskPlannedHours
    });

    setTasks(prevTasks => [...prevTasks, newTask]);
    setNewTaskTitle('');
    setNewTaskNumber('');
    setNewTaskPlannedHours(1);
    setEstimatedHours(null);
    showNotification(t.taskAddedSuccessfully, 'success');
  };

  const handleDeleteTask = (taskId) => {
    if (window.confirm(t.confirmDeleteTask)) {
      deletePlannerTask(currentDate, taskId);
      setTasks(prevTasks => prevTasks.filter(task => task.id !== taskId));
      showNotification(t.taskDeleted, 'success');
    }
  };

  const handleTaskUpdate = () => {
    // Reload tasks from storage to get updated timer states
    const updatedTasks = loadPlannerTasks(currentDate);
    setTasks(updatedTasks);
  };

  const handleUseEstimate = () => {
    if (estimatedHours) {
      setNewTaskPlannedHours(estimatedHours);
    }
  };

  const handleProjectChange = (newProjectName) => {
    setProjectName(newProjectName);
    showNotification(t.projectUpdated, 'success');
  };

  const handleAddProject = (projectName) => {
    const updatedProjects = addProjectToList(projectName, savedProjects);
    setSavedProjects(updatedProjects);
    showNotification(t.projectAdded, 'success');
  };

  const handleDeleteProject = (projectName) => {
    const updatedProjects = removeProjectFromList(projectName, savedProjects);
    setSavedProjects(updatedProjects);
    showNotification(t.projectDeleted, 'success');
  };

  // Filter tasks based on search term
  const filteredTasks = tasks.filter(task => 
    task.taskNumber && task.taskNumber.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleClearSearch = () => {
    setSearchTerm('');
  };

  const handleExportToTracker = () => {
    const doneTasks = getDoneTasks(currentDate);
    
    if (doneTasks.length === 0) {
      showNotification(t.noCompletedTasks, 'error');
      return;
    }

    // Convert planner tasks to tracker format
    const trackerTasks = doneTasks.map(convertToTrackerTask);
    
    // Load existing tracker tasks and merge
    const existingTasks = loadTasksFromStorage();
    const updatedTasks = [...existingTasks, ...trackerTasks];
    
    // Save to storage
    saveTasksToStorage(updatedTasks);
    
    showNotification(t.tasksSentToTracker.replace('{count}', trackerTasks.length), 'success');
  };



  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900" dir={dir}>
      {/* Notification */}
      {notification && (
        <Notification
          message={notification.message}
          type={notification.type}
          onClose={() => setNotification(null)}
        />
      )}

      {/* Main Container */}
      <div className="main-container py-4 sm:py-6 lg:py-8">
        {/* Header */}
        <Header 
          projectName={projectName} 
          onProjectChange={handleProjectChange}
          savedProjects={savedProjects}
          onAddProject={handleAddProject}
          onDeleteProject={handleDeleteProject}
        />

        {/* Date Header */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 p-3 sm:p-4 mb-4 sm:mb-6 enhanced-card">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 sm:gap-3">
              <span className="text-2xl sm:text-3xl">📅</span>
              <div>
                <h1 className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-800 dark:text-gray-200">{t.todaysPlan}</h1>
                <DateDisplay dateString={currentDate} />
              </div>
            </div>
            
            {/* Notification Toggle Button - Always Show */}
            <div className="flex items-center gap-2">
              <button
                onClick={handleToggleNotifications}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-200 flex items-center gap-2 ${
                  notificationsEnabled
                    ? 'bg-green-500 hover:bg-green-600 text-white'
                    : 'bg-gray-500 hover:bg-gray-600 text-white'
                }`}
                title={notificationsEnabled ? t.disableNotifications : t.enableNotifications}
              >
                <span className="text-lg">
                  {notificationsEnabled ? '🔔' : '🔕'}
                </span>
                <span className="hidden sm:inline">
                  {notificationsEnabled ? t.disableNotifications : t.enableNotifications}
                </span>
              </button>
              
              {/* Background Notifications Info */}
              {notificationsEnabled && (
                <div className="text-xs text-gray-500 dark:text-gray-400 bg-blue-50 dark:bg-blue-900/20 px-2 py-1 rounded">
                  <span className="text-blue-600 dark:text-blue-400">ℹ️</span>
                  <span className="ml-1">{t.backgroundNotificationsDesc}</span>
                </div>
              )}
              
              {/* Service Worker Status */}
              {!supportsNotifications && (
                <div className="text-xs text-red-500 dark:text-red-400 bg-red-50 dark:bg-red-900/20 px-2 py-1 rounded">
                  <span className="text-red-600 dark:text-red-400">⚠️</span>
                  <span className="ml-1">{t.notificationsNotSupported}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Add Task Form */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 p-4 sm:p-6 mb-4 sm:mb-6 enhanced-card">
          <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-3 sm:mb-4">{t.addNewTask}</h2>
          
          <div className="responsive-form">
            <div className="md:col-span-2">
              <label className="block text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                {t.taskTitle}
              </label>
              <input
                type="text"
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                placeholder={t.enterTaskTitle}
                className="responsive-input w-full px-2 sm:px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              />
            </div>
            
            <div>
              <label className="block text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                {t.taskNumber}
              </label>
              <input
                type="text"
                value={newTaskNumber}
                onChange={(e) => setNewTaskNumber(e.target.value)}
                placeholder={t.enterTaskNumber}
                className="responsive-input w-full px-2 sm:px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              />
            </div>
            
            <div>
              <label className="block text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                {t.priority}
              </label>
              <select
                value={newTaskPriority}
                onChange={(e) => setNewTaskPriority(e.target.value)}
                className="responsive-input w-full px-2 sm:px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              >
                <option value="Critical">{t.critical}</option>
                <option value="High">{t.high}</option>
                <option value="Medium">{t.medium}</option>
                <option value="Low">{t.low}</option>
              </select>
            </div>
            
            <div>
              <label className="block text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                {t.expectedTime}
              </label>
              <div className="flex gap-2">
                <input
                  type="number"
                  min="0.1"
                  step="0.1"
                  value={newTaskPlannedHours}
                  onChange={(e) => setNewTaskPlannedHours(parseFloat(e.target.value) || 0)}
                  className="flex-1 px-2 sm:px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                />
                <button
                  onClick={handleAddTask}
                  className="responsive-btn bg-blue-600 hover:bg-blue-700 text-white px-3 sm:px-4 py-2 rounded-lg font-medium transition-colors duration-200"
                >
                  + {t.addTask}
                </button>
              </div>
            </div>
          </div>
          
          {/* Smart Estimate */}
          {estimatedHours && (
            <div className="mt-3 sm:mt-4 p-2 sm:p-3 bg-blue-50 dark:bg-blue-900 border border-blue-200 dark:border-blue-700 rounded-lg">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                <span className="text-blue-800 dark:text-blue-200 text-xs sm:text-sm">
                  💡 {t.smartEstimate.replace('{hours}', estimatedHours)}
                </span>
                <button
                  onClick={handleUseEstimate}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-2 sm:px-3 py-1 rounded text-xs sm:text-sm transition-colors duration-200"
                >
                  {t.useEstimate}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Tasks List */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 mb-4 sm:mb-6 enhanced-card">
          <div className="p-4 sm:p-6 border-b border-gray-200 dark:border-gray-700">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-0">
              <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-200">{t.todaysTasks}</h2>
              
              {/* Search Input */}
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <div className="relative flex-1 sm:flex-none">
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder={t.searchPlaceholder}
                    className="w-full sm:w-64 px-3 py-2 pr-8 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm"
                  />
                  {searchTerm && (
                    <button
                      onClick={handleClearSearch}
                      className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                      title={t.clearSearch}
                    >
                      ✕
                    </button>
                  )}
                </div>
                {searchTerm && (
                  <span className="text-xs text-gray-500 dark:text-gray-400 whitespace-nowrap">
                    {filteredTasks.length} {t.of} {tasks.length}
                  </span>
                )}
              </div>
            </div>
          </div>
          
          {tasks.length === 0 ? (
            <div className="p-6 sm:p-8 text-center text-gray-500 dark:text-gray-400">
              <span className="text-3xl sm:text-4xl mb-4 block">📝</span>
              <p className="text-sm sm:text-base">{t.noTasksPlanned}</p>
              <p className="text-xs sm:text-sm mt-2">{t.addTasksAbove}</p>
            </div>
          ) : filteredTasks.length === 0 && searchTerm ? (
            <div className="p-6 sm:p-8 text-center text-gray-500 dark:text-gray-400">
              <span className="text-3xl sm:text-4xl mb-4 block">🔍</span>
              <p className="text-sm sm:text-base">{t.noTasksFound}</p>
              <p className="text-xs sm:text-sm mt-2">{t.tryDifferentSearch}</p>
            </div>
          ) : (
            <div className="responsive-table overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-700">
                  <tr>
                    <th className="px-3 sm:px-6 py-2 sm:py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      {t.taskNumber}
                    </th>
                    <th className="px-3 sm:px-6 py-2 sm:py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      {t.taskTitle}
                    </th>
                    <th className="px-3 sm:px-6 py-2 sm:py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider mobile-hidden sm:table-cell">
                      {t.priority}
                    </th>
                    <th className="px-3 sm:px-6 py-2 sm:py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider mobile-hidden sm:table-cell">
                      {t.plannedTime}
                    </th>
                    <th className="px-3 sm:px-6 py-2 sm:py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider mobile-hidden sm:table-cell">
                      {t.actualTime}
                    </th>
                    <th className="px-3 sm:px-6 py-2 sm:py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      {t.status}
                    </th>
                    <th className="px-3 sm:px-6 py-2 sm:py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      {t.controls}
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                  {filteredTasks.map((task) => (
                    <PlannerTaskRow
                      key={task.id}
                      task={task}
                      onDelete={handleDeleteTask}
                      currentDate={currentDate}
                      onTaskUpdate={handleTaskUpdate}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Summary */}
        <PlannerSummary tasks={tasks} />

        {/* Export Button */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 p-4 sm:p-6 enhanced-card">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-0">
            <div>
              <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200">{t.sendResults}</h3>
              <p className="text-gray-600 dark:text-gray-400 text-xs sm:text-sm mt-1">
                {t.sendCompletedTasks}
              </p>
            </div>
            <button
              onClick={handleExportToTracker}
              className="responsive-btn bg-green-600 hover:bg-green-700 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-lg font-medium transition-colors duration-200 flex items-center gap-2 w-full sm:w-auto justify-center"
            >
              📤 {t.sendToTracker}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DailyPlanner;
