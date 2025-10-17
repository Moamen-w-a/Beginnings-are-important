import { useState, useEffect, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import Header from './components/Header';
import TaskForm from './components/TaskForm';
import TaskList from './components/TaskList';
import ProjectSummary from './components/ProjectSummary';
import ReportOutput from './components/ReportOutput';
import Notification from './components/Notification';
import PerformanceTracker from './components/PerformanceTracker';
import LoginForm from './components/LoginForm';
import { useLang } from './context/LangContext';
import { useTheme } from './context/ThemeContext';
import { translations } from './i18n/translations';
import { 
  calculateProjectTotals, 
  saveTasksToStorage, 
  loadTasksFromStorage, 
  saveProjectToStorage, 
  loadProjectFromStorage,
  loadProjectsFromStorage,
  addProjectToList,
  removeProjectFromList
} from './utils/helpers';

function App() {
  const [tasks, setTasks] = useState([]);
  const [projectName, setProjectName] = useState('');
  const [savedProjects, setSavedProjects] = useState([]);
  const [notification, setNotification] = useState(null);
  const [user, setUser] = useState(null);

  const { lang, dir } = useLang();
  const { theme } = useTheme();
  const t = translations[lang];
  const navigate = useNavigate();
  const location = useLocation();

  // Load data from localStorage on component mount
  useEffect(() => {
    const savedTasks = loadTasksFromStorage();
    const savedProject = loadProjectFromStorage();
    const projects = loadProjectsFromStorage();
    const savedUser = localStorage.getItem('tfs-user');
    
    if (savedTasks.length > 0) {
      setTasks(savedTasks);
    }
    
    if (savedProject) {
      setProjectName(savedProject);
    }
    
    if (projects.length > 0) {
      setSavedProjects(projects);
    }
    
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  // Save tasks to localStorage whenever tasks change
  useEffect(() => {
    if (tasks.length > 0) {
      saveTasksToStorage(tasks);
    }
  }, [tasks]);

  // Save project name to localStorage whenever it changes
  useEffect(() => {
    if (projectName) {
      saveProjectToStorage(projectName);
    }
  }, [projectName]);

  // Calculate project totals and percentages using useMemo for performance
  const { projectTotals, projectPercents, totalHours } = useMemo(() => {
    return calculateProjectTotals(tasks);
  }, [tasks]);

  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
  };

  const hideNotification = () => {
    setNotification(null);
  };

  const handleAddTask = (newTask) => {
    setTasks(prevTasks => [...prevTasks, newTask]);
    showNotification(t.taskAddedSuccessfully, 'success');
  };

  const handleDeleteTask = (taskId) => {
    setTasks(prevTasks => prevTasks.filter(task => task.id !== taskId));
    showNotification(t.taskDeleted, 'success');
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

  const handleClearAllTasks = () => {
    if (window.confirm(t.confirmDeleteAllTasks)) {
      setTasks([]);
      localStorage.removeItem('tfs-tasks');
      showNotification(t.allTasksDeleted, 'success');
    }
  };

  const handleLoginSuccess = (userData) => {
    setUser(userData);
    localStorage.setItem('tfs-user', JSON.stringify(userData));
    showNotification(t.loginSuccess, 'success');
    
    // التوجيه إلى الصفحة المناسبة حسب المسار الحالي
    if (location.pathname === '/login') {
      navigate('/tracker');
    }
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('tfs-user');
    showNotification(t.logout, 'success');
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900" dir={dir}>
      {/* Notification */}
      {notification && (
        <Notification
          message={notification.message}
          type={notification.type}
          onClose={hideNotification}
        />
      )}

      {/* Show Login Form if user is not logged in */}
      {!user ? (
        <LoginForm onLoginSuccess={handleLoginSuccess} />
      ) : (
        <>
          {/* Main Container */}
          <div className="main-container py-4 sm:py-6 lg:py-8">
            {/* Header */}
            <Header 
              projectName={projectName} 
              onProjectChange={handleProjectChange}
              savedProjects={savedProjects}
              onAddProject={handleAddProject}
              onDeleteProject={handleDeleteProject}
              user={user}
              onLogout={handleLogout}
            />
            
            {/* Main Content Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 mt-4 sm:mt-6">
              {/* Left Side - Performance Tracker */}
              <div className="lg:col-span-1">
                <PerformanceTracker tasks={tasks} />
              </div>
              
              {/* Center - Main Interface */}
              <div className="lg:col-span-1 space-y-4 sm:space-y-6">
                {/* Task Form */}
                <TaskForm 
                  onAddTask={handleAddTask}
                  projectName={projectName}
                  onProjectChange={handleProjectChange}
                />
                
                {/* Task List */}
                <TaskList 
                  tasks={tasks} 
                  onDeleteTask={handleDeleteTask} 
                />
              </div>
              
              {/* Right Side - Project Summary and Report */}
              <div className="lg:col-span-1 space-y-4 sm:space-y-6">
                {/* Project Summary */}
                <ProjectSummary 
                  projectPercents={projectPercents} 
                  totalHours={totalHours} 
                />
                
                {/* Report Output */}
                <ReportOutput 
                  projectTotals={projectTotals} 
                  projectPercents={projectPercents}
                  onClearAll={handleClearAllTasks}
                />
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default App;
