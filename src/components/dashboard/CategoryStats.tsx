import React from 'react';
import { useTaskStore } from '../../store/taskStore';
import { useHistoryStore } from '../../store/historyStore';
import { getMissedTasks } from '../../utils/scoring';
import { format, parseISO } from 'date-fns';
import { RotateCcw, AlertTriangle } from 'lucide-react';

export const RecoveryBanner: React.FC = () => {
  const tasks = useTaskStore(s => s.tasks);
  const recoverTask = useTaskStore(s => s.recoverTask);
  const records = useHistoryStore(s => s.records);

  const missed = getMissedTasks(records, tasks, 3);

  // Filter out tasks already recovered today
  const alreadyRecovered = tasks.filter(t => t.recoveredFrom).map(t => `${t.id}-${t.recoveredFrom}`);
  const filteredMissed = missed.map(day => ({
    ...day,
    tasks: day.tasks.filter(t => {
      // Check if this specific task+date combo was already recovered
      const key = `${t.id}-${day.date}`;
      return !alreadyRecovered.includes(key);
    }),
  })).filter(day => day.tasks.length > 0);

  if (filteredMissed.length === 0) return null;

  const totalMissed = filteredMissed.reduce((s, d) => s + d.tasks.length, 0);

  return (
    <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4">
      <div className="flex items-center gap-2 mb-3">
        <AlertTriangle size={18} className="text-amber-400" />
        <h3 className="font-semibold text-amber-400 text-sm">
          {totalMissed} missed task{totalMissed > 1 ? 's' : ''} to recover
        </h3>
      </div>
      <p className="text-xs text-gray-400 mb-3">
        You can recover daily tasks from the last 3 days and complete them today.
      </p>
      <div className="flex flex-col gap-2">
        {filteredMissed.map(day => (
          <div key={day.date}>
            <p className="text-xs text-gray-500 mb-1 font-medium">
              📅 {format(parseISO(day.date), 'EEEE, MMM d')}
            </p>
            {day.tasks.map(t => (
              <div key={`${t.id}-${day.date}`} className="flex items-center justify-between bg-black/20 rounded-xl px-3 py-2 mb-1">
                <span className="text-sm text-gray-300">{t.title}</span>
                <button
                  onClick={() => recoverTask(t.id, day.date)}
                  className="flex items-center gap-1 bg-amber-500/20 text-amber-400 px-3 py-1 rounded-lg text-xs font-medium hover:bg-amber-500/30 transition-colors"
                >
                  <RotateCcw size={12} />
                  Recover
                </button>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};
