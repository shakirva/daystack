import React from 'react';
import { useTaskStore } from '../../store/taskStore';
import { useSettingsStore } from '../../store/settingsStore';
import { categoryScore } from '../../utils/scoring';

export const CategoryStats: React.FC = () => {
  const tasks = useTaskStore(s => s.tasks);
  const categories = useSettingsStore(s => s.categories);

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2">
      {categories.map(cat => {
        const { pct } = categoryScore(tasks, cat.id);
        return (
          <div key={cat.id} className="bg-white/5 border border-white/10 rounded-xl p-2.5 flex flex-col items-center gap-1">
            <span className="text-xl">{cat.icon}</span>
            <div className="w-full bg-gray-700 rounded-full h-1.5 mt-1">
              <div
                className="h-1.5 rounded-full transition-all duration-500"
                style={{ width: `${pct}%`, backgroundColor: cat.accent }}
              />
            </div>
            <span className="text-xs text-gray-400">{pct}%</span>
          </div>
        );
      })}
    </div>
  );
};
