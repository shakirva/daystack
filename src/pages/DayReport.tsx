import { useParams, useNavigate } from 'react-router-dom';
import { useTaskStore } from '../store/taskStore';
import { calcDayCompletion } from '../utils/scoring';
import { format, parseISO, isAfter, startOfDay } from 'date-fns';
import { ArrowLeft, CheckCircle2, Circle } from 'lucide-react';

export default function DayReport() {
  const { date } = useParams<{ date: string }>();
  const navigate = useNavigate();
  const tasks = useTaskStore(s => s.tasks);
  const toggleTaskDate = useTaskStore(s => s.toggleTaskDate);

  if (!date) return null;

  const dayDate = parseISO(date);
  const today = startOfDay(new Date());

  if (isAfter(dayDate, today)) {
    return (
      <div className="flex flex-col gap-4">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors w-fit">
          <ArrowLeft size={20} /> Back
        </button>
        <p className="text-gray-400 mt-10 text-center">Cannot view reports for future dates.</p>
      </div>
    );
  }

  const recurring = tasks.filter(t => t.type === 'daily');
  const stats = calcDayCompletion(tasks, date);

  return (
    <div className="flex flex-col gap-4 pb-24 md:pb-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors">
          <ArrowLeft size={20} />
          <span className="font-medium">Back</span>
        </button>
        <p className="text-sm font-semibold text-gray-500 uppercase tracking-widest">
          {format(dayDate, 'MMM d, yyyy')}
        </p>
      </div>

      <h1 className="font-display font-bold text-3xl text-white mt-2">Daily Summary</h1>

      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex flex-col items-center justify-center">
          <p className="text-3xl font-display font-bold text-white">{stats.pct}%</p>
          <p className="text-xs text-gray-400 mt-1">Completion</p>
        </div>
        <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex flex-col items-center justify-center">
          <p className="text-3xl font-display font-bold text-gold-400">
            {stats.completed}<span className="text-lg text-gray-500">/{stats.total}</span>
          </p>
          <p className="text-xs text-gray-400 mt-1">Habits Done</p>
        </div>
      </div>

      <div className="bg-white/5 border border-white/10 rounded-2xl p-4 mt-2">
        <h3 className="font-semibold text-sm text-gray-300 mb-3 flex items-center justify-between">
          <span>Habits Tracked ({date})</span>
          <span className="text-xs text-gray-500 font-normal">Tap to toggle</span>
        </h3>
        <div className="flex flex-col gap-2">
          {recurring.length === 0 ? (
            <p className="text-gray-500 text-sm text-center py-4">No habits available for tracking.</p>
          ) : (
            recurring.map(task => {
              const isCompleted = task.completedDates?.includes(date);
              
              return (
                <button
                  key={task.id}
                  onClick={() => toggleTaskDate(task.id, date)}
                  className={`flex items-center gap-3 p-3 rounded-xl border transition-all text-left ${
                    isCompleted
                      ? 'bg-emerald-500/10 border-emerald-500/20 text-gray-300'
                      : 'bg-black/20 border-white/5 hover:bg-white/5 text-gray-400'
                  }`}
                >
                  {isCompleted ? (
                    <CheckCircle2 className="text-emerald-500 flex-shrink-0" size={20} />
                  ) : (
                    <Circle className="text-gray-600 flex-shrink-0" size={20} />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className={`font-medium truncate ${isCompleted ? 'line-through decoration-emerald-500/30' : ''}`}>
                      {task.title}
                    </p>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
