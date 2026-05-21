import { useState } from 'react';
import { useSettingsStore } from '../store/settingsStore';
import { useTaskStore } from '../store/taskStore';
import { v4 as uuidv4 } from 'uuid';
import { Category } from '../types';

export default function Settings() {
  const { userName, theme, categories, maxScoreLimit, update } = useSettingsStore();
  const tasks = useTaskStore(s => s.tasks);
  const [name, setName] = useState(userName);
  const [scoreLimit, setScoreLimit] = useState(maxScoreLimit?.toString() || '');
  
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  const exportData = () => {
    const blob = new Blob([JSON.stringify({ tasks }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'daystack-export.json'; a.click();
  };

  const clearData = () => {
    if (confirm('Are you sure? This will delete ALL your data.')) {
      localStorage.clear();
      window.location.reload();
    }
  };

  const saveProfile = () => {
    update({ userName: name, maxScoreLimit: scoreLimit ? parseInt(scoreLimit, 10) : undefined });
  };

  const addCategory = () => {
    setEditingCategory({ id: '', label: '', icon: '🌟', color: 'gray', accent: '#888888' });
  };

  const saveCategory = () => {
    if (!editingCategory) return;
    if (editingCategory.id) {
      update({ categories: categories.map(c => c.id === editingCategory.id ? editingCategory : c) });
    } else {
      update({ categories: [...categories, { ...editingCategory, id: uuidv4() }] });
    }
    setEditingCategory(null);
  };

  const deleteCategory = (id: string) => {
    if (confirm('Delete this category? Tasks in this category will lose their group.')) {
      update({ categories: categories.filter(c => c.id !== id) });
    }
  };

  return (
    <div className="flex flex-col gap-4 pb-24 md:pb-8">
      <h1 className="font-display font-bold text-2xl text-white">⚙️ Settings</h1>

      <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex flex-col gap-4">
        <h3 className="font-semibold text-white">Profile & Goals</h3>
        
        <div className="flex flex-col gap-2">
          <label className="text-xs text-gray-400">Your Name</label>
          <input
            className="bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white text-sm outline-none"
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="Your name"
          />
        </div>
        
        <div className="flex flex-col gap-2">
          <label className="text-xs text-gray-400">Max Score Limit (Leave blank for dynamic max)</label>
          <div className="flex gap-3">
            <input
              type="number"
              className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white text-sm outline-none"
              value={scoreLimit}
              onChange={e => setScoreLimit(e.target.value)}
              placeholder="e.g. 100"
            />
            <button
              onClick={saveProfile}
              className="bg-gold-500 text-black px-4 py-2 rounded-xl text-sm font-semibold"
            >
              Save
            </button>
          </div>
        </div>
      </div>

      <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-white">Categories</h3>
          <button onClick={addCategory} className="text-xs bg-gold-500/20 text-gold-400 px-3 py-1 rounded-lg font-medium">+ Add New</button>
        </div>
        
        {editingCategory && (
          <div className="bg-white/10 p-3 rounded-xl border border-white/20 flex flex-col gap-3">
            <h4 className="text-sm font-semibold text-white">{editingCategory.id ? 'Edit Category' : 'New Category'}</h4>
            <div className="flex gap-2">
              <input 
                className="w-12 bg-black/30 border border-white/10 rounded-lg px-2 text-center text-lg outline-none" 
                value={editingCategory.icon} 
                onChange={e => setEditingCategory({ ...editingCategory, icon: e.target.value })}
                placeholder="Icon"
              />
              <input 
                className="flex-1 bg-black/30 border border-white/10 rounded-lg px-3 text-sm text-white outline-none" 
                value={editingCategory.label} 
                onChange={e => setEditingCategory({ ...editingCategory, label: e.target.value })}
                placeholder="Category Name"
              />
            </div>
            <div className="flex gap-2">
               <input 
                className="flex-1 bg-black/30 border border-white/10 rounded-lg px-3 text-sm text-white outline-none" 
                value={editingCategory.color} 
                onChange={e => setEditingCategory({ ...editingCategory, color: e.target.value })}
                placeholder="Color (e.g. emerald)"
              />
              <input 
                type="color"
                className="w-10 h-10 rounded-lg border-0 bg-transparent p-0 cursor-pointer" 
                value={editingCategory.accent} 
                onChange={e => setEditingCategory({ ...editingCategory, accent: e.target.value })}
              />
            </div>
            <div className="flex gap-2 justify-end mt-2">
              <button onClick={() => setEditingCategory(null)} className="text-xs text-gray-400 px-3 py-1.5 hover:text-white">Cancel</button>
              <button onClick={saveCategory} className="text-xs bg-gold-500 text-black px-4 py-1.5 rounded-lg font-semibold">Save Category</button>
            </div>
          </div>
        )}

        <div className="flex flex-col gap-2 mt-2">
          {categories.map(c => (
            <div key={c.id} className="flex items-center justify-between bg-black/20 p-2.5 rounded-xl border border-white/5">
              <div className="flex items-center gap-3">
                <span className="text-lg">{c.icon}</span>
                <span className="text-sm font-medium text-gray-200">{c.label}</span>
              </div>
              <div className="flex gap-2">
                <button onClick={() => setEditingCategory(c)} className="text-xs text-blue-400 hover:text-blue-300 px-2 py-1 bg-blue-500/10 rounded-lg">Edit</button>
                <button onClick={() => deleteCategory(c.id)} className="text-xs text-red-400 hover:text-red-300 px-2 py-1 bg-red-500/10 rounded-lg">Delete</button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex flex-col gap-4">
        <h3 className="font-semibold text-white">Appearance</h3>
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-300">Theme</span>
          <div className="flex gap-2">
            {(['dark', 'light'] as const).map(t => (
              <button
                key={t}
                onClick={() => update({ theme: t })}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium capitalize transition-all ${
                  theme === t ? 'bg-gold-500 text-black' : 'bg-white/5 text-gray-400'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex flex-col gap-3">
        <h3 className="font-semibold text-white">Data</h3>
        <button
          onClick={exportData}
          className="w-full py-2 rounded-xl border border-white/10 text-gray-300 text-sm hover:bg-white/5"
        >
          📥 Export Data as JSON
        </button>
        <button
          onClick={clearData}
          className="w-full py-2 rounded-xl border border-red-500/30 text-red-400 text-sm hover:bg-red-500/10"
        >
          🗑️ Clear All Data
        </button>
      </div>

      <p className="text-center text-xs text-gray-600 mt-4">DayStack v0.1 — Your Personal Life OS</p>
    </div>
  );
}
