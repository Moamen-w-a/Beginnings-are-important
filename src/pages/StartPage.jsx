import { useNavigate } from 'react-router-dom';
import { useLang } from '../context/LangContext';
import { useTheme } from '../context/ThemeContext';
import { translations } from '../i18n/translations';
import logo from '../assets/bdaiat_team_tasks.svg';

export default function StartPage() {
  const navigate = useNavigate();
  const { lang } = useLang();
  const { theme } = useTheme();
  const t = translations[lang];

  return (
    <div
      className={`flex flex-col items-center justify-center min-h-screen transition-all duration-500 ${
        theme === 'dark' ? 'bg-gray-900' : 'bg-gradient-to-br from-blue-600 to-blue-800'
      }`}
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
    >
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-20 left-20 w-32 h-32 bg-white rounded-full blur-xl"></div>
        <div className="absolute bottom-20 right-20 w-40 h-40 bg-white rounded-full blur-xl"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-60 h-60 bg-white rounded-full blur-2xl"></div>
      </div>

      {/* Main Content */}
      <div className="relative z-10 text-center px-6">
        {/* Logo */}
        <div className="mb-8">
          <img 
            src={logo} 
            alt="TFS Task Tracker Logo" 
            className="w-32 h-32 mx-auto drop-shadow-lg hover:scale-110 transition-transform duration-300" 
          />
        </div>

        {/* Title */}
        <h1 className={`text-4xl md:text-6xl font-bold mb-4 ${
          theme === 'dark' ? 'text-white' : 'text-white'
        }`}>
          {t.trackerTitle}
        </h1>

        {/* Subtitle */}
        <p className={`text-lg md:text-xl mb-8 ${
          theme === 'dark' ? 'text-gray-300' : 'text-blue-100'
        }`}>
          {t.subTitle}
        </p>

        {/* Navigation Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8 justify-center items-center">
          <button
            onClick={() => navigate('/login')}
            className={`px-8 py-4 rounded-full font-bold text-lg shadow-lg hover:scale-105 transition-all duration-300 ${
              theme === 'dark' 
                ? 'bg-white text-gray-900 hover:bg-gray-100' 
                : 'bg-white text-blue-600 hover:bg-blue-50'
            }`}
          >
            📊 {t.tracker}
          </button>
          
          <button
            onClick={() => navigate('/login')}
            className={`px-8 py-4 rounded-full font-bold text-lg shadow-lg hover:scale-105 transition-all duration-300 ${
              theme === 'dark' 
                ? 'bg-gray-700 text-white hover:bg-gray-600 border border-gray-600' 
                : 'bg-blue-500 text-white hover:bg-blue-400'
            }`}
          >
            📅 {t.planner}
          </button>
        </div>

        {/* Features */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl">
          <div className={`p-6 rounded-lg ${
            theme === 'dark' ? 'bg-gray-800 bg-opacity-50' : 'bg-white bg-opacity-20'
          } backdrop-blur-sm`}>
            <div className="text-3xl mb-2">📊</div>
            <h3 className={`font-semibold mb-2 ${
              theme === 'dark' ? 'text-white' : 'text-white'
            }`}>
              {lang === 'ar' ? 'تتبع المهام' : 'Task Tracking'}
            </h3>
            <p className={`text-sm ${
              theme === 'dark' ? 'text-gray-300' : 'text-blue-100'
            }`}>
              {lang === 'ar' ? 'تتبع وإدارة مهامك اليومية بكفاءة' : 'Track and manage your daily tasks efficiently'}
            </p>
          </div>

          <div className={`p-6 rounded-lg ${
            theme === 'dark' ? 'bg-gray-800 bg-opacity-50' : 'bg-white bg-opacity-20'
          } backdrop-blur-sm`}>
            <div className="text-3xl mb-2">📈</div>
            <h3 className={`font-semibold mb-2 ${
              theme === 'dark' ? 'text-white' : 'text-white'
            }`}>
              {lang === 'ar' ? 'تحليل الأداء' : 'Performance Analysis'}
            </h3>
            <p className={`text-sm ${
              theme === 'dark' ? 'text-gray-300' : 'text-blue-100'
            }`}>
              {lang === 'ar' ? 'احصل على تقارير مفصلة عن أدائك' : 'Get detailed reports on your performance'}
            </p>
          </div>

          <div className={`p-6 rounded-lg ${
            theme === 'dark' ? 'bg-gray-800 bg-opacity-50' : 'bg-white bg-opacity-20'
          } backdrop-blur-sm`}>
            <div className="text-3xl mb-2">🎯</div>
            <h3 className={`font-semibold mb-2 ${
              theme === 'dark' ? 'text-white' : 'text-white'
            }`}>
              {lang === 'ar' ? 'إدارة المشاريع' : 'Project Management'}
            </h3>
            <p className={`text-sm ${
              theme === 'dark' ? 'text-gray-300' : 'text-blue-100'
            }`}>
              {lang === 'ar' ? 'نظم مهامك حسب المشاريع المختلفة' : 'Organize tasks by different projects'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
