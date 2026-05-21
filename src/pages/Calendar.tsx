import { useNavigate } from 'react-router-dom';
import { useHistoryStore } from '../store/historyStore';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, getDay } from 'date-fns';

export default function Calendar() {
  const records = useHistoryStore(s => s.records);
  const navigate = useNavigate();
  const now = new Date();
  const days = eachDayOfInterval({ start: startOfMonth(now), end: endOfMonth(now) });
  const startDay = getDay(days[0]);

  const getColor = (pct: number) => {
    if (pct === 0) return 'bg-gray-800';
    if (pct < 50) return 'bg-red-900/60';
    if (pct < 75) return 'bg-yellow-700/60';
    if (pct < 90) return 'bg-emerald-700/60';
    return 'bg-emerald-500/80';
  };

  return (
    <div className="flex flex-col gap-4 pb-24 md:pb-8">
      <h1 className="font-display font-bold text-2xl text-white">📆 Calendar</h1>
      <p className="text-gray-400 text-sm">{format(now, 'MMMM yyyy')} — Daily score heatmap</p>

      <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
        <div className="grid grid-cols-7 gap-1 mb-2">
          {['Su','Mo','Tu','We','Th','Fr','Sa'].map(d => (
            <div key={d} className="text-center text-xs text-gray-500">{d}</div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {Array(startDay).fill(null).map((_, i) => <div key={`e-${i}`} />)}
          {days.map(day => {
            const key = format(day, 'yyyy-MM-dd');
            const rec = records.find(r => r.date === key);
            const pct = rec && rec.max > 0 ? Math.round((rec.earned / rec.max) * 100) : 0;
            const isToday = format(day, 'yyyy-MM-dd') === format(now, 'yyyy-MM-dd');
            return (
              <button
                key={key}
                title={`${format(day, 'MMM d')}: ${pct}%`}
                onClick={() => navigate(`/day/${key}`)}
                className={`aspect-square rounded-md flex items-center justify-center text-xs transition-transform hover:scale-105 active:scale-95 cursor-pointer ${getColor(pct)} ${
                  isToday ? 'ring-2 ring-gold-400' : ''
                }`}
              >
                <span className="text-gray-300 text-[10px]">{format(day, 'd')}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-2 text-xs text-gray-400 mt-2">
        <span>Less</span>
        {[0, 30, 60, 80, 100].map(p => (
          <div key={p} className={`w-4 h-4 rounded ${getColor(p)}`} />
        ))}
        <span>More</span>
      </div>
    </div>
  );
}
