import { useState } from 'react';
import { useTaskStore } from '../store/taskStore';
import { TaskCard } from '../components/tasks/TaskCard';
import { TaskModal } from '../components/tasks/TaskModal';
import { daysUntil, formatDate } from '../utils/dateUtils';
import { TASK_TYPE_CONFIG } from '../utils/constants';
import { Plus } from 'lucide-react';

type GoalTab = 'weekly' | 'monthly' | 'yearly';

export default function Goals() {
  const tasks = useTaskStore(s => s.tasks);
  const [showModal, setShowModal] = useState(false);
  const [activeTab, setActiveTab] = useState<GoalTab>('weekly');

  const goalTasks = tasks.filter(t => t.type === activeTab);

  // Sort: incomplete first, then by priority
  const priorityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
  const sorted = [...goalTasks].sort((a, b) => {
    if (a.status === 'completed' && b.status !== 'completed') return 1;
    if (a.status !== 'completed' && b.status === 'completed') return -1;
    return priorityOrder[a.priority] - priorityOrder[b.priority];
  });

  const totalGoals = tasks.filter(t => t.type !== 'daily').length;

  return (
    <div className="flex flex-col gap-4 pb-24 md:pb-8">
      <div className="flex items-center justify-between">
        <h1 className="font-display font-bold text-2xl text-white">🎯 Goals & Plans</h1>
        <button onClick={() => setShowModal(true)} className="flex items-center gap-1.5 bg-gold-500 text-black px-3 py-1.5 rounded-xl text-sm font-semibold">
          <Plus size={16} /> Add Goal
        </button>
      </div>

      {/* Goal type tabs */}
      <div className="flex gap-1 bg-white/5 p-1 rounded-xl">
        {(['weekly', 'monthly', 'yearly'] as GoalTab[]).map(tab => {
          const config = TASK_TYPE_CONFIG[tab];
          const count = tasks.filter(t => t.type === tab).length;
          return (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                activeTab === tab
                  ? 'bg-gold-500 text-black shadow-lg shadow-gold-500/20'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <span>{config.icon}</span>
              <span>{config.label}</span>
              {count > 0 && (
                <span className={`text-xs px-1.5 py-0.5 rounded-full ${
                  activeTab === tab ? 'bg-black/20' : 'bg-white/10'
                }`}>
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-3 gap-2">
        {(['weekly', 'monthly', 'yearly'] as GoalTab[]).map(type => {
          const config = TASK_TYPE_CONFIG[type];
          const typeTasks = tasks.filter(t => t.type === type);
          const completed = typeTasks.filter(t => t.status === 'completed').length;
          return (
            <div key={type} className="bg-white/5 border border-white/10 rounded-xl p-3 text-center">
              <p className="text-lg">{config.icon}</p>
              <p className="text-xs text-gray-400 mt-1">{config.label}</p>
              <p className="font-display font-bold text-white mt-0.5">
                {completed}/{typeTasks.length}
              </p>
            </div>
          );
        })}
      </div>

      {totalGoals === 0 ? (
        <div className="text-center py-16 text-gray-500">
          <p className="text-5xl mb-3">🎯</p>
          <p className="font-medium">No goals yet</p>
          <p className="text-sm mt-1">Add your first weekly, monthly, or yearly goal</p>
        </div>
      ) : sorted.length === 0 ? (
        <div className="text-center py-10 text-gray-500">
          <p className="text-4xl mb-2">{TASK_TYPE_CONFIG[activeTab].icon}</p>
          <p>No {TASK_TYPE_CONFIG[activeTab].label.toLowerCase()} goals</p>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {sorted.map(t => (
            <div key={t.id}>
              <TaskCard task={t} />
              {t.dueDate && (
                <p className="text-xs text-gray-500 mt-1 pl-2">
                  📅 Due {formatDate(t.dueDate)} — {daysUntil(t.dueDate) > 0 ? `${daysUntil(t.dueDate)} days left` : 'Overdue'}
                </p>
              )}
              {t.milestone !== undefined && (
                <div className="mt-1 pl-2">
                  <div className="flex justify-between text-xs text-gray-500 mb-0.5">
                    <span>Progress</span><span>{t.milestone}%</span>
                  </div>
                  <div className="w-full bg-gray-700 rounded-full h-1.5">
                    <div className="h-1.5 rounded-full bg-gold-400 transition-all" style={{ width: `${t.milestone}%` }} />
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <button
        onClick={() => setShowModal(true)}
        className="fixed bottom-20 right-4 md:bottom-8 md:right-8 w-14 h-14 rounded-full bg-gold-500 text-black shadow-lg shadow-gold-500/30 flex items-center justify-center z-40"
      >
        <Plus size={24} />
      </button>

      {showModal && <TaskModal onClose={() => setShowModal(false)} defaultType={activeTab} />}
    </div>
  );
}
