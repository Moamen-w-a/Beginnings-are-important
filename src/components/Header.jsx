import { useState, useRef, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useLang } from '../context/LangContext';
import { useTheme } from '../context/ThemeContext';
import { translations } from '../i18n/translations';

const Header = ({ projectName, onProjectChange, savedProjects, onAddProject, onDeleteProject, user, onLogout }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null);
  const location = useLocation();
  const { lang, dir, toggleLang } = useLang();
  const { theme, toggleTheme } = useTheme();
  const t = translations[lang];

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleEditClick = () => {
    setIsEditing(true);
    setEditValue('');
  };

  const handleSave = () => {
    if (editValue.trim()) {
      onAddProject(editValue.trim());
      onProjectChange(editValue.trim());
      setIsEditing(false);
      setEditValue('');
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setEditValue('');
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSave();
    } else if (e.key === 'Escape') {
      handleCancel();
    }
  };

  const handleProjectSelect = (project) => {
    onProjectChange(project);
    setShowDropdown(false);
  };

  const handleDeleteProject = (e, project) => {
    e.stopPropagation();
    if (window.confirm(t.confirmDeleteProject.replace('{project}', project))) {
      onDeleteProject(project);
      if (projectName === project) {
        onProjectChange('');
      }
    }
  };

  const isPlannerPage = location.pathname === '/planner';

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-3 sm:p-4 mb-4 sm:mb-6" dir={dir}>
      <div className="responsive-header">
        <div className="flex items-center gap-2 sm:gap-3">
          <span className="text-xl sm:text-2xl">🏗️</span>
          <div>
            <h1 className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-800 dark:text-gray-200">{t.trackerTitle}</h1>
            <p className="text-gray-600 dark:text-gray-400 text-xs sm:text-sm">{t.subTitle}</p>
          </div>
        </div>
        
        <div className="responsive-nav">
          {/* Language and Theme Controls */}
          <div className="flex items-center gap-1 sm:gap-2">
            <button 
              onClick={toggleLang} 
              className="px-2 sm:px-3 py-1 rounded-lg text-xs sm:text-sm font-medium transition-colors duration-200 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
            >
              🌍 <span className="hidden sm:inline">{lang === 'ar' ? 'AR' : 'EN'}</span>
            </button>
            <button 
              onClick={toggleTheme} 
              className="px-2 sm:px-3 py-1 rounded-lg text-xs sm:text-sm font-medium transition-colors duration-200 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
            >
              {theme === 'dark' ? '☀️' : '🌙'}
            </button>
          </div>

          {/* User Info and Logout */}
          {user && (
            <div className="flex items-center gap-2">
              <div className="text-right">
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  {t.welcome}, <span className="font-semibold text-gray-800 dark:text-gray-200">{user.name}</span>
                </span>
                {user.department && (
                  <div className="text-xs text-gray-500 dark:text-gray-500">
                    {user.department} - {user.position}
                  </div>
                )}
              </div>
              <button
                onClick={onLogout}
                className="px-2 sm:px-3 py-1 rounded-lg text-xs sm:text-sm font-medium transition-colors duration-200 bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300 hover:bg-red-200 dark:hover:bg-red-800"
                title={t.logout}
              >
                🚪 <span className="hidden sm:inline">{t.logout}</span>
              </button>
            </div>
          )}

          {/* Navigation Links */}
          <div className="flex items-center gap-1 sm:gap-2">
            <Link
              to="/tracker"
              className={`px-2 sm:px-3 py-1 sm:py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors duration-200 ${
                !isPlannerPage 
                  ? 'bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200' 
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700'
              }`}
            >
              📊 <span className="hidden sm:inline">{t.tracker}</span>
            </Link>
            <Link
              to="/planner"
              className={`px-2 sm:px-3 py-1 sm:py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors duration-200 ${
                isPlannerPage 
                  ? 'bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200' 
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700'
              }`}
            >
              📅 <span className="hidden sm:inline">{t.planner}</span>
            </Link>
          </div>

          {isEditing ? (
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
              <input
                type="text"
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
                onKeyDown={handleKeyPress}
                placeholder={t.addNewProject}
                className="flex-1 px-2 sm:px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-xs sm:text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                autoFocus
              />
              <div className="flex gap-2">
                <button
                  onClick={handleSave}
                  className="bg-green-600 hover:bg-green-700 text-white px-3 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors duration-200"
                >
                  ✓
                </button>
                <button
                  onClick={handleCancel}
                  className="bg-gray-600 hover:bg-gray-700 text-white px-3 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors duration-200"
                >
                  ✕
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
              <span className="text-gray-600 dark:text-gray-400 text-xs sm:text-sm mobile-hidden sm:inline">{t.currentProject}:</span>
              
              {/* Project Dropdown */}
              <div className="relative flex-1 sm:flex-none" ref={dropdownRef}>
                <button
                  onClick={() => setShowDropdown(!showDropdown)}
                  className="w-full sm:w-auto bg-blue-50 dark:bg-blue-900 hover:bg-blue-100 dark:hover:bg-blue-800 px-2 sm:px-3 py-1 rounded-lg border border-blue-200 dark:border-blue-700 flex items-center justify-between gap-2 transition-colors duration-200"
                >
                  <span className="font-semibold text-gray-800 dark:text-gray-200 text-xs sm:text-sm truncate">
                    {projectName || t.selectProject}
                  </span>
                  <span className="text-blue-600 dark:text-blue-400 text-xs">▼</span>
                </button>
                
                {showDropdown && (
                  <div className="absolute top-full left-0 right-0 sm:right-auto mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-50 min-w-48">
                    {savedProjects.length > 0 ? (
                      <div className="py-1">
                        {savedProjects.map((project, index) => (
                          <div
                            key={index}
                            className="flex items-center justify-between px-3 py-2 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer"
                            onClick={() => handleProjectSelect(project)}
                          >
                            <span className="text-gray-800 dark:text-gray-200 text-sm truncate">{project}</span>
                            <button
                              onClick={(e) => handleDeleteProject(e, project)}
                              className="text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900 p-1 rounded flex-shrink-0"
                              title={t.deleteProject}
                            >
                              🗑️
                            </button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="px-3 py-2 text-gray-500 dark:text-gray-400 text-xs sm:text-sm">
                        {t.noSavedProjects}
                      </div>
                    )}
                    
                    <div className="border-t border-gray-200 dark:border-gray-700">
                      <button
                        onClick={handleEditClick}
                        className="w-full px-3 py-2 text-left hover:bg-gray-50 dark:hover:bg-gray-700 text-blue-600 dark:text-blue-400 font-medium text-xs sm:text-sm"
                      >
                        + {t.addNewProject}
                      </button>
                    </div>
                  </div>
                )}
              </div>
              
              <button
                onClick={handleEditClick}
                className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-900 p-2 rounded-lg transition-colors duration-200 flex-shrink-0"
                title={t.addNewProject}
              >
                ✏️
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Header;
