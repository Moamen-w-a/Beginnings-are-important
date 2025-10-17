import { useState, useEffect, useRef } from 'react';
import { useLang } from '../context/LangContext';
import { translations } from '../i18n/translations';

/**
 * Hook for managing time-based alerts for tasks
 * Monitors running tasks and shows notifications when time is almost up
 */
export const useTimeAlerts = (tasks = [], alertThresholdMinutes = 30) => {
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [alertedTasks, setAlertedTasks] = useState(new Set());
  const intervalRef = useRef(null);
  const { lang } = useLang();
  const t = translations[lang];

  // Check if browser supports notifications
  const supportsNotifications = 'Notification' in window;
  
  // Debug logging for production
  useEffect(() => {
    console.log('Notification support check:', {
      hasNotification: 'Notification' in window,
      hasServiceWorker: 'serviceWorker' in navigator,
      permission: Notification.permission,
      userAgent: navigator.userAgent
    });
  }, []);

  // Request notification permission
  const requestNotificationPermission = async () => {
    if (!supportsNotifications) return false;
    
    try {
      if (Notification.permission === 'default') {
        const permission = await Notification.requestPermission();
        return permission === 'granted';
      }
      
      return Notification.permission === 'granted';
    } catch (error) {
      console.error('Error requesting notification permission:', error);
      return false;
    }
  };

  // Enable notifications
  const enableNotifications = async () => {
    try {
      const granted = await requestNotificationPermission();
      if (granted) {
        setNotificationsEnabled(true);
        localStorage.setItem('timeAlertsEnabled', 'true');
        console.log('Notifications enabled successfully');
        return true;
      } else {
        localStorage.setItem('timeAlertsEnabled', 'false');
        console.log('Notification permission denied');
        return false;
      }
    } catch (error) {
      console.error('Error enabling notifications:', error);
      localStorage.setItem('timeAlertsEnabled', 'false');
      return false;
    }
  };

  // Disable notifications
  const disableNotifications = () => {
    setNotificationsEnabled(false);
    localStorage.setItem('timeAlertsEnabled', 'false');
  };

  // Show browser notification with Service Worker support
  const showBrowserNotification = async (title, message, icon = null, isUrgent = false) => {
    if (!notificationsEnabled) {
      console.log('Notifications disabled, skipping notification');
      return;
    }
    
    try {
      // Play notification sound with appropriate urgency
      playNotificationSound(isUrgent);
      
      // Try Service Worker notification first (works in background)
      if ('serviceWorker' in navigator && 'Notification' in window && navigator.serviceWorker.controller) {
        console.log('Using Service Worker for notification');
        const registration = await navigator.serviceWorker.ready;
        
        // Send message to service worker
        navigator.serviceWorker.controller?.postMessage({
          type: 'SHOW_NOTIFICATION',
          notification: {
            title,
            body: message,
            icon: icon || '/vite.svg',
            tag: 'task-alert',
            requireInteraction: isUrgent, // Require interaction for urgent notifications
            isUrgent: isUrgent // Pass urgency flag
          }
        });
        
        // Also show immediate notification
        const notification = new Notification(title, {
          body: message,
          icon: icon || '/vite.svg',
          badge: '/vite.svg',
          tag: 'time-alert',
          requireInteraction: isUrgent, // Require interaction for urgent notifications
          silent: false // Ensure sound plays
        });

        // Auto close after longer time for urgent notifications
        const closeTime = isUrgent ? 20000 : 15000; // 20s for urgent, 15s for warning
        setTimeout(() => {
          notification.close();
        }, closeTime);

        return notification;
      } else if ('Notification' in window) {
        console.log('Using regular Notification API');
        // Fallback to regular notification
        const notification = new Notification(title, {
          body: message,
          icon: icon || '/vite.svg',
          badge: '/vite.svg',
          tag: 'time-alert',
          requireInteraction: isUrgent, // Require interaction for urgent notifications
          silent: false // Ensure sound plays
        });

        // Auto close after longer time for urgent notifications
        const closeTime = isUrgent ? 15000 : 10000; // 15s for urgent, 10s for warning
        setTimeout(() => {
          notification.close();
        }, closeTime);

        return notification;
      } else {
        console.warn('Notifications not supported in this browser');
      }
    } catch (error) {
      console.error('Error showing notification:', error);
    }
  };

  // Play notification sound with enhanced audio
  const playNotificationSound = (isUrgent = false) => {
    try {
      // Create audio context for notification sound
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      
      if (isUrgent) {
        // Urgent sound - multiple beeps for time up
        playUrgentSound(audioContext);
      } else {
        // Warning sound - single beep for 5-minute warning
        playWarningSound(audioContext);
      }
    } catch (error) {
      console.log('Could not play notification sound:', error);
    }
  };

  // Play warning sound (5 minutes before)
  const playWarningSound = (audioContext) => {
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    // Set frequency and type for warning
    oscillator.frequency.setValueAtTime(600, audioContext.currentTime);
    oscillator.type = 'sine';
    
    // Set volume - moderate volume
    gainNode.gain.setValueAtTime(0.4, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.8);
    
    // Play sound
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.8);
  };

  // Play urgent sound (time up)
  const playUrgentSound = (audioContext) => {
    // Play 3 beeps for urgent notification
    for (let i = 0; i < 3; i++) {
      setTimeout(() => {
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        // Set frequency and type for urgent
        oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
        oscillator.type = 'square'; // More urgent sound
        
        // Set volume - louder for urgent
        gainNode.gain.setValueAtTime(0.5, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
        
        // Play sound
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.3);
      }, i * 400); // 400ms between beeps
    }
  };

  // Calculate remaining time for a task
  const getRemainingTime = (task) => {
    if (!task.timer.running) return null;
    
    const plannedMinutes = task.plannedHours * 60;
    const elapsedMinutes = (Date.now() - task.timer.startedAt) / 60000;
    const remainingMinutes = plannedMinutes - elapsedMinutes;
    
    return Math.max(0, remainingMinutes);
  };

  // Check if task needs alert
  const shouldAlertTask = (task) => {
    if (!task.timer.running || task.status === 'Done') return false;
    
    const remainingMinutes = getRemainingTime(task);
    if (remainingMinutes === null) return false;
    
    // Alert when remaining time is less than threshold
    return remainingMinutes <= alertThresholdMinutes && remainingMinutes > 0;
  };

  // Check if task needs repeated alert (every minute in last 5 minutes)
  const shouldRepeatAlert = (task) => {
    if (!task.timer.running || task.status === 'Done') return false;
    
    const remainingMinutes = getRemainingTime(task);
    if (remainingMinutes === null) return false;
    
    // Repeat alert every minute in last 5 minutes
    return remainingMinutes <= 5 && remainingMinutes > 0 && remainingMinutes % 1 === 0;
  };

  // Check if task time is up
  const isTaskTimeUp = (task) => {
    if (!task.timer.running || task.status === 'Done') return false;
    
    const remainingMinutes = getRemainingTime(task);
    return remainingMinutes !== null && remainingMinutes <= 0;
  };

  // Check if task time is exceeded (more than 5 minutes past planned time)
  const isTaskTimeExceeded = (task) => {
    if (!task.timer.running || task.status === 'Done') return false;
    
    const remainingMinutes = getRemainingTime(task);
    return remainingMinutes !== null && remainingMinutes < -5; // 5 minutes past planned time
  };

  // Monitor tasks for time alerts
  useEffect(() => {
    if (!tasks.length) return;

    const checkTasks = () => {
      // Sync tasks with service worker for background processing
      if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
        navigator.serviceWorker.controller.postMessage({
          type: 'SYNC_TASKS',
          tasks: tasks
        });
      }

      tasks.forEach(task => {
        if (shouldAlertTask(task) && !alertedTasks.has(task.id)) {
          // Show alert notification (5 minutes warning)
          const remainingMinutes = Math.ceil(getRemainingTime(task));
          const message = t.timeAlmostUp.replace('{taskTitle}', task.title);
          const remainingMessage = t.timeRemaining.replace('{minutes}', remainingMinutes);
          
          showBrowserNotification(
            t.timeAlert,
            `${message}\n${remainingMessage}`,
            null,
            false // Not urgent - just warning
          );
          
          // Mark as alerted
          setAlertedTasks(prev => new Set([...prev, task.id]));
        }
        
        if (isTaskTimeUp(task) && !alertedTasks.has(`${task.id}-timeup`)) {
          // Show time up notification (urgent)
          const message = t.timeUp.replace('{taskTitle}', task.title);
          
          showBrowserNotification(
            t.timeAlert,
            message,
            null,
            true // Urgent - time is up
          );
          
          // Mark as alerted for time up
          setAlertedTasks(prev => new Set([...prev, `${task.id}-timeup`]));
        }
        
        if (isTaskTimeExceeded(task) && !alertedTasks.has(`${task.id}-exceeded`)) {
          // Show time exceeded notification (urgent)
          const message = t.timeExceeded.replace('{taskTitle}', task.title);
          
          showBrowserNotification(
            t.timeAlert,
            message,
            null,
            true // Urgent - time exceeded
          );
          
          // Mark as alerted for time exceeded
          setAlertedTasks(prev => new Set([...prev, `${task.id}-exceeded`]));
        }
      });
    };

    // Check every 30 seconds
    intervalRef.current = setInterval(checkTasks, 30000);
    
    // Initial check
    checkTasks();

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [tasks, alertedTasks, alertThresholdMinutes, notificationsEnabled, t]);

  // Load notification preference on mount
  useEffect(() => {
    const savedPreference = localStorage.getItem('timeAlertsEnabled');
    if (savedPreference === 'true' && supportsNotifications) {
      setNotificationsEnabled(true);
    }
  }, [supportsNotifications]);

  // Reset alerted tasks when tasks change
  useEffect(() => {
    setAlertedTasks(new Set());
  }, [tasks.length]);

  return {
    notificationsEnabled,
    supportsNotifications,
    enableNotifications,
    disableNotifications,
    showBrowserNotification,
    playNotificationSound,
    getRemainingTime,
    shouldAlertTask,
    shouldRepeatAlert,
    isTaskTimeUp,
    isTaskTimeExceeded
  };
};
