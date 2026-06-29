import { useState } from 'react';
import { useTaskStore } from '../store/taskStore';
import { useSettingsStore } from '../store/settingsStore';
import { calcDayScore, performanceLabel } from '../utils/scoring';
import { greetingByHour, dayLabel } from '../utils/dateUtils';
import { TASK_TYPE_CONFIG } from '../utils/constants';
import { ScoreRing } from '../components/dashboard/ScoreRing';
import { TypeStats } from '../components/dashboard/CategoryStats';
import { TaskCard } from '../components/tasks/TaskCard';
import { TaskModal } from '../components/tasks/TaskModal';
import { Plus, Flame } from 'lucide-react';

type Filter = 'all' | 'pending' | 'completed';
type TimeTab = 'daily' | 'weekly' | 'monthly' | 'yearly';

export default function Dashboard() {
  const tasks = useTaskStore(s => s.tasks);
  const { userName: name, maxScoreLimit } = useSettingsStore();
  const [showModal, setShowModal] = useState(false);
  const [filter, setFilter] = useState<Filter>('all');
  const [activeTab, setActiveTab] = useState<TimeTab>('daily');

  const dailyTasks = tasks.filter(t => t.type === 'daily');
  const { earned, max, pct } = calcDayScore(tasks, maxScoreLimit);
  const { label, color } = performanceLabel(pct);

  // Filter tasks by active time tab
  const tabTasks = tasks.filter(t => t.type === activeTab);
  const filtered = tabTasks.filter(t =>
    filter === 'all' ? true :
    filter === 'pending' ? t.status !== 'completed' :
    t.status === 'completed'
  );

  // Sort: starred first, then by priority
  const priorityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
  const sorted = [...filtered].sort((a, b) => {
    if (a.isStarred !== b.isStarred) return a.isStarred ? -1 : 1;
    return priorityOrder[a.priority] - priorityOrder[b.priority];
  });

  const topStreaks = dailyTasks.filter(t => (t.streak ?? 0) > 0).sort((a, b) => (b.streak ?? 0) - (a.streak ?? 0)).slice(0, 3);

  const activeConfig = TASK_TYPE_CONFIG[activeTab];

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

      {/* Type stats */}
      <TypeStats />

      {/* Time-based tabs */}
      <div className="flex gap-1 bg-white/5 p-1 rounded-xl">
        {(['daily', 'weekly', 'monthly', 'yearly'] as TimeTab[]).map(tab => {
          const config = TASK_TYPE_CONFIG[tab];
          const count = tasks.filter(t => t.type === tab).length;
          return (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 flex items-center justify-center gap-1.5 px-2 py-2 rounded-lg text-xs font-medium transition-all ${
                activeTab === tab
                  ? 'bg-gold-500 text-black shadow-lg shadow-gold-500/20'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <span>{config.icon}</span>
              <span className="hidden sm:inline">{config.label}</span>
              {count > 0 && (
                <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                  activeTab === tab ? 'bg-black/20' : 'bg-white/10'
                }`}>
                  {count}
                </span>
              )}
            </button>
          );
        })}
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
          <p className="text-4xl mb-2">{activeConfig.icon}</p>
          <p className="font-medium">No {activeConfig.label.toLowerCase()} tasks</p>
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

      {showModal && <TaskModal onClose={() => setShowModal(false)} defaultType={activeTab} />}
    </div>
  );
}
