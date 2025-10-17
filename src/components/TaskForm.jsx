import { useState } from 'react';
import { useLang } from '../context/LangContext';
import { useTheme } from '../context/ThemeContext';
import { translations } from '../i18n/translations';

const TaskForm = ({ onAddTask, projectName, onProjectChange }) => {
  const { lang, dir } = useLang();
  const { theme } = useTheme();
  const t = translations[lang];

  const [formData, setFormData] = useState({
    tfs: '',
    desc: '',
    hours: '',
    status: 'Done',
    timeUnit: 'hours',
    priority: 'Medium'
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Validate form
    if (!projectName || !formData.tfs || !formData.desc || !formData.hours) {
      alert(t.pleaseFillAllFields);
      return;
    }

    // Convert hours to number
    const timeValue = parseFloat(formData.hours);
    if (isNaN(timeValue) || timeValue <= 0) {
      alert(t.pleaseEnterValidTime);
      return;
    }

    // Convert to hours based on selected unit
    const hoursInDecimal = formData.timeUnit === 'minutes' 
      ? timeValue / 60  // Convert minutes to hours
      : timeValue;      // Already in hours

    // Create task object using the selected project from header
    const newTask = {
      id: Date.now(), // Simple ID generation
      project: projectName, // Use project from header dropdown
      tfs: formData.tfs.trim(),
      desc: formData.desc.trim(),
      hours: hoursInDecimal,
      status: formData.status,
      priority: formData.priority
    };

    console.log('Creating new task:', newTask);
    console.log('TFS value:', formData.tfs, 'Trimmed:', formData.tfs.trim());

    // Add task and reset form
    onAddTask(newTask);
    setFormData({
      tfs: '',
      desc: '',
      hours: '',
      status: 'Done',
      timeUnit: 'hours',
      priority: 'Medium'
    });
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-3 sm:p-4 lg:p-6 mb-4 sm:mb-6" dir={dir}>
      <h2 className="text-lg sm:text-xl font-semibold text-gray-800 dark:text-gray-200 mb-3 sm:mb-4">{t.addNewTask}</h2>
      
      {/* Project Info */}
      <div className="mb-3 sm:mb-4 p-2 sm:p-3 bg-blue-50 dark:bg-blue-900 border border-blue-200 dark:border-blue-700 rounded-lg">
        <p className="text-xs sm:text-sm text-blue-800 dark:text-blue-200">
          <span className="font-medium">{t.currentProject}:</span> {projectName || t.pleaseSelectProjectFromAbove}
        </p>
      </div>
      
      <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-4">
        <div className="responsive-form">
          <div>
            <label htmlFor="tfs" className="block text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              {t.tfsNumber}
            </label>
            <input
              type="text"
              id="tfs"
              name="tfs"
              value={formData.tfs}
              onChange={handleInputChange}
              placeholder={t.tfsExample}
              className="responsive-input w-full px-2 sm:px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
            />
          </div>
          
          <div>
            <label htmlFor="status" className="block text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              {t.taskStatus}
            </label>
            <select
              id="status"
              name="status"
              value={formData.status}
              onChange={handleInputChange}
              className="responsive-input w-full px-2 sm:px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
            >
              <option value="New">New</option>
              <option value="Testing">Testing</option>
              <option value="Done">Done</option>
              <option value="Closed">Closed</option>
            </select>
          </div>

          <div>
            <label htmlFor="priority" className="block text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              {t.taskPriority}
            </label>
            <select
              id="priority"
              name="priority"
              value={formData.priority}
              onChange={handleInputChange}
              className="responsive-input w-full px-2 sm:px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
            >
              <option value="Low">🔵 {t.low}</option>
              <option value="Medium">🟡 {t.medium}</option>
              <option value="High">🟠 {t.high}</option>
              <option value="Critical">🔴 {t.critical}</option>
            </select>
          </div>
        </div>
        
        <div>
          <label htmlFor="hours" className="block text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            {t.timeSpent}
          </label>
          <div className="flex gap-2">
            <input
              type="number"
              id="hours"
              name="hours"
              value={formData.hours}
              onChange={handleInputChange}
              placeholder={formData.timeUnit === 'minutes' ? t.minutesExample : t.hoursExample}
              step={formData.timeUnit === 'minutes' ? '1' : '0.5'}
              min="0"
              className="flex-1 px-2 sm:px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
            />
            <select
              name="timeUnit"
              value={formData.timeUnit || 'hours'}
              onChange={handleInputChange}
              className="px-2 sm:px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
            >
              <option value="hours">{t.hours}</option>
              <option value="minutes">{t.minutes}</option>
            </select>
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            {t.timeInputHelp}
          </p>
        </div>
        
        <div>
          <label htmlFor="desc" className="block text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            {t.taskDescription}
          </label>
          <input
            type="text"
            id="desc"
            name="desc"
            value={formData.desc}
            onChange={handleInputChange}
            placeholder={t.taskDescriptionPlaceholder}
            className="responsive-input w-full px-2 sm:px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
          />
        </div>
        
        <div className="flex justify-end">
          <button
            type="submit"
            className="responsive-btn bg-blue-600 hover:bg-blue-700 text-white px-4 sm:px-6 py-2 rounded-lg font-medium transition-colors duration-200 flex items-center gap-2"
          >
            <span>➕</span>
            {t.addTask}
          </button>
        </div>
      </form>
    </div>
  );
};

export default TaskForm;
