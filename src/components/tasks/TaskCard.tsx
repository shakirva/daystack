import React, { useState } from 'react';
import type { Task } from '../../types';
import { useTaskStore } from '../../store/taskStore';
import { PRIORITY_COLORS } from '../../utils/constants';
import { format, parseISO } from 'date-fns';
import { CheckCircle2, SkipForward, Circle, Star, ChevronDown, ChevronUp, Trash2, RotateCcw, Repeat } from 'lucide-react';

interface Props { task: Task; }

export const TaskCard: React.FC<Props> = ({ task }) => {
  const setStatus = useTaskStore(s => s.setStatus);
  const toggleStar = useTaskStore(s => s.toggleStar);
  const deleteTask = useTaskStore(s => s.deleteTask);
  const toggleSubTask = useTaskStore(s => s.toggleSubTask);
  const [expanded, setExpanded] = useState(false);

  const completedSubs = task.subTasks.filter(s => s.completed).length;

  return (
    <div className={`bg-white/5 border rounded-xl p-3 transition-all ${
      task.status === 'completed' ? 'border-emerald-500/30 opacity-75' :
      task.status === 'skipped'   ? 'border-gray-600/30 opacity-50' :
      task.recoveredFrom ? 'border-amber-500/20 hover:border-amber-500/40' :
      'border-white/10 hover:border-white/20'
    }`}>
      <div className="flex items-start gap-3">
        {/* Status toggle */}
        <button
          onClick={() => setStatus(task.id, task.status === 'completed' ? 'pending' : 'completed')}
          className="mt-0.5 shrink-0"
        >
          {task.status === 'completed'
            ? <CheckCircle2 className="text-emerald-400" size={20} />
            : <Circle className="text-gray-500 hover:text-emerald-400 transition-colors" size={20} />}
        </button>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className={`text-sm font-medium ${task.status === 'completed' ? 'line-through text-gray-500' : 'text-white'}`}>
              {task.title}
            </span>
            <span className={`text-xs px-1.5 py-0.5 rounded-full ${PRIORITY_COLORS[task.priority]} text-white`}>
              {task.priority}
            </span>
            {task.type === 'daily' && !task.recoveredFrom && (
              <span className="flex items-center gap-0.5 text-xs text-blue-400 bg-blue-500/10 px-1.5 py-0.5 rounded-full">
                <Repeat size={10} /> Daily
              </span>
            )}
            {task.type === 'weekly' && (
              <span className="flex items-center gap-0.5 text-xs text-purple-400 bg-purple-500/10 px-1.5 py-0.5 rounded-full">
                Weekly Target
              </span>
            )}
            {task.type === 'monthly' && (
              <span className="flex items-center gap-0.5 text-xs text-fuchsia-400 bg-fuchsia-500/10 px-1.5 py-0.5 rounded-full">
                Monthly Target
              </span>
            )}
            {task.type === 'yearly' && (
              <span className="flex items-center gap-0.5 text-xs text-rose-400 bg-rose-500/10 px-1.5 py-0.5 rounded-full">
                Yearly Target
              </span>
            )}
          </div>
          {task.recoveredFrom && (
            <span className="flex items-center gap-1 text-xs text-amber-400 mt-0.5">
              <RotateCcw size={10} />
              Recovered from {format(parseISO(task.recoveredFrom), 'MMM d')}
            </span>
          )}
          {task.subTasks.length > 0 && (
            <div className="mt-1">
              <div className="w-full bg-gray-700 rounded-full h-1">
                <div
                  className="h-1 rounded-full bg-gold-400 transition-all"
                  style={{ width: `${(completedSubs / task.subTasks.length) * 100}%` }}
                />
              </div>
              <p className="text-xs text-gray-400 mt-0.5">{completedSubs}/{task.subTasks.length} subtasks</p>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1 shrink-0">
          <button onClick={() => toggleStar(task.id)} className="p-1">
            <Star size={14} className={task.isStarred ? 'text-gold-400 fill-gold-400' : 'text-gray-600'} />
          </button>
          <button onClick={() => setStatus(task.id, 'skipped')} className="p-1" title="Skip">
            <SkipForward size={14} className="text-gray-600 hover:text-yellow-400" />
          </button>
          <button onClick={() => deleteTask(task.id)} className="p-1">
            <Trash2 size={14} className="text-gray-600 hover:text-red-400" />
          </button>
          {task.subTasks.length > 0 && (
            <button onClick={() => setExpanded(e => !e)} className="p-1">
              {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>
          )}
        </div>
      </div>

      {/* Subtasks */}
      {expanded && task.subTasks.length > 0 && (
        <div className="mt-2 pl-8 flex flex-col gap-1">
          {task.subTasks.map(st => (
            <button
              key={st.id}
              onClick={() => toggleSubTask(task.id, st.id)}
              className="flex items-center gap-2 text-xs text-left"
            >
              {st.completed
                ? <CheckCircle2 size={13} className="text-emerald-400" />
                : <Circle size={13} className="text-gray-500" />}
              <span className={st.completed ? 'line-through text-gray-500' : 'text-gray-300'}>{st.title}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
