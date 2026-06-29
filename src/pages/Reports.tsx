import { useState } from 'react';
import { useTaskStore } from '../store/taskStore';
import { useHistoryStore } from '../store/historyStore';
import { calcDayScore, typeScore, weeklyAvg, performanceLabel } from '../utils/scoring';
import { useSettingsStore } from '../store/settingsStore';
import { TASK_TYPES, TASK_TYPE_CONFIG } from '../utils/constants';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts';

export default function Reports() {
  const tasks = useTaskStore(s => s.tasks);
  const records = useHistoryStore(s => s.records);
  const { maxScoreLimit } = useSettingsStore();
  const [view, setView] = useState<'daily' | 'weekly' | 'monthly'>('daily');

  const { pct } = calcDayScore(tasks, maxScoreLimit);
  const { label, color } = performanceLabel(pct);
  const avgScore = weeklyAvg(records.slice(-7));

  // Type breakdown for pie chart
  const typeData = TASK_TYPES.map(type => {
    const config = TASK_TYPE_CONFIG[type];
    const { earned, max } = typeScore(tasks, type);
    return { name: config.label, score: earned, max, pct: max > 0 ? Math.round((earned / max) * 100) : 0, fill: config.accent };
  }).filter(d => d.max > 0);

  // Daily Chart (Last 7 Days)
  const last7 = records.slice(-7).map(r => ({
    date: r.date.slice(5),
    pct: r.max > 0 ? Math.round((r.earned / r.max) * 100) : 0,
  }));

  // Weekly Chart (Last 4 Weeks approx)
  const weeklyData = [];
  for (let i = 0; i < 4; i++) {
    const weekRecords = records.slice(-(i + 1) * 7, records.length - i * 7);
    const avg = weeklyAvg(weekRecords);
    if (weekRecords.length > 0) {
      weeklyData.unshift({ name: `Week -${i}`, pct: avg });
    }
  }

  // Monthly Chart (Last 6 Months approx)
  const monthlyData = [];
  for (let i = 0; i < 6; i++) {
    const monthRecords = records.slice(-(i + 1) * 30, records.length - i * 30);
    const avg = weeklyAvg(monthRecords);
    if (monthRecords.length > 0) {
      monthlyData.unshift({ name: `Month -${i}`, pct: avg });
    }
  }

  const chartData = view === 'daily' ? last7 : view === 'weekly' ? weeklyData : monthlyData;
  const xAxisKey = view === 'daily' ? 'date' : 'name';

  // Task completion stats by type
  const typeStats = TASK_TYPES.map(type => {
    const config = TASK_TYPE_CONFIG[type];
    const typeTasks = tasks.filter(t => t.type === type);
    const completed = typeTasks.filter(t => t.status === 'completed').length;
    return { type, ...config, total: typeTasks.length, completed };
  }).filter(s => s.total > 0);

  return (
    <div className="flex flex-col gap-6 pb-24 md:pb-8">
      <div className="flex items-center justify-between">
        <h1 className="font-display font-bold text-2xl text-white">📊 Reports</h1>
        <div className="flex bg-white/5 p-1 rounded-xl">
          {(['daily', 'weekly', 'monthly'] as const).map(v => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={`px-3 py-1 text-xs font-medium capitalize rounded-lg transition-all ${
                view === v ? 'bg-gold-500 text-black' : 'text-gray-400 hover:text-white'
              }`}
            >
              {v}
            </button>
          ))}
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white/5 border border-white/10 rounded-xl p-4">
          <p className="text-xs text-gray-400">Today</p>
          <p className={`font-display font-bold text-2xl ${color}`}>{pct}%</p>
          <p className="text-xs text-gray-500 mt-0.5">{label}</p>
        </div>
        <div className="bg-white/5 border border-white/10 rounded-xl p-4">
          <p className="text-xs text-gray-400">7-Day Avg</p>
          <p className="font-display font-bold text-2xl text-gold-400">{avgScore}%</p>
          <p className="text-xs text-gray-500 mt-0.5">Weekly average</p>
        </div>
      </div>

      {/* Type completion stats */}
      {typeStats.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {typeStats.map(s => (
            <div key={s.type} className="bg-white/5 border border-white/10 rounded-xl p-3 text-center">
              <p className="text-lg">{s.icon}</p>
              <p className="text-xs text-gray-400 mt-1">{s.label}</p>
              <p className="font-display font-bold text-white text-lg mt-0.5">
                {s.completed}<span className="text-gray-500 text-sm">/{s.total}</span>
              </p>
              <div className="w-full bg-gray-700 rounded-full h-1 mt-2">
                <div
                  className="h-1 rounded-full transition-all"
                  style={{ width: `${s.total > 0 ? (s.completed / s.total) * 100 : 0}%`, backgroundColor: s.accent }}
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Dynamic Bar Chart */}
      {chartData.length > 0 && (
        <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
          <h3 className="font-semibold text-sm text-gray-300 mb-3 capitalize">{view} Performance</h3>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={chartData}>
              <XAxis dataKey={xAxisKey} tick={{ fontSize: 11, fill: '#6b7280' }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#6b7280' }} />
              <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8 }} />
              <Bar dataKey="pct" fill="#f59e0b" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Type breakdown pie chart */}
      {typeData.length > 0 && (
        <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
          <h3 className="font-semibold text-sm text-gray-300 mb-3">Task Type Breakdown</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={typeData} dataKey="score" nameKey="name" cx="50%" cy="50%" outerRadius={70}>
                {typeData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
              </Pie>
              <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8 }} />
              <Legend iconType="circle" wrapperStyle={{ fontSize: 11 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}

      {typeData.length === 0 && chartData.length === 0 && (
        <div className="text-center py-16 text-gray-500">
          <p className="text-5xl mb-3">📊</p>
          <p>Complete some tasks to see reports!</p>
        </div>
      )}
    </div>
  );
}
