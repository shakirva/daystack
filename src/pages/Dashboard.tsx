import { useState } from 'react';
import { useTaskStore } from '../store/taskStore';
import { useSettingsStore } from '../store/settingsStore';
import { calcDayScore, performanceLabel } from '../utils/scoring';
import { greetingByHour, dayLabel } from '../utils/dateUtils';
import { CATEGORIES } from '../utils/constants';
import { ScoreRing } from '../components/dashboard/ScoreRing';
import { PrayerWidget } from '../components/dashboard/PrayerWidget';
import { CategoryStats } from '../components/dashboard/CategoryStats';
import { TaskCard } from '../components/tasks/TaskCard';
import { TaskModal } from '../components/tasks/TaskModal';
import { Plus, Flame } from 'lucide-react';

type Filter = 'all' | 'pending' | 'completed';

export default function Dashboard() {
  const tasks = useTaskStore(s => s.tasks);
  const name = useSettingsStore(s => s.userName);
  const [showModal, setShowModal] = useState(false);
  const [filter, setFilter] = useState<Filter>('all');

  const dailyTasks = tasks.filter(t => t.type === 'daily');
  const { earned, max, pct } = calcDayScore(tasks);
  const { label, color } = performanceLabel(pct);

  const filtered = dailyTasks.filter(t =>
    filter === 'all' ? true :
    filter === 'pending' ? t.status !== 'completed' :
    t.status === 'completed'
  );

  const grouped = CATEGORIES.map(cat => ({
    ...cat,
    tasks: filtered.filter(t => t.category === cat.id),
  })).filter(g => g.tasks.length > 0);

  const topStreaks = dailyTasks.filter(t => (t.streak ?? 0) > 0).sort((a, b) => (b.streak ?? 0) - (a.streak ?? 0)).slice(0, 3);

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

      {/* Score card */}
      <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex items-center gap-6">
        <ScoreRing pct={pct} earned={earned} max={max} />
        <div>
          <h2 className="font-display font-bold text-xl text-white">Today's Score</h2>
          <p className={`text-sm font-medium mt-1 ${color}`}>{label}</p>
          <p className="text-xs text-gray-400 mt-1">{earned} / {max} points</p>
        </div>
      </div>

      {/* Prayer widget — always visible */}
      <PrayerWidget />

      {/* Category stats */}
      <CategoryStats />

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

      {/* Tasks grouped by category */}
      {grouped.length === 0 ? (
        <div className="text-center py-10 text-gray-500">
          <p className="text-4xl mb-2">✅</p>
          <p>No tasks here!</p>
        </div>
      ) : (
        grouped.map(cat => (
          <div key={cat.id}>
            <h3 className="text-xs font-semibold text-gray-400 mb-2 uppercase tracking-wide">
              {cat.icon} {cat.label}
            </h3>
            <div className="flex flex-col gap-2">
              {cat.tasks.map(t => <TaskCard key={t.id} task={t} />)}
            </div>
          </div>
        ))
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
