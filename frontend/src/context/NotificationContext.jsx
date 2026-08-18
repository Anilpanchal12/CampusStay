import { createContext, useContext, useState, useCallback, useRef } from 'react';

const NotificationContext = createContext(null);

let idCounter = 0;

export function NotificationProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const timers = useRef({});

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
    if (timers.current[id]) { clearTimeout(timers.current[id]); delete timers.current[id]; }
  }, []);

  const addToast = useCallback((type, title, message, duration = 4000) => {
    const id = ++idCounter;
    setToasts(prev => [...prev, { id, type, title, message }]);
    timers.current[id] = setTimeout(() => removeToast(id), duration);
    return id;
  }, [removeToast]);

  const success = useCallback((message, title = 'Success') => addToast('success', title, message), [addToast]);
  const error = useCallback((message, title = 'Error') => addToast('error', title, message), [addToast]);
  const warning = useCallback((message, title = 'Warning') => addToast('warning', title, message), [addToast]);
  const info = useCallback((message, title = 'Info') => addToast('info', title, message), [addToast]);

  return (
    <NotificationContext.Provider value={{ toasts, addToast, removeToast, success, error, warning, info }}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotification() {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error('useNotification must be used within NotificationProvider');
  return ctx;
}

export default NotificationContext;
