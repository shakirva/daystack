import { useParams, useNavigate } from 'react-router-dom';
import { useHistoryStore } from '../store/historyStore';
import { useTaskStore } from '../store/taskStore';
import { useSettingsStore } from '../store/settingsStore';
import { format, parseISO } from 'date-fns';
import { ArrowLeft, CheckCircle2, Circle, SkipForward } from 'lucide-react';
import { PRIORITY_COLORS } from '../utils/constants';
import { performanceLabel } from '../utils/scoring';

export default function DayReport() {
  const { date } = useParams<{ date: string }>();
  const navigate = useNavigate();
  const records = useHistoryStore(s => s.records);
  const tasksStore = useTaskStore(s => s.tasks);
  const categories = useSettingsStore(s => s.categories);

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

  const pct = record.max > 0 ? Math.round((record.earned / record.max) * 100) : 0;
  const { label, color } = performanceLabel(pct);

  const displayTasks = record.tasks.map(rt => {
    const fullTask = tasksStore.find(t => t.id === rt.id);
    const cat = fullTask ? categories.find(c => c.id === fullTask.category) : undefined;
    return {
      ...rt,
      title: fullTask?.title || 'Unknown / Deleted Task',
      priority: fullTask?.priority || 'medium',
      cat
    };
  });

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
          <p className="text-gray-400 text-sm">Daily Performance Summary</p>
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
              className={`transition-all duration-1000 ${color}`}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-display font-bold text-xl">{pct}%</span>
          </div>
        </div>
        <p className={`font-medium ${color}`}>{label}</p>
        <p className="text-gray-400 text-sm mt-1">{record.earned} / {record.max} points earned</p>
      </div>

      <div>
        <h3 className="font-semibold text-gray-300 mb-3">Tasks Logged on this Day</h3>
        <div className="flex flex-col gap-2">
          {displayTasks.map((t, i) => (
            <div key={`${t.id}-${i}`} className="bg-white/5 border border-white/10 rounded-xl p-3 flex items-start gap-3">
              <div className="mt-0.5 shrink-0">
                {t.status === 'completed' ? <CheckCircle2 className="text-emerald-400" size={20} /> :
                 t.status === 'skipped' ? <SkipForward className="text-gray-500" size={20} /> :
                 <Circle className="text-gray-500" size={20} />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className={`text-sm font-medium ${t.status === 'completed' ? 'line-through text-gray-500' : 'text-white'}`}>
                    {t.title}
                  </span>
                  <span className={`text-xs px-1.5 py-0.5 rounded-full ${PRIORITY_COLORS[t.priority]} text-white`}>
                    {t.priority}
                  </span>
                </div>
                {t.cat && (
                  <span className="text-xs mt-0.5 inline-block" style={{ color: t.cat.accent }}>
                    {t.cat.icon} {t.cat.label}
                  </span>
                )}
              </div>
              <div className="shrink-0 text-xs font-bold text-gold-400 mt-1">
                {t.score}pt
              </div>
            </div>
          ))}
          {displayTasks.length === 0 && (
            <p className="text-gray-500 text-sm text-center py-4">No specific task details saved.</p>
          )}
        </div>
      </div>
    </div>
  );
}
