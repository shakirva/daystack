import { useState } from 'react';
import { useTaskStore } from '../store/taskStore';
import { TaskCard } from '../components/tasks/TaskCard';
import { TaskModal } from '../components/tasks/TaskModal';
import { useSettingsStore } from '../store/settingsStore';
import { daysUntil, formatDate } from '../utils/dateUtils';
import { Plus } from 'lucide-react';

export default function Goals() {
  const tasks = useTaskStore(s => s.tasks);
  const categories = useSettingsStore(s => s.categories);
  const [showModal, setShowModal] = useState(false);

  const longTermTasks = tasks.filter(t => t.type === 'long-term');
  const grouped = categories.map(cat => ({
    ...cat,
    tasks: longTermTasks.filter(t => t.category === cat.id),
  })).filter(g => g.tasks.length > 0);

  return (
    <div className="flex flex-col gap-4 pb-24 md:pb-8">
      <div className="flex items-center justify-between">
        <h1 className="font-display font-bold text-2xl text-white">🎯 Goals & Projects</h1>
        <button onClick={() => setShowModal(true)} className="flex items-center gap-1.5 bg-gold-500 text-black px-3 py-1.5 rounded-xl text-sm font-semibold">
          <Plus size={16} /> Add Goal
        </button>
      </div>

      {longTermTasks.length === 0 ? (
        <div className="text-center py-16 text-gray-500">
          <p className="text-5xl mb-3">🎯</p>
          <p className="font-medium">No long-term goals yet</p>
          <p className="text-sm mt-1">Add your first goal to get started</p>
        </div>
      ) : (
        grouped.map(cat => (
          <div key={cat.id}>
            <h3 className="text-xs font-semibold text-gray-400 mb-2 uppercase tracking-wide">{cat.icon} {cat.label}</h3>
            <div className="flex flex-col gap-2">
              {cat.tasks.map(t => (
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
          </div>
        ))
      )}

      <button
        onClick={() => setShowModal(true)}
        className="fixed bottom-20 right-4 md:bottom-8 md:right-8 w-14 h-14 rounded-full bg-gold-500 text-black shadow-lg shadow-gold-500/30 flex items-center justify-center z-40"
      >
        <Plus size={24} />
      </button>

      {showModal && <TaskModal onClose={() => setShowModal(false)} defaultType="long-term" />}
    </div>
  );
}
