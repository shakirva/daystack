import { useState } from 'react';
import { useTaskStore } from '../store/taskStore';
import { useSettingsStore } from '../store/settingsStore';
import { calcDayCompletion } from '../utils/scoring';
import { greetingByHour, dayLabel, todayStr } from '../utils/dateUtils';
import { format } from 'date-fns';
import { ProgressRing } from '../components/dashboard/ScoreRing';
import { TaskCard } from '../components/tasks/TaskCard';
import { TaskModal } from '../components/tasks/TaskModal';
import { Plus, Flame, Repeat, ListTodo, CheckCircle2 } from 'lucide-react';
import type { Task } from '../types';

type Filter = 'all' | 'pending' | 'completedToday' | 'completed';
type ViewMode = 'all' | 'daily' | 'todos';

const isCompletedToday = (t: Task, today: string) => {
  if (t.type === 'daily') return Boolean(t.completedDates?.includes(today));
  if (t.status !== 'completed' || !t.completedAt) return false;
  try {
    return format(new Date(t.completedAt), 'yyyy-MM-dd') === today;
  } catch {
    return t.completedAt.startsWith(today);
  }
};

export default function Dashboard() {
  const tasks = useTaskStore(s => s.tasks);
  const { userName: name } = useSettingsStore();
  const [showModal, setShowModal] = useState(false);
  const [filter, setFilter] = useState<Filter>('all');
  const [viewMode, setViewMode] = useState<ViewMode>('all');

  const { completed, total, pct } = calcDayCompletion(tasks);

  // View mode filtering
  const viewFiltered = viewMode === 'daily'
    ? tasks.filter(t => t.type === 'daily')
    : viewMode === 'todos'
    ? tasks.filter(t => t.type === 'todo')
    : tasks;

  // Status filtering
  const today = todayStr();
  const filtered = viewFiltered.filter(t => {
    if (filter === 'all') return true;
    if (filter === 'completedToday') return isCompletedToday(t, today);
    const isCompleted = t.type === 'daily' ? t.completedDates?.includes(today) : t.status === 'completed';
    return filter === 'pending' ? !isCompleted : isCompleted;
  });

  // Sort: starred first, then by priority
  const priorityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
  const sorted = [...filtered].sort((a, b) => {
    if (a.isStarred !== b.isStarred) return a.isStarred ? -1 : 1;
    return priorityOrder[a.priority] - priorityOrder[b.priority];
  });

  const topStreaks = tasks.filter(t => t.type === 'daily' && (t.streak ?? 0) > 0)
    .sort((a, b) => (b.streak ?? 0) - (a.streak ?? 0)).slice(0, 3);

  const pendingCount = tasks.filter(t => {
    if (t.type === 'daily') return !t.completedDates?.includes(today);
    return t.status !== 'completed';
  }).length;

  const completedTodayCount = tasks.filter(t => isCompletedToday(t, today)).length;

  return (
    <div className="flex flex-col gap-4 pb-24 md:pb-8">
      {/* Greeting */}
      <div className="flex items-start justify-between">
        <div>
          <p className="text-gray-400 text-sm">{greetingByHour(name)}</p>
          <p className="text-xs text-gray-500">{dayLabel()}</p>
        </div>
        {topStreaks.length > 0 && (
          <div className="flex items-center gap-1 bg-orange-500/10 border border-orange-500/20 px-2.5 py-1 rounded-xl text-xs text-orange-400">
            <Flame size={13} />
            <span>{topStreaks[0].streak}d streak</span>
          </div>
        )}
      </div>

      {/* Progress card */}
      <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex items-center gap-6">
        <ProgressRing pct={pct} completed={completed} total={total} />
        <div>
          <h2 className="font-display font-bold text-xl text-white">Today's Progress</h2>
          <p className={`text-sm font-medium mt-1 ${pct >= 75 ? 'text-emerald-400' : pct >= 50 ? 'text-yellow-400' : 'text-gray-400'}`}>
            {pct >= 100 ? '🌟 All done!' : pct >= 75 ? '✅ Almost there!' : pct >= 50 ? '👍 Halfway done' : total > 0 ? '💪 Keep going!' : 'No daily tasks'}
          </p>
          <div className="flex items-center flex-wrap gap-2 mt-2">
            <span className="text-xs text-gray-500">{pendingCount} pending</span>
            <button
              onClick={() => setFilter(f => f === 'completedToday' ? 'all' : 'completedToday')}
              className={`flex items-center gap-1 text-xs px-2 py-0.5 rounded-full transition-colors ${
                filter === 'completedToday'
                  ? 'bg-emerald-500 text-black font-semibold'
                  : 'bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/25'
              }`}
              title="View tasks completed today"
            >
              <CheckCircle2 size={11} />
              <span>{completedTodayCount} completed today</span>
            </button>
          </div>
        </div>
      </div>

      {/* View mode tabs */}
      <div className="flex gap-1 bg-white/5 p-1 rounded-xl">
        {([
          { key: 'all', label: 'All Tasks', icon: ListTodo },
          { key: 'daily', label: 'Daily Habits', icon: Repeat },
          { key: 'todos', label: 'To-Do List', icon: ListTodo },
        ] as const).map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setViewMode(key)}
            className={`flex-1 flex items-center justify-center gap-1.5 px-2 py-2 rounded-lg text-xs font-medium transition-all ${
              viewMode === key
                ? 'bg-gold-500 text-black shadow-lg shadow-gold-500/20'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Icon size={14} />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 flex-wrap">
        {([
          { key: 'all', label: 'All' },
          { key: 'pending', label: 'Pending' },
          { key: 'completedToday', label: `Completed Today (${completedTodayCount})` },
          { key: 'completed', label: 'All Completed' },
        ] as { key: Filter; label: string }[]).map(f => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
              filter === f.key ? 'bg-gold-500 text-black' : 'bg-white/5 text-gray-400 hover:bg-white/10'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Task list */}
      {sorted.length === 0 ? (
        <div className="text-center py-10 text-gray-500">
          <p className="text-4xl mb-2">✅</p>
          <p className="font-medium">No tasks here!</p>
          <p className="text-sm mt-1">Tap + to add one</p>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {sorted.map(t => <TaskCard key={t.id} task={t} />)}
        </div>
      )}

      {/* FAB */}
      <button
        onClick={() => setShowModal(true)}
        className="fixed bottom-20 right-4 md:bottom-8 md:right-8 w-14 h-14 rounded-full bg-gold-500 text-black shadow-lg shadow-gold-500/30 flex items-center justify-center z-40 hover:bg-gold-400 transition-colors"
      >
        <Plus size={24} />
      </button>

      {showModal && <TaskModal onClose={() => setShowModal(false)} />}
    </div>
  );
}
