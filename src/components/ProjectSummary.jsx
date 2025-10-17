import { useLang } from '../context/LangContext';
import { useTheme } from '../context/ThemeContext';
import { translations } from '../i18n/translations';

const ProjectSummary = ({ projectPercents, totalHours }) => {
  const { lang, dir } = useLang();
  const { theme } = useTheme();
  const t = translations[lang];

  if (Object.keys(projectPercents).length === 0) {
    return null;
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-4 sm:p-6 mb-4 sm:mb-6" dir={dir}>
      <h2 className="text-lg sm:text-xl font-semibold text-gray-800 dark:text-gray-200 mb-3 sm:mb-4">📊 {t.projectSummary}</h2>
      
      <div className="space-y-3 sm:space-y-4">
        {/* Project percentages */}
        <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3 sm:p-4">
          <h3 className="font-medium text-gray-700 dark:text-gray-300 mb-2 sm:mb-3 text-sm sm:text-base">{t.timePercentages}:</h3>
          <div className="flex flex-wrap gap-1 sm:gap-2">
            {Object.keys(projectPercents).map(project => {
              const projectName = project.split('/')[1] || project;
              const percentage = projectPercents[project];
              return (
                <span
                  key={project}
                  className="bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 px-2 sm:px-3 py-1 rounded-full text-xs sm:text-sm font-medium"
                >
                  {projectName}: {percentage}%
                </span>
              );
            })}
          </div>
        </div>
        
        {/* Total hours */}
        <div className="bg-green-50 dark:bg-green-900 rounded-lg p-3 sm:p-4">
          <div className="flex items-center justify-between">
            <span className="font-medium text-gray-700 dark:text-gray-300 text-sm sm:text-base">{t.totalTimeLabel}:</span>
            <span className="text-lg sm:text-xl lg:text-2xl font-bold text-green-600 dark:text-green-400">{totalHours} {t.hour}</span>
          </div>
        </div>
        
        {/* Progress bars */}
        <div className="space-y-2">
          <h3 className="font-medium text-gray-700 dark:text-gray-300 text-sm sm:text-base">{t.timeDistribution}:</h3>
          {Object.keys(projectPercents).map(project => {
            const projectName = project.split('/')[1] || project;
            const percentage = projectPercents[project];
            return (
              <div key={project} className="space-y-1">
                <div className="flex justify-between text-xs sm:text-sm text-gray-600 dark:text-gray-400">
                  <span className="truncate">{projectName}</span>
                  <span className="flex-shrink-0 ml-2">{percentage}%</span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-1.5 sm:h-2">
                  <div
                    className="bg-blue-600 dark:bg-blue-500 h-1.5 sm:h-2 rounded-full transition-all duration-300"
                    style={{ width: `${percentage}%` }}
                  ></div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default ProjectSummary;
