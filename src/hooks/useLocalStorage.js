/**
 * Custom hook for localStorage with automatic JSON serialization
 */
import { useState, useEffect } from 'react';

export function useLocalStorage(key, initialValue) {
  // Get from local storage then parse stored json or return initialValue
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(`Error reading localStorage key "${key}":`, error);
      return initialValue;
    }
  });

  // Return a wrapped version of useState's setter function that persists the new value to localStorage
  const setValue = (value) => {
    try {
      // Allow value to be a function so we have the same API as useState
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      window.localStorage.setItem(key, JSON.stringify(valueToStore));
    } catch (error) {
      console.error(`Error setting localStorage key "${key}":`, error);
    }
  };

  return [storedValue, setValue];
}

/**
 * Custom hook for session storage with TTL (Time To Live)
 */
export function useSessionStorage(key, initialValue, ttlHours = 12) {
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = window.sessionStorage.getItem(key);
      if (!item) return initialValue;
      
      const parsed = JSON.parse(item);
      
      // Check TTL
      if (parsed.timestamp) {
        const now = Date.now();
        const ttlMs = ttlHours * 60 * 60 * 1000; // Convert hours to milliseconds
        
        if (now - parsed.timestamp > ttlMs) {
          // Session expired
          window.sessionStorage.removeItem(key);
          return initialValue;
        }
      }
      
      return parsed.value || initialValue;
    } catch (error) {
      console.error(`Error reading sessionStorage key "${key}":`, error);
      return initialValue;
    }
  });

  const setValue = (value) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      const itemToStore = {
        value: valueToStore,
        timestamp: Date.now()
      };
      
      setStoredValue(valueToStore);
      window.sessionStorage.setItem(key, JSON.stringify(itemToStore));
    } catch (error) {
      console.error(`Error setting sessionStorage key "${key}":`, error);
    }
  };

  return [storedValue, setValue];
}
