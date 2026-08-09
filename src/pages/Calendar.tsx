import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTaskStore } from '../store/taskStore';
import { calcDayCompletion, APP_START_DATE } from '../utils/scoring';
import {
  format, startOfMonth, endOfMonth, eachDayOfInterval, getDay,
  subMonths, addMonths, isBefore, isAfter, startOfDay
} from 'date-fns';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Calendar() {
  const tasks = useTaskStore(s => s.tasks);
  const navigate = useNavigate();
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const days = eachDayOfInterval({
    start: startOfMonth(currentMonth),
    end: endOfMonth(currentMonth)
  });
  const startDay = getDay(days[0]);

  const getColor = (completedCount: number, totalCount: number) => {
    if (totalCount === 0) return 'bg-gray-800/50';
    const pct = (completedCount / totalCount) * 100;
    if (pct === 0) return 'bg-red-900/60';
    if (pct < 50) return 'bg-orange-800/60';
    if (pct < 75) return 'bg-yellow-700/60';
    if (pct < 100) return 'bg-emerald-700/60';
    return 'bg-emerald-500/80';
  };

  const today = startOfDay(new Date());
  
  return (
    <div className="flex flex-col gap-4 pb-24 md:pb-8">
      <h1 className="font-display font-bold text-2xl text-white">📆 Calendar</h1>

      {/* Month navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
          className="p-2 rounded-xl bg-white/5 text-gray-400 hover:text-white hover:bg-white/10 transition-all"
        >
          <ChevronLeft size={20} />
        </button>
        <p className="font-display font-bold text-lg text-white">
          {format(currentMonth, 'MMMM yyyy')}
        </p>
        <button
          onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
          className="p-2 rounded-xl bg-white/5 text-gray-400 hover:text-white hover:bg-white/10 transition-all"
        >
          <ChevronRight size={20} />
        </button>
      </div>

      <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
        <div className="grid grid-cols-7 gap-1 mb-2">
          {['Su','Mo','Tu','We','Th','Fr','Sa'].map(d => (
            <div key={d} className="text-center text-xs text-gray-500 font-medium">{d}</div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {Array(startDay).fill(null).map((_, i) => <div key={`e-${i}`} />)}
          {days.map(day => {
            const key = format(day, 'yyyy-MM-dd');
            
            // Only show habits for days starting May 23, 2026, and not in the future
            const isHabitDay = !isBefore(day, APP_START_DATE) && !isAfter(day, today);
            
            let completedCount = 0;
            let totalCount = 0;

            if (isHabitDay) {
              const stats = calcDayCompletion(tasks, key);
              completedCount = stats.completed;
              totalCount = stats.total;
            }

            const isToday = key === format(today, 'yyyy-MM-dd');
            
            // Generate title status
            let title = `${format(day, 'MMM d')}`;
            if (isHabitDay && totalCount > 0) {
              if (completedCount === totalCount) {
                title += `: All ${totalCount} habits completed!`;
              } else {
                const pending = totalCount - completedCount;
                title += `: ${pending} pending (${completedCount}/${totalCount} done)`;
              }
            } else if (!isHabitDay) {
              title += `: No data`;
            }

            return (
              <button
                key={key}
                title={title}
                onClick={() => navigate(`/day/${key}`)}
                className={`aspect-square rounded-lg flex flex-col items-center justify-center text-xs transition-transform hover:scale-105 active:scale-95 cursor-pointer ${
                  isHabitDay && totalCount > 0 ? getColor(completedCount, totalCount) : 'bg-gray-800/30'
                } ${isToday ? 'ring-2 ring-gold-400' : ''}`}
              >
                <span className="text-gray-300 text-[10px]">{format(day, 'd')}</span>
                {isHabitDay && totalCount > 0 && (
                  <span className="text-[8px] text-gray-400">{completedCount}/{totalCount}</span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-2 text-xs text-gray-400">
        <span>Less</span>
        <div className="w-4 h-4 rounded bg-red-900/60" />
        <div className="w-4 h-4 rounded bg-orange-800/60" />
        <div className="w-4 h-4 rounded bg-yellow-700/60" />
        <div className="w-4 h-4 rounded bg-emerald-700/60" />
        <div className="w-4 h-4 rounded bg-emerald-500/80" />
        <span>More</span>
      </div>
    </div>
  );
}
