import React from 'react';
import { useApp } from '../context/AppContext';
import { subDays, format } from 'date-fns';
import { Shield } from 'lucide-react';
import DashboardHeader from '../components/DashboardHeader';

import ExamCountdownWidget from '../components/ExamCountdownWidget';
import GoalChecklistWidget from '../components/GoalChecklistWidget';
import WeeklyHoursChart from '../components/WeeklyHoursChart';

import ActivityHistoryList from '../components/ActivityHistoryList';
import SyllabusProgressTracker from '../components/SyllabusProgressTracker';

// Intelligence Layer
import PriorityRankWidget from '../components/PriorityRankWidget';
import MemoryDecayWidget from '../components/MemoryDecayWidget';
import WeaknessRadarWidget from '../components/WeaknessRadarWidget';

export default function Dashboard() {
  const { dailyLogs, subjects, examDate, dailyGoals, setDailyGoals } = useApp();

  // 1. Prepare Weekly Chart Data
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = subDays(new Date(), 6 - i);
    const dayStr = format(d, 'yyyy-MM-dd');
    const dayName = format(d, 'EEE');
    const hours = dailyLogs
      .filter(log => log.date?.startsWith(dayStr))
      .reduce((acc, log) => acc + (log.studyHours || 0), 0);
    return { day: dayName, hours };
  });


  const handleToggleGoal = (id) => {
    setDailyGoals(current => current.map(g => g.id === id ? { ...g, completed: !g.completed } : g));
  };

  const handleAddGoal = (text) => {
    setDailyGoals(current => [
      ...current,
      { id: Date.now().toString(), text, completed: false }
    ]);
  };

  const handleUpdateGoal = (id, newText) => {
    setDailyGoals(current => current.map(g => g.id === id ? { ...g, text: newText } : g));
  };

  const handleDeleteGoal = (id) => {
    setDailyGoals(current => current.filter(g => g.id !== id));
  };

  return (
    <div className="space-y-6 pb-12">
      <DashboardHeader name="User" />

      <div className="dashboard-grid">
        {/* Row 1: Countdown */}
        <ExamCountdownWidget targetDate={examDate} />

        {/* Row 2: Goals & Chart & Focus */}
        <GoalChecklistWidget
          goals={dailyGoals}
          onToggle={handleToggleGoal}
          onAdd={handleAddGoal}
          onUpdate={handleUpdateGoal}
          onDelete={handleDeleteGoal}
        />
        <WeeklyHoursChart data={last7Days} />

        {/* Row 3: Syllabus Tracker */}
        <SyllabusProgressTracker />

        {/* Row 4: Intelligence Layer */}
        <PriorityRankWidget />
        <MemoryDecayWidget />
        <WeaknessRadarWidget />

        {/* Row 5: History */}
        <ActivityHistoryList logs={dailyLogs} subjects={subjects} />
      </div>

      {/* Footer Disclaimer */}
      <div className="mt-4 flex items-center justify-center gap-2 text-xs text-gray-400 py-4 border-t border-gray-200/40">
        <Shield className="w-3.5 h-3.5 text-emerald-400" />
        <span>
          Your data is stored <strong className="text-gray-500">locally in your browser</strong> — it is never sent to any server and no one else can see it.
        </span>
      </div>
    </div>
  );
}
