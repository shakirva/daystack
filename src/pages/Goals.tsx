import { useState } from 'react';
import { useTaskStore } from '../store/taskStore';
import { TaskCard } from '../components/tasks/TaskCard';
import { TaskModal } from '../components/tasks/TaskModal';
import { Plus, Target } from 'lucide-react';

type GoalTab = 'weekly' | 'monthly' | 'yearly';

export default function Goals() {
  const tasks = useTaskStore(s => s.tasks);
  const [tab, setTab] = useState<GoalTab>('weekly');
  const [showModal, setShowModal] = useState(false);

  const goals = tasks.filter(t => t.type === tab);

  const completed = goals.filter(t => t.status === 'completed').length;
  const total = goals.length;
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;

  const sortedGoals = [...goals].sort((a, b) => {
    if (a.status === 'completed' && b.status !== 'completed') return 1;
    if (a.status !== 'completed' && b.status === 'completed') return -1;
    return 0;
  });

  return (
    <div className="flex flex-col gap-4 pb-24 md:pb-8">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="font-display font-bold text-2xl text-white flex items-center gap-2">
            <Target className="text-purple-400" /> Targets
          </h1>
          <p className="text-gray-400 text-sm">Long-term planning & goals</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-white/5 p-1 rounded-xl">
        {([
          { id: 'weekly', label: 'Weekly' },
          { id: 'monthly', label: 'Monthly' },
          { id: 'yearly', label: 'Yearly' },
        ] as const).map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
              tab === t.id
                ? 'bg-purple-500/20 text-purple-400 shadow-sm'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Progress */}
      <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex flex-col gap-2">
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-300 font-medium capitalize">{tab} Progress</span>
          <span className="text-gray-400">{completed}/{total} completed</span>
        </div>
        <div className="w-full bg-gray-800 rounded-full h-2">
          <div
            className={`h-2 rounded-full transition-all ${pct === 100 ? 'bg-emerald-500' : 'bg-purple-500'}`}
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {/* Goal list */}
      <div className="flex flex-col gap-2 mt-2">
        {sortedGoals.length === 0 ? (
          <div className="text-center py-12 text-gray-500 bg-white/5 rounded-2xl border border-white/5 border-dashed">
            <p className="text-4xl mb-3">🎯</p>
            <p className="font-medium">No {tab} targets set</p>
            <p className="text-sm mt-1">Tap + to set a goal</p>
          </div>
        ) : (
          sortedGoals.map(t => <TaskCard key={t.id} task={t} />)
        )}
      </div>

      {/* FAB */}
      <button
        onClick={() => setShowModal(true)}
        className="fixed bottom-20 right-4 md:bottom-8 md:right-8 w-14 h-14 rounded-full bg-purple-500 text-white shadow-lg shadow-purple-500/30 flex items-center justify-center z-40 hover:bg-purple-400 transition-colors"
      >
        <Plus size={24} />
      </button>

      {/* Modal */}
      {showModal && (
        <TaskModal
          onClose={() => setShowModal(false)}
          defaultType={tab}
        />
      )}
    </div>
  );
}
