import React, { useState } from 'react';
import { useTaskStore } from '../../store/taskStore';
import { useSettingsStore } from '../../store/settingsStore';
import type { Task, CategoryId, Priority, TaskType } from '../../types';
import { PRIORITY_SCORES } from '../../utils/constants';
import { v4 as uuidv4 } from 'uuid';
import { X, Plus } from 'lucide-react';

interface Props {
  onClose: () => void;
  existing?: Task;
  defaultType?: TaskType;
}

const empty = (defaultCategory: string, defaultType: TaskType = 'daily'): Omit<Task, 'id' | 'createdAt'> => ({
  title: '',
  category: defaultCategory,
  type: defaultType,
  priority: 'medium',
  status: 'pending',
  score: 10,
  recurrence: 'daily',
  tags: [],
  isStarred: false,
  subTasks: [],
});

export const TaskModal: React.FC<Props> = ({ onClose, existing, defaultType }) => {
  const addTask = useTaskStore(s => s.addTask);
  const updateTask = useTaskStore(s => s.updateTask);
  const categories = useSettingsStore(s => s.categories);
  const [form, setForm] = useState<Omit<Task, 'id' | 'createdAt'>>(
    existing ? { ...existing } : empty(categories[0]?.id || 'religious', defaultType)
  );
  const [subTitle, setSubTitle] = useState('');

  const set = (k: string, v: unknown) => setForm(f => ({ ...f, [k]: v }));

  const save = () => {
    if (!form.title.trim()) return;
    if (existing) {
      updateTask(existing.id, form);
    } else {
      addTask({ ...form, score: form.score || PRIORITY_SCORES[form.priority] });
    }
    onClose();
  };

  const addSub = () => {
    if (!subTitle.trim()) return;
    set('subTasks', [...form.subTasks, { id: uuidv4(), title: subTitle, completed: false }]);
    setSubTitle('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-[#0f172a] border border-white/15 rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-5 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display font-bold text-lg text-white">{existing ? 'Edit Task' : 'New Task'}</h2>
          <button onClick={onClose}><X size={20} className="text-gray-400" /></button>
        </div>

        <input
          className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white placeholder:text-gray-500 text-sm outline-none focus:border-gold-400/50"
          placeholder="Task title..."
          value={form.title}
          onChange={e => set('title', e.target.value)}
        />

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-gray-400 mb-1 block">Category</label>
            <select
              className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white text-sm outline-none"
              value={form.category}
              onChange={e => set('category', e.target.value as CategoryId)}
            >
              {categories.map(c => <option key={c.id} value={c.id}>{c.icon} {c.label}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs text-gray-400 mb-1 block">Type</label>
            <select
              className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white text-sm outline-none"
              value={form.type}
              onChange={e => set('type', e.target.value as TaskType)}
            >
              <option value="daily">Daily</option>
              <option value="long-term">Long-Term</option>
            </select>
          </div>
          <div>
            <label className="text-xs text-gray-400 mb-1 block">Priority</label>
            <select
              className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white text-sm outline-none"
              value={form.priority}
              onChange={e => {
                const p = e.target.value as Priority;
                set('priority', p);
                set('score', PRIORITY_SCORES[p]);
              }}
            >
              <option value="low">Low (5pt)</option>
              <option value="medium">Medium (10pt)</option>
              <option value="high">High (20pt)</option>
              <option value="critical">Critical (30pt)</option>
            </select>
          </div>
          <div>
            <label className="text-xs text-gray-400 mb-1 block">Score</label>
            <input
              type="number"
              className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white text-sm outline-none"
              value={form.score}
              onChange={e => set('score', Number(e.target.value))}
            />
          </div>
        </div>

        {form.type === 'long-term' && (
          <input
            type="date"
            className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white text-sm outline-none"
            value={form.dueDate ?? ''}
            onChange={e => set('dueDate', e.target.value)}
          />
        )}

        <textarea
          className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white placeholder:text-gray-500 text-sm outline-none resize-none"
          placeholder="Description (optional)..."
          rows={2}
          value={form.description ?? ''}
          onChange={e => set('description', e.target.value)}
        />

        {/* Subtasks */}
        <div>
          <label className="text-xs text-gray-400 mb-2 block">Subtasks</label>
          <div className="flex gap-2">
            <input
              className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-1.5 text-white placeholder:text-gray-500 text-sm outline-none"
              placeholder="Add subtask..."
              value={subTitle}
              onChange={e => setSubTitle(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && addSub()}
            />
            <button onClick={addSub} className="bg-gold-500 text-black rounded-xl px-3 py-1.5 text-sm font-semibold">
              <Plus size={16} />
            </button>
          </div>
          {form.subTasks.map(st => (
            <div key={st.id} className="flex items-center justify-between mt-1 text-sm text-gray-300">
              <span>• {st.title}</span>
              <button onClick={() => set('subTasks', form.subTasks.filter(s => s.id !== st.id))}>
                <X size={12} className="text-gray-500" />
              </button>
            </div>
          ))}
        </div>

        <div className="flex gap-3 mt-2">
          <button onClick={onClose} className="flex-1 py-2 rounded-xl border border-white/10 text-gray-300 text-sm">Cancel</button>
          <button onClick={save} className="flex-1 py-2 rounded-xl bg-gold-500 text-black font-semibold text-sm">Save Task</button>
        </div>
      </div>
    </div>
  );
};
