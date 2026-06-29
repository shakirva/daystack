import React from 'react';
import { useTaskStore } from '../../store/taskStore';
import { typeScore } from '../../utils/scoring';
import { TASK_TYPES, TASK_TYPE_CONFIG } from '../../utils/constants';

export const TypeStats: React.FC = () => {
  const tasks = useTaskStore(s => s.tasks);

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
      {TASK_TYPES.map(type => {
        const config = TASK_TYPE_CONFIG[type];
        const { pct, earned, max } = typeScore(tasks, type);
        const count = tasks.filter(t => t.type === type).length;
        if (count === 0) return null;
        return (
          <div key={type} className="bg-white/5 border border-white/10 rounded-xl p-3 flex flex-col items-center gap-1.5">
            <span className="text-xl">{config.icon}</span>
            <span className="text-xs font-medium text-gray-300">{config.label}</span>
            <div className="w-full bg-gray-700 rounded-full h-1.5 mt-0.5">
              <div
                className="h-1.5 rounded-full transition-all duration-500"
                style={{ width: `${pct}%`, backgroundColor: config.accent }}
              />
            </div>
            <div className="flex items-center justify-between w-full">
              <span className="text-xs text-gray-500">{earned}/{max}pt</span>
              <span className="text-xs font-semibold" style={{ color: config.accent }}>{pct}%</span>
            </div>
          </div>
        );
      })}
    </div>
  );
};
