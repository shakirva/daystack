import React from 'react';
import { useTaskStore } from '../../store/taskStore';
import { PRAYERS } from '../../utils/constants';

import { todayStr } from '../../utils/dateUtils';

export const PrayerWidget: React.FC = () => {
  const tasks = useTaskStore(s => s.tasks);
  const toggleTaskDate = useTaskStore(s => s.toggleTaskDate);

  const prayerTasks = PRAYERS.map(p =>
    tasks.find(t => t.title.startsWith(p))
  );

  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
      <h3 className="font-display font-semibold text-sm text-gray-300 mb-3">🕌 Daily Prayers</h3>
      <div className="grid grid-cols-5 gap-2">
        {PRAYERS.map((prayer, i) => {
          const task = prayerTasks[i];
          const today = todayStr();
          const done = task?.completedDates?.includes(today);
          return (
            <button
              key={prayer}
              onClick={() => task && toggleTaskDate(task.id, today)}
              className={`flex flex-col items-center gap-1 py-2 px-1 rounded-xl border transition-all text-xs font-medium ${
                done
                  ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-400'
                  : 'bg-white/5 border-white/10 text-gray-400 hover:border-white/30'
              }`}
            >
              <span className="text-lg">{done ? '✅' : '🕌'}</span>
              {prayer}
            </button>
          );
        })}
      </div>
    </div>
  );
};
