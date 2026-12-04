import React, { useState } from 'react';
import type { Task } from '../../types';
import { useTaskStore } from '../../store/taskStore';
import { PRIORITY_COLORS } from '../../utils/constants';
import { CheckCircle2, SkipForward, Circle, Star, ChevronDown, ChevronUp, Trash2, Repeat, Pencil, Lightbulb, Plus, X } from 'lucide-react';
import { todayStr } from '../../utils/dateUtils';
import { TaskModal } from './TaskModal';

interface Props { task: Task; }

export const TaskCard: React.FC<Props> = ({ task }) => {
  const setStatus = useTaskStore(s => s.setStatus);
  const toggleStar = useTaskStore(s => s.toggleStar);
  const deleteTask = useTaskStore(s => s.deleteTask);
  const toggleSubTask = useTaskStore(s => s.toggleSubTask);
  const toggleTaskDate = useTaskStore(s => s.toggleTaskDate);
  const addTopic = useTaskStore(s => s.addTopic);
  const deleteTopic = useTaskStore(s => s.deleteTopic);

  const [expanded, setExpanded] = useState(false);
  const [showTopics, setShowTopics] = useState(false);
  const [topicText, setTopicText] = useState('');
  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const completedSubs = task.subTasks.filter(s => s.completed).length;
  const topics = task.topics ?? [];

  const today = todayStr();
  const isCompleted = task.type === 'daily' ? task.completedDates?.includes(today) : task.status === 'completed';
  const isSkipped = task.status === 'skipped';

  const handleToggle = () => {
    if (task.type === 'daily') {
      toggleTaskDate(task.id, today);
    } else {
      setStatus(task.id, isCompleted ? 'pending' : 'completed');
    }
  };

  const handleAddTopic = () => {
    if (!topicText.trim()) return;
    addTopic(task.id, topicText);
    setTopicText('');
  };

  const canHaveTopics = task.type === 'daily' || topics.length > 0;

  return (
    <>
      <div className={`bg-white/5 border rounded-xl p-3 transition-all ${
        isCompleted ? 'border-emerald-500/30 opacity-75' :
        isSkipped   ? 'border-gray-600/30 opacity-50' :
        'border-white/10 hover:border-white/20'
      }`}>
        <div className="flex items-start gap-3">
          {/* Status toggle */}
          <button
            onClick={handleToggle}
            className="mt-0.5 shrink-0"
            title={isCompleted ? 'Mark as pending' : 'Mark as completed'}
          >
            {isCompleted
              ? <CheckCircle2 className="text-emerald-400" size={20} />
              : <Circle className="text-gray-500 hover:text-emerald-400 transition-colors" size={20} />}
          </button>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className={`text-sm font-medium ${isCompleted ? 'line-through text-gray-500' : 'text-white'}`}>
                {task.title}
              </span>
              <span className={`text-xs px-1.5 py-0.5 rounded-full ${PRIORITY_COLORS[task.priority]} text-white`}>
                {task.priority}
              </span>
              {task.type === 'daily' && (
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
              {canHaveTopics && (
                <button
                  onClick={() => setShowTopics(s => !s)}
                  className={`flex items-center gap-1 text-xs px-2 py-0.5 rounded-full transition-colors ${
                    showTopics || topics.length > 0
                      ? 'bg-amber-500/15 text-amber-300 hover:bg-amber-500/25'
                      : 'bg-white/5 text-gray-400 hover:text-amber-300 hover:bg-white/10'
                  }`}
                  title="Interesting topics list"
                >
                  <Lightbulb size={11} />
                  <span>{topics.length > 0 ? `Topics (${topics.length})` : '+ Topic'}</span>
                </button>
              )}
            </div>

            {task.description && (
              <p className="text-xs text-gray-400 mt-1 line-clamp-2">{task.description}</p>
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
            <button onClick={() => toggleStar(task.id)} className="p-1" title="Star">
              <Star size={14} className={task.isStarred ? 'text-gold-400 fill-gold-400' : 'text-gray-600'} />
            </button>
            <button onClick={() => setEditing(true)} className="p-1" title="Edit">
              <Pencil size={14} className="text-gray-500 hover:text-blue-400 transition-colors" />
            </button>
            <button onClick={() => setStatus(task.id, 'skipped')} className="p-1" title="Skip">
              <SkipForward size={14} className="text-gray-600 hover:text-yellow-400" />
            </button>
            <button onClick={() => setConfirmDelete(true)} className="p-1" title="Delete">
              <Trash2 size={14} className="text-gray-600 hover:text-red-400" />
            </button>
            {task.subTasks.length > 0 && (
              <button onClick={() => setExpanded(e => !e)} className="p-1" title="Subtasks">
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

        {/* Interesting Topics List (thinking / watching notes) */}
        {showTopics && (
          <div className="mt-3 pl-8 pt-2.5 border-t border-white/10 flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-amber-300 flex items-center gap-1">
                <Lightbulb size={12} /> Interesting Topics ({topics.length})
              </span>
            </div>

            {topics.length > 0 ? (
              <ol className="flex flex-col gap-1.5">
                {topics.map((tp, idx) => (
                  <li
                    key={tp.id}
                    className="flex items-start justify-between gap-2 bg-black/25 border border-white/5 rounded-lg px-2.5 py-1.5 text-xs text-gray-200"
                  >
                    <span className="leading-relaxed">
                      <span className="text-amber-400/80 font-semibold mr-1.5">{idx + 1}.</span>
                      {tp.text}
                    </span>
                    <button
                      onClick={() => deleteTopic(task.id, tp.id)}
                      className="text-gray-500 hover:text-red-400 shrink-0 mt-0.5"
                      title="Remove topic"
                    >
                      <X size={12} />
                    </button>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-xs text-gray-500 italic">No topics yet. Jot down interesting ideas while watching or thinking.</p>
            )}

            <div className="flex gap-2 mt-0.5">
              <input
                className="flex-1 bg-black/30 border border-white/10 rounded-lg px-2.5 py-1.5 text-white placeholder:text-gray-500 text-xs outline-none focus:border-amber-400/50"
                placeholder="Write an interesting topic..."
                value={topicText}
                onChange={e => setTopicText(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleAddTopic()}
              />
              <button
                onClick={handleAddTopic}
                className="bg-amber-500 text-black rounded-lg px-2.5 py-1.5 text-xs font-semibold flex items-center gap-1 hover:bg-amber-400 transition-colors"
              >
                <Plus size={13} /> Add
              </button>
            </div>
          </div>
        )}
      </div>

      {editing && <TaskModal existing={task} onClose={() => setEditing(false)} />}

      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-[#0f172a] border border-white/15 rounded-2xl w-full max-w-sm p-5 flex flex-col gap-4">
            <div>
              <h3 className="font-display font-bold text-base text-white">Delete Task?</h3>
              <p className="text-xs text-gray-400 mt-1">
                Are you sure you want to delete <span className="text-gray-200 font-medium">"{task.title}"</span>? This action cannot be undone.
              </p>
            </div>
            <div className="flex gap-2.5">
              <button
                onClick={() => setConfirmDelete(false)}
                className="flex-1 py-2 rounded-xl border border-white/10 text-gray-300 text-xs font-medium hover:bg-white/5 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  setConfirmDelete(false);
                  deleteTask(task.id);
                }}
                className="flex-1 py-2 rounded-xl bg-red-500 text-white text-xs font-semibold hover:bg-red-400 transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
