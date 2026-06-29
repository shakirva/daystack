import { useState } from 'react';
import { useSettingsStore } from '../store/settingsStore';
import { useTaskStore } from '../store/taskStore';

export default function Settings() {
  const { userName, theme, maxScoreLimit, update } = useSettingsStore();
  const tasks = useTaskStore(s => s.tasks);
  const [name, setName] = useState(userName);
  const [scoreLimit, setScoreLimit] = useState(maxScoreLimit?.toString() || '');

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
