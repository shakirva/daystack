import { useParams, useNavigate } from 'react-router-dom';
import { useHistoryStore } from '../store/historyStore';
import { format, parseISO } from 'date-fns';
import { ArrowLeft, CheckCircle2, Circle, SkipForward } from 'lucide-react';

export default function DayReport() {
  const { date } = useParams<{ date: string }>();
  const navigate = useNavigate();
  const records = useHistoryStore(s => s.records);

  const record = records.find(r => r.date === date);

  if (!record) {
    return (
      <div className="flex flex-col gap-4 pb-24 md:pb-8">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-gray-400 hover:text-white w-max">
          <ArrowLeft size={18} /> Back
        </button>
        <div className="text-center py-20 text-gray-500">
          <p className="text-5xl mb-3">📭</p>
          <p>No activity recorded for this date.</p>
        </div>
      </div>
    );
  }

  const pct = record.totalCount > 0 ? Math.round((record.completedCount / record.totalCount) * 100) : 0;

  return (
    <div className="flex flex-col gap-6 pb-24 md:pb-8">
      <div className="flex items-center gap-4">
        <button onClick={() => navigate(-1)} className="p-2 -ml-2 text-gray-400 hover:text-white rounded-full hover:bg-white/5 transition-colors">
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 className="font-display font-bold text-2xl text-white">
            {date ? format(parseISO(date), 'MMMM d, yyyy') : 'Day Report'}
          </h1>
          <p className="text-gray-400 text-sm">Daily Task Summary</p>
        </div>
      </div>

      <div className="bg-white/5 border border-white/10 rounded-2xl p-5 text-center flex flex-col items-center justify-center">
        <div className="relative w-24 h-24 mb-3 flex items-center justify-center">
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
            <path
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              fill="none"
              stroke="rgba(255,255,255,0.1)"
              strokeWidth="3"
            />
            <path
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeDasharray={`${pct}, 100`}
              className={`transition-all duration-1000 ${pct >= 75 ? 'text-emerald-400' : pct >= 50 ? 'text-yellow-400' : 'text-red-400'}`}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-display font-bold text-xl">{pct}%</span>
          </div>
        </div>
        <p className={`font-medium ${pct >= 75 ? 'text-emerald-400' : pct >= 50 ? 'text-yellow-400' : 'text-red-400'}`}>
          {pct >= 100 ? '🌟 Perfect Day!' : pct >= 75 ? '✅ Great Day' : pct >= 50 ? '👍 Decent Day' : '⚡ Keep Improving'}
        </p>
        <p className="text-gray-400 text-sm mt-1">{record.completedCount} / {record.totalCount} tasks completed</p>
      </div>

      <div>
        <h3 className="font-semibold text-gray-300 mb-3">Tasks on this Day</h3>
        <div className="flex flex-col gap-2">
          {record.tasks.map((t, i) => (
            <div key={`${t.id}-${i}`} className="bg-white/5 border border-white/10 rounded-xl p-3 flex items-start gap-3">
              <div className="mt-0.5 shrink-0">
                {t.status === 'completed' ? <CheckCircle2 className="text-emerald-400" size={20} /> :
                 t.status === 'skipped' ? <SkipForward className="text-gray-500" size={20} /> :
                 <Circle className="text-gray-500" size={20} />}
              </div>
              <div className="flex-1 min-w-0">
                <span className={`text-sm font-medium ${t.status === 'completed' ? 'line-through text-gray-500' : 'text-white'}`}>
                  {t.title}
                </span>
                {t.recovered && (
                  <span className="text-xs text-amber-400 ml-2">↩ recovered</span>
                )}
              </div>
            </div>
          ))}
          {record.tasks.length === 0 && (
            <p className="text-gray-500 text-sm text-center py-4">No specific task details saved.</p>
          )}
        </div>
      </div>
    </div>
  );
}
