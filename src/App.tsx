import { useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Sidebar } from './components/layout/Sidebar';
import { BottomNav } from './components/layout/BottomNav';
import { Header } from './components/layout/Header';
import Dashboard from './pages/Dashboard';
import Goals from './pages/Goals';
import Calendar from './pages/Calendar';
import Reports from './pages/Reports';
import DayReport from './pages/DayReport';
import Settings from './pages/Settings';
import { useTaskStore } from './store/taskStore';
import { useSettingsStore } from './store/settingsStore';
import { useHistoryStore } from './store/historyStore';
import { calcDayCompletion } from './utils/scoring';
import { todayStr } from './utils/dateUtils';

export default function App() {
  const tasks = useTaskStore(s => s.tasks);
  const seedDefaultTasks = useTaskStore(s => s.seedDefaultTasks);
  const checkAndResetDaily = useTaskStore(s => s.checkAndResetDaily);
  const theme = useSettingsStore(s => s.theme);
  const saveRecord = useHistoryStore(s => s.saveRecord);
  const fetchRecords = useHistoryStore(s => s.fetchRecords);

  useEffect(() => {
    seedDefaultTasks();
    checkAndResetDaily();
    fetchRecords();
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  useEffect(() => {
    const { completed, total } = calcDayCompletion(tasks);
    const recurringTasks = tasks.filter(t => t.type === 'daily' || t.recoveredFrom).map(t => ({
      id: t.id,
      title: t.title,
      status: t.status,
      recovered: !!t.recoveredFrom,
    }));
    saveRecord({
      date: todayStr(),
      completedCount: completed,
      totalCount: total,
      tasks: recurringTasks,
    });
  }, [tasks]);

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-navy-900 text-gray-100 font-body">
        <Sidebar />
        <div className="md:ml-60">
          <Header />
          <main className="px-4 py-4 max-w-3xl mx-auto">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/goals" element={<Goals />} />
              <Route path="/calendar" element={<Calendar />} />
              <Route path="/reports" element={<Reports />} />
              <Route path="/day/:date" element={<DayReport />} />
              <Route path="/settings" element={<Settings />} />
            </Routes>
          </main>
        </div>
        <BottomNav />
      </div>
    </BrowserRouter>
  );
}
