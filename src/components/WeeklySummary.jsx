/**
 * Weekly Summary Component
 * Aggregates last 7 days of data and provides PDF generation and email sending
 */
import React, { useState, useEffect } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import PdfGenerator from './PdfGenerator';
import EmailSender from './EmailSender';

const WeeklySummary = () => {
  const [dailyData] = useLocalStorage('privateGrowthData', {});
  const [weeklyData, setWeeklyData] = useState({});
  const [dateRange, setDateRange] = useState({ start: '', end: '' });

  // Get last 7 days of data
  useEffect(() => {
    const today = new Date();
    const last7Days = {};
    const dates = [];

    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);
      const dateString = date.toISOString().split('T')[0];
      dates.push(dateString);
      
      if (dailyData[dateString]) {
        last7Days[dateString] = dailyData[dateString];
      } else {
        // Create empty data structure for missing days
        last7Days[dateString] = {
          prayer: false,
          english: 0,
          reading: 0,
          gym: false,
          gymMinutes: 0,
          financial: {
            income: 0,
            expenses: 0,
            category: '',
            description: ''
          },
          coding: 0,
          codingTasks: ''
        };
      }
    }

    setWeeklyData(last7Days);
    setDateRange({
      start: dates[0],
      end: dates[dates.length - 1]
    });
  }, [dailyData]);

  // Calculate weekly totals
  const calculateTotals = () => {
    const totals = {
      totalEnglish: 0,
      totalReading: 0,
      totalCoding: 0,
      totalGymMinutes: 0,
      gymDays: 0,
      prayerDays: 0,
      totalIncome: 0,
      totalExpenses: 0,
      netIncome: 0
    };

    Object.values(weeklyData).forEach(dayData => {
      totals.totalEnglish += dayData.english || 0;
      totals.totalReading += dayData.reading || 0;
      totals.totalCoding += dayData.coding || 0;
      totals.totalGymMinutes += dayData.gymMinutes || 0;
      
      if (dayData.gym) totals.gymDays++;
      if (dayData.prayer) totals.prayerDays++;
      
      totals.totalIncome += dayData.financial?.income || 0;
      totals.totalExpenses += dayData.financial?.expenses || 0;
    });

    totals.netIncome = totals.totalIncome - totals.totalExpenses;

    return totals;
  };

  const totals = calculateTotals();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          Weekly Summary / الملخص الأسبوعي
        </h2>
        <p className="text-gray-600 dark:text-gray-300">
          Date Range: {dateRange.start} to {dateRange.end}
          <br />
          فترة التقرير: {dateRange.start} إلى {dateRange.end}
        </p>
      </div>

      {/* Weekly Totals */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-gray-600 dark:text-gray-400">English Sentences</div>
              <div className="text-lg font-bold text-blue-600">{totals.totalEnglish}</div>
              <div className="text-xs text-gray-500">Avg: {Math.round(totals.totalEnglish / 7)}</div>
            </div>
            <div className="text-2xl">🇺🇸</div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Reading Minutes</div>
              <div className="text-lg font-bold text-green-600">{totals.totalReading}</div>
              <div className="text-xs text-gray-500">Avg: {Math.round(totals.totalReading / 7)}</div>
            </div>
            <div className="text-2xl">📚</div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Coding Minutes</div>
              <div className="text-lg font-bold text-purple-600">{totals.totalCoding}</div>
              <div className="text-xs text-gray-500">Avg: {Math.round(totals.totalCoding / 7)}</div>
            </div>
            <div className="text-2xl">💻</div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Net Income</div>
              <div className={`text-lg font-bold ${totals.netIncome >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {totals.netIncome}
              </div>
              <div className="text-xs text-gray-500">Avg: {Math.round(totals.netIncome / 7)}</div>
            </div>
            <div className="text-2xl">💰</div>
          </div>
        </div>
      </div>

      {/* Activity Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-4">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
            Activity Summary / ملخص الأنشطة
          </h3>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-400">Gym Days</span>
              <span className="font-medium">{totals.gymDays}/7</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-400">Prayer Days</span>
              <span className="font-medium">{totals.prayerDays}/7</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-400">Total Gym Minutes</span>
              <span className="font-medium">{totals.totalGymMinutes}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-400">Total Income</span>
              <span className="font-medium text-green-600">{totals.totalIncome}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-400">Total Expenses</span>
              <span className="font-medium text-red-600">{totals.totalExpenses}</span>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-4">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
            Daily Breakdown / التفصيل اليومي
          </h3>
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {Object.entries(weeklyData).map(([date, dayData]) => (
              <div key={date} className="flex justify-between items-center py-1 border-b border-gray-200 dark:border-gray-700 last:border-b-0">
                <span className="text-sm text-gray-600 dark:text-gray-400">{date}</span>
                <div className="flex space-x-2 text-xs">
                  <span className={dayData.prayer ? 'text-green-600' : 'text-gray-400'}>🕊️</span>
                  <span className={dayData.gym ? 'text-green-600' : 'text-gray-400'}>💪</span>
                  <span className="text-blue-600">{dayData.english || 0}</span>
                  <span className="text-purple-600">{dayData.coding || 0}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* PDF and Email Actions */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Export & Share / تصدير ومشاركة
        </h3>
        <div className="flex flex-col sm:flex-row gap-4">
          <PdfGenerator data={weeklyData} dateRange={dateRange} />
          <EmailSender data={weeklyData} dateRange={dateRange} />
        </div>
      </div>
    </div>
  );
};

export default WeeklySummary;
