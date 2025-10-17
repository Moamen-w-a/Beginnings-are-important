// Planner Store - Data management for Daily Planner

/**
 * PlannerTask data model
 * @typedef {Object} PlannerTask
 * @property {string} id - Unique identifier
 * @property {string} date - Date in YYYY-MM-DD format
 * @property {string} project - Project name
 * @property {string} title - Task title/description
 * @property {string} taskNumber - Task number/identifier
 * @property {'Critical'|'High'|'Medium'|'Low'} priority - Task priority
 * @property {number} plannedHours - Expected time in hours
 * @property {number} actualMinutes - Actual time spent in minutes
 * @property {Object} timer - Timer state
 * @property {boolean} timer.running - Whether timer is currently running
 * @property {number} [timer.startedAt] - Timestamp when timer started
 * @property {'NotStarted'|'InProgress'|'Done'|'Dropped'} status - Task status
 */

/**
 * Get today's date in YYYY-MM-DD format
 * @returns {string} Today's date
 */
export const getTodayDate = () => {
  const today = new Date();
  return today.toISOString().split('T')[0];
};

/**
 * Generate unique ID for planner task
 * @returns {string} Unique ID
 */
export const generateTaskId = () => {
  return `planner_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

/**
 * Load planner tasks for a specific date
 * @param {string} date - Date in YYYY-MM-DD format
 * @returns {Array<PlannerTask>} Array of planner tasks
 */
export const loadPlannerTasks = (date) => {
  try {
    const key = `planner:${date}`;
    const savedTasks = localStorage.getItem(key);
    return savedTasks ? JSON.parse(savedTasks) : [];
  } catch (err) {
    console.error('Failed to load planner tasks: ', err);
    return [];
  }
};

/**
 * Save planner tasks for a specific date
 * @param {string} date - Date in YYYY-MM-DD format
 * @param {Array<PlannerTask>} tasks - Array of planner tasks
 */
export const savePlannerTasks = (date, tasks) => {
  try {
    const key = `planner:${date}`;
    localStorage.setItem(key, JSON.stringify(tasks));
  } catch (err) {
    console.error('Failed to save planner tasks: ', err);
  }
};

/**
 * Add a new planner task
 * @param {string} date - Date in YYYY-MM-DD format
 * @param {Object} taskData - Task data (without id)
 * @returns {PlannerTask} Created task
 */
export const addPlannerTask = (date, taskData) => {
  const tasks = loadPlannerTasks(date);
  const newTask = {
    id: generateTaskId(),
    date,
    ...taskData,
    actualMinutes: 0,
    timer: { running: false },
    status: 'NotStarted'
  };
  
  const updatedTasks = [...tasks, newTask];
  savePlannerTasks(date, updatedTasks);
  return newTask;
};

/**
 * Update a planner task
 * @param {string} date - Date in YYYY-MM-DD format
 * @param {string} taskId - Task ID to update
 * @param {Object} updates - Updates to apply
 */
export const updatePlannerTask = (date, taskId, updates) => {
  const tasks = loadPlannerTasks(date);
  const updatedTasks = tasks.map(task => 
    task.id === taskId ? { ...task, ...updates } : task
  );
  savePlannerTasks(date, updatedTasks);
};

/**
 * Delete a planner task
 * @param {string} date - Date in YYYY-MM-DD format
 * @param {string} taskId - Task ID to delete
 */
export const deletePlannerTask = (date, taskId) => {
  const tasks = loadPlannerTasks(date);
  const updatedTasks = tasks.filter(task => task.id !== taskId);
  savePlannerTasks(date, updatedTasks);
};

/**
 * Start timer for a task (stops any other running timer)
 * @param {string} date - Date in YYYY-MM-DD format
 * @param {string} taskId - Task ID to start timer for
 */
export const startTaskTimer = (date, taskId) => {
  const tasks = loadPlannerTasks(date);
  
  // Stop any running timers first
  const updatedTasks = tasks.map(task => {
    if (task.timer.running && task.id !== taskId) {
      // Add elapsed time to actualMinutes
      const elapsedMinutes = (Date.now() - task.timer.startedAt) / 60000;
      return {
        ...task,
        actualMinutes: task.actualMinutes + elapsedMinutes,
        timer: { running: false }
      };
    }
    return task;
  });
  
  // Start timer for the specified task
  const finalTasks = updatedTasks.map(task => 
    task.id === taskId 
      ? { 
          ...task, 
          timer: { running: true, startedAt: Date.now() },
          status: task.status === 'NotStarted' ? 'InProgress' : task.status
        }
      : task
  );
  
  savePlannerTasks(date, finalTasks);
};

/**
 * Pause timer for a task
 * @param {string} date - Date in YYYY-MM-DD format
 * @param {string} taskId - Task ID to pause timer for
 */
export const pauseTaskTimer = (date, taskId) => {
  const tasks = loadPlannerTasks(date);
  
  const updatedTasks = tasks.map(task => {
    if (task.id === taskId && task.timer.running) {
      const elapsedMinutes = (Date.now() - task.timer.startedAt) / 60000;
      return {
        ...task,
        actualMinutes: task.actualMinutes + elapsedMinutes,
        timer: { running: false }
      };
    }
    return task;
  });
  
  savePlannerTasks(date, updatedTasks);
};

/**
 * Mark task as done (pauses timer if running)
 * @param {string} date - Date in YYYY-MM-DD format
 * @param {string} taskId - Task ID to mark as done
 */
export const markTaskDone = (date, taskId) => {
  const tasks = loadPlannerTasks(date);
  
  const updatedTasks = tasks.map(task => {
    if (task.id === taskId) {
      let finalTask = { ...task, status: 'Done' };
      
      // If timer is running, add elapsed time
      if (task.timer.running) {
        const elapsedMinutes = (Date.now() - task.timer.startedAt) / 60000;
        finalTask = {
          ...finalTask,
          actualMinutes: task.actualMinutes + elapsedMinutes,
          timer: { running: false }
        };
      }
      
      return finalTask;
    }
    return task;
  });
  
  savePlannerTasks(date, updatedTasks);
};

/**
 * Calculate elapsed time for running timer
 * @param {PlannerTask} task - Task with running timer
 * @returns {number} Elapsed minutes
 */
export const calculateElapsedTime = (task) => {
  if (!task.timer.running || !task.timer.startedAt) {
    return 0;
  }
  return (Date.now() - task.timer.startedAt) / 60000;
};

/**
 * Get tasks that are done and ready for export
 * @param {string} date - Date in YYYY-MM-DD format
 * @returns {Array<PlannerTask>} Done tasks
 */
export const getDoneTasks = (date) => {
  const tasks = loadPlannerTasks(date);
  return tasks.filter(task => task.status === 'Done');
};

/**
 * Convert PlannerTask to TrackerTask format
 * @param {PlannerTask} plannerTask - Planner task to convert
 * @returns {Object} Tracker task format
 */
export const convertToTrackerTask = (plannerTask) => {
  const actualHours = plannerTask.actualMinutes > 0 
    ? plannerTask.actualMinutes / 60 
    : plannerTask.plannedHours;
    
  console.log('Converting planner task:', plannerTask);
  console.log('Task number from planner:', plannerTask.taskNumber);
    
  const trackerTask = {
    id: generateTaskId(),
    project: plannerTask.project,
    tfs: plannerTask.taskNumber || '', // Use taskNumber from planner as TFS
    desc: plannerTask.title,
    hours: actualHours,
    status: 'Done',
    priority: plannerTask.priority
  };
  
  console.log('Converted tracker task:', trackerTask);
  return trackerTask;
};

/**
 * Handle page reload - calculate elapsed time for running timers
 * @param {string} date - Date in YYYY-MM-DD format
 */
export const handlePageReload = (date) => {
  const tasks = loadPlannerTasks(date);
  
  const updatedTasks = tasks.map(task => {
    if (task.timer.running && task.timer.startedAt) {
      const elapsedMinutes = (Date.now() - task.timer.startedAt) / 60000;
      return {
        ...task,
        actualMinutes: task.actualMinutes + elapsedMinutes,
        timer: { running: true, startedAt: Date.now() } // Reset timer
      };
    }
    return task;
  });
  
  savePlannerTasks(date, updatedTasks);
  return updatedTasks;
};

/**
 * Estimate planned hours based on historical tasks
 * @param {string} title - Task title
 * @param {string} project - Project name
 * @param {Array} historyTasks - Historical tasks from tracker
 * @returns {number} Estimated hours
 */
export const estimatePlannedHours = (title, project, historyTasks) => {
  if (!title || !project || !historyTasks.length) {
    return 1.0; // Default estimate
  }
  
  // Extract keywords from title
  const titleKeywords = title.toLowerCase().split(/\s+/).filter(word => word.length > 2);
  
  // Find similar tasks from same project
  const similarTasks = historyTasks.filter(task => {
    if (task.project !== project) return false;
    
    const taskKeywords = task.desc.toLowerCase().split(/\s+/).filter(word => word.length > 2);
    
    // Check if any keyword matches
    return titleKeywords.some(keyword => 
      taskKeywords.some(taskKeyword => 
        taskKeyword.includes(keyword) || keyword.includes(taskKeyword)
      )
    );
  });
  
  if (similarTasks.length === 0) {
    return 1.0; // Default estimate
  }
  
  // Calculate average hours
  const totalHours = similarTasks.reduce((sum, task) => sum + task.hours, 0);
  const averageHours = totalHours / similarTasks.length;
  
  return Math.round(averageHours * 100) / 100; // Round to 2 decimal places
};
