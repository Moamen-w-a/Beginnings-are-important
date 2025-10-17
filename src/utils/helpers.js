// Helper functions for TFS Task Tracker

/**
 * Groups tasks by project name and calculates totals
 * @param {Array} tasks - Array of task objects
 * @returns {Object} - Object with project totals and percentages
 */
export const calculateProjectTotals = (tasks) => {
  const projectTotals = {};
  let totalHours = 0;

  console.log('calculateProjectTotals - Input tasks:', tasks);

  // Group tasks by project and calculate totals
  tasks.forEach(task => {
    console.log('Processing task:', task);
    
    // Skip invalid tasks
    if (!task || !task.project || typeof task.hours !== 'number') {
      console.log('Skipping invalid task:', task);
      return;
    }

    if (!projectTotals[task.project]) {
      projectTotals[task.project] = {
        tasks: [],
        totalHours: 0
      };
    }
    
    console.log('Adding task to project:', task.project, 'TFS:', task.tfs);
    projectTotals[task.project].tasks.push(task);
    projectTotals[task.project].totalHours += task.hours;
    totalHours += task.hours;
  });

  console.log('Final projectTotals:', projectTotals);

  // Calculate percentages
  const projectPercents = {};
  Object.keys(projectTotals).forEach(project => {
    projectPercents[project] = totalHours > 0 
      ? Math.round((projectTotals[project].totalHours / totalHours) * 100)
      : 0;
  });

  return {
    projectTotals,
    projectPercents,
    totalHours
  };
};

/**
 * Formats time display - converts hours to minutes if less than 1 hour
 * @param {number} hours - Hours to format
 * @returns {string} - Formatted time string
 */
export const formatTimeDisplay = (hours) => {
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

/**
 * Formats total hours for project header
 * @param {number} hours - Total hours to format
 * @returns {string} - Formatted total hours
 */
export const formatTotalHours = (hours) => {
  if (hours < 1) {
    const minutes = Math.round(hours * 60);
    return `${minutes}min`;
  }
  // For hours >= 1, show in hours:minutes format
  const wholeHours = Math.floor(hours);
  const minutes = Math.round((hours - wholeHours) * 60);
  if (minutes === 0) {
    return `${wholeHours} hour`;
  }
  return `${wholeHours}h ${minutes}min`;
};

/**
 * Generates the final report text in the required format
 * @param {Object} projectTotals - Object containing project totals
 * @returns {String} - Formatted report text
 */
export const generateReportText = (projectTotals) => {
  let reportText = '';
  
  Object.keys(projectTotals).forEach(project => {
    const projectData = projectTotals[project];
    reportText += `${project}/// (${formatTotalHours(projectData.totalHours)})\n`;
    
    projectData.tasks.forEach(task => {
      const status = task.status ? task.status.toLowerCase() : 'unknown';
      const tfs = task.tfs && task.tfs.trim() ? task.tfs.trim() : 'N/A';
      const desc = task.desc || '';
      const hours = task.hours || 0;
      reportText += `TFS #${tfs} - ${desc} - ${status} - ${formatTimeDisplay(hours)}\n`;
    });
    
    reportText += '\n';
  });
  
  return reportText.trim();
};

/**
 * Generates project summary text with percentages
 * @param {Object} projectPercents - Object containing project percentages
 * @returns {String} - Formatted summary text
 */
export const generateProjectSummary = (projectPercents) => {
  return Object.keys(projectPercents)
    .map(project => {
      const projectName = project.split('/')[1] || project; // Extract project name from full path
      return `${projectName}: ${projectPercents[project]}%`;
    })
    .join(' | ');
};

/**
 * Downloads text as a .txt file
 * @param {String} text - Text content to download
 * @param {String} filename - Name of the file
 */
export const downloadTextFile = (text, filename = 'tfs-report.txt') => {
  const blob = new Blob([text], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

/**
 * Copies text to clipboard
 * @param {String} text - Text to copy
 * @returns {Promise<boolean>} - Success status
 */
export const copyToClipboard = async (text) => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (err) {
    console.error('Failed to copy text: ', err);
    return false;
  }
};

/**
 * Saves tasks to localStorage
 * @param {Array} tasks - Array of tasks to save
 */
export const saveTasksToStorage = (tasks) => {
  try {
    localStorage.setItem('tfs-tasks', JSON.stringify(tasks));
  } catch (err) {
    console.error('Failed to save tasks: ', err);
  }
};

/**
 * Loads tasks from localStorage
 * @returns {Array} - Array of tasks or empty array
 */
export const loadTasksFromStorage = () => {
  try {
    const savedTasks = localStorage.getItem('tfs-tasks');
    return savedTasks ? JSON.parse(savedTasks) : [];
  } catch (err) {
    console.error('Failed to load tasks: ', err);
    return [];
  }
};

/**
 * Saves user name to localStorage
 * @param {String} userName - User name to save
 */
export const saveUserNameToStorage = (userName) => {
  try {
    localStorage.setItem('tfs-user-name', userName);
  } catch (err) {
    console.error('Failed to save user name: ', err);
  }
};

/**
 * Loads user name from localStorage
 * @returns {String} - User name or empty string
 */
export const loadUserNameFromStorage = () => {
  try {
    return localStorage.getItem('tfs-user-name') || '';
  } catch (err) {
    console.error('Failed to load user name: ', err);
    return '';
  }
};

/**
 * Saves project name to localStorage
 * @param {String} projectName - Project name to save
 */
export const saveProjectToStorage = (projectName) => {
  try {
    localStorage.setItem('projectName', projectName);
  } catch (err) {
    console.error('Failed to save project: ', err);
  }
};

/**
 * Loads project name from localStorage
 * @returns {String} - Project name or empty string
 */
export const loadProjectFromStorage = () => {
  try {
    return localStorage.getItem('projectName') || '';
  } catch (err) {
    console.error('Failed to load project: ', err);
    return '';
  }
};

/**
 * Saves projects list to localStorage
 * @param {Array} projects - Array of project names
 */
export const saveProjectsToStorage = (projects) => {
  try {
    localStorage.setItem('savedProjects', JSON.stringify(projects));
  } catch (err) {
    console.error('Failed to save projects: ', err);
  }
};

/**
 * Loads projects list from localStorage
 * @returns {Array} - Array of project names or empty array
 */
export const loadProjectsFromStorage = () => {
  try {
    const savedProjects = localStorage.getItem('savedProjects');
    return savedProjects ? JSON.parse(savedProjects) : [];
  } catch (err) {
    console.error('Failed to load projects: ', err);
    return [];
  }
};

/**
 * Adds a new project to the saved projects list
 * @param {String} projectName - Project name to add
 * @param {Array} currentProjects - Current projects array
 * @returns {Array} - Updated projects array
 */
export const addProjectToList = (projectName, currentProjects) => {
  if (!projectName || currentProjects.includes(projectName)) {
    return currentProjects;
  }
  const updatedProjects = [...currentProjects, projectName];
  saveProjectsToStorage(updatedProjects);
  return updatedProjects;
};

/**
 * Removes a project from the saved projects list
 * @param {String} projectName - Project name to remove
 * @param {Array} currentProjects - Current projects array
 * @returns {Array} - Updated projects array
 */
export const removeProjectFromList = (projectName, currentProjects) => {
  const updatedProjects = currentProjects.filter(project => project !== projectName);
  saveProjectsToStorage(updatedProjects);
  return updatedProjects;
};

/**
 * Formats tasks into Slack message format
 * @param {Array} tasks - Array of completed tasks
 * @param {String} userName - User name to include in the message
 * @returns {String} - Formatted Slack message
 */
export const formatSlackMessage = (tasks, userName = '') => {
  if (!tasks || tasks.length === 0) {
    return '';
  }

  // Group tasks by project
  const projectGroups = {};
  
  tasks.forEach(task => {
    if (!projectGroups[task.project]) {
      projectGroups[task.project] = [];
    }
    projectGroups[task.project].push(task);
  });

  let message = '';
  
  // Add user name header if provided
  if (userName) {
    message += `📋 تقرير يومي من: ${userName}\n`;
    message += `📅 التاريخ: ${new Date().toLocaleDateString('ar-SA')}\n\n`;
  }
  
  // Format each project group
  Object.keys(projectGroups).forEach(project => {
    const projectTasks = projectGroups[project];
    const totalHours = projectTasks.reduce((sum, task) => sum + task.hours, 0);
    
    // Format project header
    message += `${project}/// (${formatTotalHours(totalHours)})\n`;
    
    // Format each task
    projectTasks.forEach(task => {
      const tfsNumber = task.tfs && task.tfs.trim() ? `TFS #${task.tfs.trim()}` : 'TFS #N/A';
      const description = task.desc || task.title || '';
      const status = task.status ? task.status.toLowerCase() : 'done';
      const hours = task.hours || 0;
      
      message += `${tfsNumber} - ${description} - ${status} - ${formatTimeDisplay(hours)}\n`;
    });
    
    message += '\n';
  });
  
  return message.trim();
};

/**
 * Sends daily report to Slack webhook using JSONP to avoid CORS issues
 * @param {String} message - Formatted message to send
 * @returns {Promise<boolean>} - Success status
 */
export const sendDailyReportToSlack = async (message) => {
  // Use environment variable for Slack webhook URL
  const webhookUrl = import.meta.env.VITE_SLACK_WEBHOOK_URL;
  
  if (!webhookUrl) {
    console.error('Slack webhook URL not configured');
    return false;
  }
  
  try {
    console.log('Sending message to Slack:', message);
    
    // Create form data to avoid CORS preflight
    const formData = new FormData();
    formData.append('payload', JSON.stringify({
      text: message
    }));
    
    const response = await fetch(webhookUrl, {
      method: 'POST',
      mode: 'no-cors', // This bypasses CORS but we won't get response status
      body: formData
    });
    
    console.log('Message sent to Slack (no-cors mode)');
    return true;
  } catch (error) {
    console.error('Failed to send message to Slack:', error);
    
    // Fallback: Try with JSONP approach
    try {
      console.log('Trying JSONP fallback...');
      await sendViaJSONP(message);
      return true;
    } catch (jsonpError) {
      console.error('JSONP fallback also failed:', jsonpError);
      return false;
    }
  }
};

/**
 * Fallback method using JSONP for Slack webhook
 * @param {String} message - Message to send
 */
const sendViaJSONP = (message) => {
  return new Promise((resolve, reject) => {
    const webhookUrl = import.meta.env.VITE_SLACK_WEBHOOK_URL;
    
    // Create a form and submit it
    const form = document.createElement('form');
    form.method = 'POST';
    form.action = webhookUrl;
    form.target = '_blank';
    form.style.display = 'none';
    
    const payloadInput = document.createElement('input');
    payloadInput.type = 'hidden';
    payloadInput.name = 'payload';
    payloadInput.value = JSON.stringify({ text: message });
    
    form.appendChild(payloadInput);
    document.body.appendChild(form);
    
    // Submit form
    form.submit();
    
    // Clean up
    setTimeout(() => {
      document.body.removeChild(form);
      resolve();
    }, 1000);
  });
};