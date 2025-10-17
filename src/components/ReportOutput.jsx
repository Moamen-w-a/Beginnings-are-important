import { useState, useEffect } from 'react';
import { useLang } from '../context/LangContext';
import { useTheme } from '../context/ThemeContext';
import { translations } from '../i18n/translations';
import { generateReportText, generateProjectSummary, copyToClipboard, downloadTextFile, formatSlackMessage, sendDailyReportToSlack, loadUserNameFromStorage, saveUserNameToStorage } from '../utils/helpers';
import UserNameModal from './UserNameModal';

const ReportOutput = ({ projectTotals, projectPercents, onClearAll }) => {
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);
  const [showSlackMessage, setShowSlackMessage] = useState(false);
  const [showUserNameModal, setShowUserNameModal] = useState(false);
  const [userName, setUserName] = useState('');
  const { lang, dir } = useLang();
  const { theme } = useTheme();
  const t = translations[lang];

  // Load user name on component mount
  useEffect(() => {
    const savedUserName = loadUserNameFromStorage();
    setUserName(savedUserName);
  }, []);

  const reportText = generateReportText(projectTotals);
  const summaryText = generateProjectSummary(projectPercents);

  const handleCopyReport = async () => {
    const fullReport = `${reportText}\n\n${summaryText}`;
    const success = await copyToClipboard(fullReport);
    
    if (success) {
      setShowSuccessMessage(true);
      setTimeout(() => setShowSuccessMessage(false), 2000);
    } else {
      alert(t.copyFailed || 'فشل في نسخ التقرير');
    }
  };

  const handleDownloadReport = () => {
    const fullReport = `${reportText}\n\n${summaryText}`;
    downloadTextFile(fullReport, `tfs-report-${new Date().toISOString().split('T')[0]}.txt`);
  };

  const handleSaveUserName = (name) => {
    setUserName(name);
    saveUserNameToStorage(name);
    setShowUserNameModal(false);
  };

  const handleSendToSlack = async () => {
    // Check if user name is saved, if not show modal
    if (!userName) {
      setShowUserNameModal(true);
      return;
    }

    // Convert projectTotals to tasks format for Slack
    const tasks = [];
    Object.keys(projectTotals).forEach(project => {
      projectTotals[project].tasks.forEach(task => {
        tasks.push({
          project: project,
          tfs: task.tfs || '',
          desc: task.desc || '',
          status: task.status || 'done',
          hours: task.hours || 0
        });
      });
    });

    console.log('Project totals:', projectTotals);
    console.log('Converted tasks for Slack:', tasks);
    console.log('User name:', userName);
    
    // Debug: Check localStorage data
    const savedTasks = JSON.parse(localStorage.getItem('tfs-tasks') || '[]');
    console.log('Raw localStorage tasks:', savedTasks);

    if (tasks.length === 0) {
      alert('⚠️ No tasks found to send to Slack.');
      return;
    }

    try {
      // Format message with percentages and user name
      const slackMessage = formatSlackMessage(tasks, userName);
      const messageWithPercentages = `${slackMessage}\n\n📊 Project Summary:\n${summaryText}`;

      console.log('Preparing to send to Slack:', messageWithPercentages);

      // Send to Slack
      const success = await sendDailyReportToSlack(messageWithPercentages);
      
      if (success) {
        setShowSlackMessage(true);
        setTimeout(() => setShowSlackMessage(false), 3000);
      } else {
        alert('❌ Failed to send report to Slack. Please check the console for more details.');
      }
    } catch (error) {
      console.error('Error in handleSendToSlack:', error);
      alert(`❌ Error sending to Slack: ${error.message}`);
    }
  };

  if (Object.keys(projectTotals).length === 0) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-4 sm:p-6" dir={dir}>
        <h2 className="text-lg sm:text-xl font-semibold text-gray-800 dark:text-gray-200 mb-3 sm:mb-4">📄 {t.finalReport || 'التقرير النهائي'}</h2>
        <div className="text-center py-6 sm:py-8 text-gray-500 dark:text-gray-400">
          <p className="text-sm sm:text-base">{t.noReportToShow || 'لا يوجد تقرير لعرضه'}</p>
          <p className="text-xs sm:text-sm mt-2">{t.addTasksToSeeReport || 'قم بإضافة مهام لرؤية التقرير'}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-4 sm:p-6" dir={dir}>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-3 sm:mb-4 gap-3 sm:gap-0">
        <h2 className="text-lg sm:text-xl font-semibold text-gray-800 dark:text-gray-200">📄 {t.finalReport || 'التقرير النهائي'}</h2>
        
        <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
          <button
            onClick={handleCopyReport}
            className="responsive-btn bg-green-600 hover:bg-green-700 text-white px-3 sm:px-4 py-2 rounded-lg font-medium transition-colors duration-200 flex items-center gap-2 justify-center"
          >
            <span>📋</span>
            <span className="text-xs sm:text-sm">{t.copyReport || 'نسخ التقرير'}</span>
          </button>
          
          <button
            onClick={handleDownloadReport}
            className="responsive-btn bg-blue-600 hover:bg-blue-700 text-white px-3 sm:px-4 py-2 rounded-lg font-medium transition-colors duration-200 flex items-center gap-2 justify-center"
          >
            <span>⬇️</span>
            <span className="text-xs sm:text-sm">{t.downloadTxt || 'تحميل TXT'}</span>
          </button>
          
          <button
            onClick={onClearAll}
            className="responsive-btn bg-red-600 hover:bg-red-700 text-white px-3 sm:px-4 py-2 rounded-lg font-medium transition-colors duration-200 flex items-center gap-2 justify-center"
          >
            <span>🗑️</span>
            <span className="text-xs sm:text-sm">{t.clearAll || 'تفريغ الكل'}</span>
          </button>
        </div>
      </div>

      {showSuccessMessage && (
        <div className="bg-green-100 dark:bg-green-900 border border-green-400 dark:border-green-700 text-green-700 dark:text-green-200 px-3 sm:px-4 py-2 sm:py-3 rounded-lg mb-3 sm:mb-4 text-xs sm:text-sm">
          ✅ {t.reportCopiedSuccessfully || 'تم نسخ التقرير بنجاح!'}
        </div>
      )}

      {showSlackMessage && (
        <div className="bg-blue-100 dark:bg-blue-900 border border-blue-400 dark:border-blue-700 text-blue-700 dark:text-blue-200 px-3 sm:px-4 py-2 sm:py-3 rounded-lg mb-3 sm:mb-4 text-xs sm:text-sm">
          ✅ Report sent to Slack successfully!
        </div>
      )}

      {/* Report Preview */}
      <div className="space-y-3 sm:space-y-4">
        <div>
          <h3 className="font-medium text-gray-700 dark:text-gray-300 mb-2 text-sm sm:text-base">{t.reportPreview || 'معاينة التقرير'}:</h3>
          <textarea
            value={reportText}
            readOnly
            className="w-full h-48 sm:h-64 bg-gray-900 dark:bg-gray-900 text-gray-100 p-3 sm:p-4 rounded-lg font-mono text-xs sm:text-sm resize-none border border-gray-300 dark:border-gray-600"
            placeholder={t.reportWillAppearHere || 'سيظهر التقرير هنا...'}
          />
        </div>
        
        <div>
          <h3 className="font-medium text-gray-700 dark:text-gray-300 mb-2 text-sm sm:text-base">{t.projectSummary || 'ملخص المشاريع'}:</h3>
          <div className="bg-blue-50 dark:bg-blue-900 border border-blue-200 dark:border-blue-700 rounded-lg p-3 sm:p-4">
            <p className="text-xs sm:text-sm text-blue-800 dark:text-blue-200 font-medium">{summaryText}</p>
          </div>
        </div>
      </div>

      {/* Copy buttons for individual sections */}
      <div className="mt-4 sm:mt-6 pt-3 sm:pt-4 border-t border-gray-200 dark:border-gray-600">
        <div className="flex flex-col sm:flex-row gap-2">
          <button
            onClick={() => copyToClipboard(reportText)}
            className="responsive-btn bg-gray-600 hover:bg-gray-700 text-white px-3 py-1 rounded text-xs sm:text-sm transition-colors duration-200"
          >
            {t.copyReportOnly || 'نسخ التقرير فقط'}
          </button>
          
          <button
            onClick={() => copyToClipboard(summaryText)}
            className="responsive-btn bg-gray-600 hover:bg-gray-700 text-white px-3 py-1 rounded text-xs sm:text-sm transition-colors duration-200"
          >
            {t.copySummaryOnly || 'نسخ الملخص فقط'}
          </button>
          
          <button
            onClick={handleSendToSlack}
            className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded text-xs sm:text-sm transition-colors duration-200 flex items-center gap-1"
          >
            📱 Send to Slack
          </button>
        </div>
      </div>

      {/* User Name Modal */}
      <UserNameModal 
        isOpen={showUserNameModal}
        onClose={() => setShowUserNameModal(false)}
        onSave={handleSaveUserName}
      />
    </div>
  );
};

export default ReportOutput;
