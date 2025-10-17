import { useEffect } from 'react';

const Notification = ({ message, type, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 2000);

    return () => clearTimeout(timer);
  }, [onClose]);

  const getNotificationStyles = () => {
    switch (type) {
      case 'success':
        return 'bg-green-500 text-white';
      case 'error':
        return 'bg-red-500 text-white';
      case 'warning':
        return 'bg-yellow-500 text-white';
      default:
        return 'bg-blue-500 text-white';
    }
  };

  const getIcon = () => {
    switch (type) {
      case 'success':
        return '✅';
      case 'error':
        return '❌';
      case 'warning':
        return '⚠️';
      default:
        return 'ℹ️';
    }
  };

  return (
    <div className={`fixed top-2 sm:top-4 right-2 sm:right-4 left-2 sm:left-auto z-50 px-3 sm:px-4 py-2 sm:py-3 rounded-lg shadow-lg flex items-center gap-2 ${getNotificationStyles()} animate-slide-in max-w-sm sm:max-w-md`}>
      <span className="text-sm sm:text-lg flex-shrink-0">{getIcon()}</span>
      <span className="font-medium text-xs sm:text-sm flex-1 break-words">{message}</span>
      <button
        onClick={onClose}
        className="ml-1 sm:ml-2 text-white hover:text-gray-200 transition-colors duration-200 flex-shrink-0 text-sm sm:text-base"
      >
        ✕
      </button>
    </div>
  );
};

export default Notification;
