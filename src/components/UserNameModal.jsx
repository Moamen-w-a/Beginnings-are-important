import { useState, useEffect } from 'react';
import { useLang } from '../context/LangContext';
import { useTheme } from '../context/ThemeContext';
import { translations } from '../i18n/translations';

const UserNameModal = ({ isOpen, onClose, onSave }) => {
  const [userName, setUserName] = useState('');
  const { lang, dir } = useLang();
  const { theme } = useTheme();
  const t = translations[lang];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (userName.trim()) {
      onSave(userName.trim());
      onClose();
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSubmit(e);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" dir={dir}>
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-md mx-4">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
            <span className="text-blue-600 dark:text-blue-400 text-xl">👤</span>
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-200">
              {t.enterYourName || 'أدخل اسمك'}
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {t.nameForReports || 'سيتم استخدام هذا الاسم في التقارير المرسلة إلى Slack'}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="userName" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              {t.yourName || 'اسمك'}
            </label>
            <input
              type="text"
              id="userName"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder={t.namePlaceholder || 'مثال: أحمد محمد'}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              autoFocus
            />
          </div>

          <div className="flex gap-3 justify-end">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 transition-colors"
            >
              {t.cancel || 'إلغاء'}
            </button>
            <button
              type="submit"
              disabled={!userName.trim()}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white rounded-lg transition-colors duration-200"
            >
              {t.save || 'حفظ'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UserNameModal;
