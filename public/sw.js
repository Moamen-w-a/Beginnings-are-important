// Service Worker for background notifications
const CACHE_NAME = 'tfs-tracker-v1';
const urlsToCache = [
  '/',
  '/static/js/bundle.js',
  '/static/css/main.css',
  '/manifest.json'
];

// Install event
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        return cache.addAll(urlsToCache);
      })
  );
});

// Fetch event
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        // Return cached version or fetch from network
        return response || fetch(event.request);
      })
  );
});

// Background sync for notifications
self.addEventListener('sync', (event) => {
  if (event.tag === 'task-time-alert') {
    event.waitUntil(handleTaskTimeAlert());
  }
});

// Handle task time alerts in background
async function handleTaskTimeAlert() {
  try {
    // Get tasks from IndexedDB or localStorage
    const tasks = await getTasksFromStorage();
    
    tasks.forEach(task => {
      if (task.timer && task.timer.running && task.status !== 'Done') {
        const plannedMinutes = task.plannedHours * 60;
        const elapsedMinutes = (Date.now() - task.timer.startedAt) / 60000;
        const remainingMinutes = plannedMinutes - elapsedMinutes;
        
        // Show notification if time is up or almost up
        if (remainingMinutes <= 0) {
          showNotification(
            'انتهى الوقت!',
            `انتهى الوقت المخطط للمهمة "${task.title}"!`,
            '/vite.svg'
          );
        } else if (remainingMinutes <= 30) {
          showNotification(
            'تنبيه الوقت',
            `الوقت المخطط للمهمة "${task.title}" يقترب من الانتهاء! متبقي ${Math.ceil(remainingMinutes)} دقيقة`,
            '/vite.svg'
          );
        }
      }
    });
  } catch (error) {
    console.error('Error handling task time alert:', error);
  }
}

// Show notification with enhanced sound
function showNotification(title, body, icon, isUrgent = false) {
  const options = {
    body: body,
    icon: icon || '/vite.svg',
    badge: '/vite.svg',
    tag: 'task-alert',
    requireInteraction: isUrgent, // Require interaction for urgent notifications
    silent: false, // Ensure sound plays
    actions: [
      {
        action: 'view',
        title: 'عرض المهام'
      },
      {
        action: 'dismiss',
        title: 'تجاهل'
      }
    ]
  };

  return self.registration.showNotification(title, options);
}

// Handle notification click
self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  if (event.action === 'view') {
    event.waitUntil(
      clients.openWindow('/')
    );
  }
});

// Get tasks from storage (simplified version)
async function getTasksFromStorage() {
  try {
    // Try to get from IndexedDB first
    const db = await openDB();
    const tasks = await db.getAll('tasks');
    return tasks || [];
  } catch (error) {
    // Fallback to localStorage
    try {
      const stored = localStorage.getItem('plannerTasks');
      return stored ? JSON.parse(stored) : [];
    } catch (e) {
      return [];
    }
  }
}

// Simple IndexedDB helper
function openDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('TFS_Tracker', 1);
    
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
    
    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains('tasks')) {
        db.createObjectStore('tasks', { keyPath: 'id' });
      }
    };
  });
}

// Handle messages from the main app
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SHOW_NOTIFICATION') {
    const { notification } = event.data;
    showNotification(notification.title, notification.body, notification.icon, notification.isUrgent);
  } else if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  } else if (event.data && event.data.type === 'SYNC_TASKS') {
    // Store tasks for background processing
    event.waitUntil(storeTasksForBackground(event.data.tasks));
  }
});

// Store tasks for background processing
async function storeTasksForBackground(tasks) {
  try {
    const db = await openDB();
    const transaction = db.transaction(['tasks'], 'readwrite');
    const store = transaction.objectStore('tasks');
    
    // Clear existing tasks
    await store.clear();
    
    // Store new tasks
    for (const task of tasks) {
      await store.add(task);
    }
  } catch (error) {
    console.error('Error storing tasks for background:', error);
  }
}

// Activate event
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});
