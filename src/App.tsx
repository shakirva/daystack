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
import { calcDayScore } from './utils/scoring';
import { todayStr } from './utils/dateUtils';

export default function App() {
  const tasks = useTaskStore(s => s.tasks);
  const seedDefaultTasks = useTaskStore(s => s.seedDefaultTasks);
  const checkAndResetDaily = useTaskStore(s => s.checkAndResetDaily);
  const theme = useSettingsStore(s => s.theme);
  const maxScoreLimit = useSettingsStore(s => s.maxScoreLimit);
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
    const { earned, max } = calcDayScore(tasks, maxScoreLimit);
    const dailyTasks = tasks.filter(t => t.type === 'daily').map(t => ({ id: t.id, status: t.status, score: t.score }));
    saveRecord({
      date: todayStr(),
      earned,
      max,
      tasks: dailyTasks
    });
  }, [tasks, maxScoreLimit]);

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
