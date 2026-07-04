import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useHistoryStore } from '../store/historyStore';
import {
  format, startOfMonth, endOfMonth, eachDayOfInterval, getDay,
  subMonths, addMonths, isSameMonth
} from 'date-fns';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Reports() {
  const records = useHistoryStore(s => s.records);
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

  // Monthly stats
  const monthRecords = records.filter(r => {
    const d = new Date(r.date + 'T00:00:00');
    return isSameMonth(d, currentMonth);
  });
  const totalDays = monthRecords.length;
  const perfectDays = monthRecords.filter(r => r.totalCount > 0 && r.completedCount === r.totalCount).length;
  const avgCompletion = totalDays > 0
    ? Math.round(monthRecords.reduce((s, r) => s + (r.totalCount > 0 ? (r.completedCount / r.totalCount) * 100 : 0), 0) / totalDays)
    : 0;
  const totalCompleted = monthRecords.reduce((s, r) => s + r.completedCount, 0);
  const totalTasks = monthRecords.reduce((s, r) => s + r.totalCount, 0);

  return (
    <div className="flex flex-col gap-5 pb-24 md:pb-8">
      <h1 className="font-display font-bold text-2xl text-white">📊 Daily Reports</h1>

      {/* Month navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
          className="p-2 rounded-xl bg-white/5 text-gray-400 hover:text-white hover:bg-white/10 transition-all"
        >
          <ChevronLeft size={20} />
        </button>
        <h2 className="font-display font-bold text-lg text-white">
          {format(currentMonth, 'MMMM yyyy')}
        </h2>
        <button
          onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
          className="p-2 rounded-xl bg-white/5 text-gray-400 hover:text-white hover:bg-white/10 transition-all"
        >
          <ChevronRight size={20} />
        </button>
      </div>

      {/* Monthly summary */}
      <div className="grid grid-cols-3 gap-2">
        <div className="bg-white/5 border border-white/10 rounded-xl p-3 text-center">
          <p className="text-2xl font-display font-bold text-emerald-400">{perfectDays}</p>
          <p className="text-xs text-gray-400 mt-0.5">Perfect Days</p>
        </div>
        <div className="bg-white/5 border border-white/10 rounded-xl p-3 text-center">
          <p className="text-2xl font-display font-bold text-gold-400">{avgCompletion}%</p>
          <p className="text-xs text-gray-400 mt-0.5">Avg Completion</p>
        </div>
        <div className="bg-white/5 border border-white/10 rounded-xl p-3 text-center">
          <p className="text-2xl font-display font-bold text-blue-400">{totalCompleted}<span className="text-gray-500 text-sm">/{totalTasks}</span></p>
          <p className="text-xs text-gray-400 mt-0.5">Tasks Done</p>
        </div>
      </div>

      {/* Calendar heatmap */}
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
            const rec = records.find(r => r.date === key);
            const completedCount = rec?.completedCount ?? 0;
            const totalCount = rec?.totalCount ?? 0;
            const pct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : -1;
            const isToday = format(day, 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd');
            return (
              <button
                key={key}
                title={`${format(day, 'MMM d')}: ${pct >= 0 ? `${completedCount}/${totalCount} (${pct}%)` : 'No data'}`}
                onClick={() => navigate(`/day/${key}`)}
                className={`aspect-square rounded-lg flex flex-col items-center justify-center transition-transform hover:scale-105 active:scale-95 cursor-pointer ${
                  pct >= 0 ? getColor(completedCount, totalCount) : 'bg-gray-800/30'
                } ${isToday ? 'ring-2 ring-gold-400' : ''}`}
              >
                <span className="text-gray-300 text-[10px]">{format(day, 'd')}</span>
                {pct >= 0 && (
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

      {/* Day list for the month */}
      {monthRecords.length > 0 && (
        <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
          <h3 className="font-semibold text-sm text-gray-300 mb-3">Daily Breakdown</h3>
          <div className="flex flex-col gap-1.5 max-h-60 overflow-y-auto">
            {[...monthRecords].reverse().map(r => {
              const pct = r.totalCount > 0 ? Math.round((r.completedCount / r.totalCount) * 100) : 0;
              return (
                <button
                  key={r.date}
                  onClick={() => navigate(`/day/${r.date}`)}
                  className="flex items-center justify-between bg-black/20 rounded-xl px-3 py-2 hover:bg-white/5 transition-colors"
                >
                  <span className="text-sm text-gray-300">{format(new Date(r.date + 'T00:00:00'), 'EEE, MMM d')}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-500">{r.completedCount}/{r.totalCount}</span>
                    <div className="w-16 bg-gray-700 rounded-full h-1.5">
                      <div
                        className="h-1.5 rounded-full transition-all"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: pct >= 100 ? '#10b981' : pct >= 75 ? '#22c55e' : pct >= 50 ? '#f59e0b' : '#f43f5e'
                        }}
                      />
                    </div>
                    <span className={`text-xs font-medium w-8 text-right ${pct >= 75 ? 'text-emerald-400' : pct >= 50 ? 'text-yellow-400' : 'text-red-400'}`}>
                      {pct}%
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {monthRecords.length === 0 && (
        <div className="text-center py-10 text-gray-500">
          <p className="text-5xl mb-3">📊</p>
          <p>No data for this month yet</p>
        </div>
      )}
    </div>
  );
}
