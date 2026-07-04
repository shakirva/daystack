import { useState } from 'react';
import { useTaskStore } from '../store/taskStore';
import { useSettingsStore } from '../store/settingsStore';
import { calcDayCompletion } from '../utils/scoring';
import { greetingByHour, dayLabel } from '../utils/dateUtils';
import { ProgressRing } from '../components/dashboard/ScoreRing';
import { RecoveryBanner } from '../components/dashboard/CategoryStats';
import { TaskCard } from '../components/tasks/TaskCard';
import { TaskModal } from '../components/tasks/TaskModal';
import { Plus, Flame, Repeat, ListTodo } from 'lucide-react';

type Filter = 'all' | 'pending' | 'completed';
type ViewMode = 'all' | 'daily' | 'todos';

export default function Dashboard() {
  const tasks = useTaskStore(s => s.tasks);
  const { userName: name } = useSettingsStore();
  const [showModal, setShowModal] = useState(false);
  const [filter, setFilter] = useState<Filter>('all');
  const [viewMode, setViewMode] = useState<ViewMode>('all');

  const { completed, total, pct } = calcDayCompletion(tasks);

  // View mode filtering
  const viewFiltered = viewMode === 'daily'
    ? tasks.filter(t => t.type === 'daily' || t.recoveredFrom)
    : viewMode === 'todos'
    ? tasks.filter(t => t.type === 'todo' && !t.recoveredFrom)
    : tasks;

  // Status filtering
  const filtered = viewFiltered.filter(t =>
    filter === 'all' ? true :
    filter === 'pending' ? t.status !== 'completed' :
    t.status === 'completed'
  );

  // Sort: starred first, then recovered, then by priority
  const priorityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
  const sorted = [...filtered].sort((a, b) => {
    if (a.isStarred !== b.isStarred) return a.isStarred ? -1 : 1;
    if (a.recoveredFrom && !b.recoveredFrom) return -1;
    if (!a.recoveredFrom && b.recoveredFrom) return 1;
    return priorityOrder[a.priority] - priorityOrder[b.priority];
  });

  const topStreaks = tasks.filter(t => t.type === 'daily' && (t.streak ?? 0) > 0)
    .sort((a, b) => (b.streak ?? 0) - (a.streak ?? 0)).slice(0, 3);

  const pendingCount = tasks.filter(t => t.status !== 'completed').length;
  const recoveredCount = tasks.filter(t => t.recoveredFrom && t.status !== 'completed').length;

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
          <div className="flex gap-3 mt-2">
            <span className="text-xs text-gray-500">{pendingCount} pending</span>
            {recoveredCount > 0 && (
              <span className="text-xs text-amber-400">{recoveredCount} recovered</span>
            )}
          </div>
        </div>
      </div>

      {/* Recovery banner */}
      <RecoveryBanner />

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
      <div className="flex gap-2">
        {(['all', 'pending', 'completed'] as Filter[]).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1 rounded-full text-xs font-medium transition-all capitalize ${
              filter === f ? 'bg-gold-500 text-black' : 'bg-white/5 text-gray-400 hover:bg-white/10'
            }`}
          >
            {f}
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
