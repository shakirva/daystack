import React from 'react';
import { useTaskStore } from '../../store/taskStore';
import { getMissedTasks } from '../../utils/scoring';
import { format, parseISO } from 'date-fns';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';

export const RecoveryBanner: React.FC = () => {
  const tasks = useTaskStore(s => s.tasks);
  const toggleTaskDate = useTaskStore(s => s.toggleTaskDate);

  const missed = getMissedTasks(tasks, 3); // last 3 days

  if (missed.length === 0) return null;

  const totalMissed = missed.reduce((s, d) => s + d.tasks.length, 0);

  return (
    <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4">
      <div className="flex items-center gap-2 mb-3">
        <AlertTriangle size={18} className="text-amber-400" />
        <h3 className="font-semibold text-amber-400 text-sm">
          {totalMissed} missed task{totalMissed > 1 ? 's' : ''} to recover
        </h3>
      </div>
      <p className="text-xs text-gray-400 mb-3">
        You missed some habits in the last 3 days. Complete them directly here.
      </p>
      <div className="flex flex-col gap-2">
        {missed.map(day => (
          <div key={day.date}>
            <p className="text-xs text-gray-500 mb-1 font-medium">
              📅 {format(parseISO(day.date), 'EEEE, MMM d')}
            </p>
            {day.tasks.map(t => (
              <div key={`${t.id}-${day.date}`} className="flex items-center justify-between bg-black/20 rounded-xl px-3 py-2 mb-1 border border-white/5">
                <span className="text-sm text-gray-300 truncate max-w-[180px]">{t.title}</span>
                <button
                  onClick={() => toggleTaskDate(t.id, day.date)}
                  className="flex items-center gap-1 bg-emerald-500/20 text-emerald-400 px-3 py-1 rounded-lg text-xs font-medium hover:bg-emerald-500/30 transition-colors"
                >
                  <CheckCircle2 size={12} />
                  Complete
                </button>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};
