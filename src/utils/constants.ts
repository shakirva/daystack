import type { Priority, TaskType } from '../types';

export const TASK_TYPE_CONFIG: Record<TaskType, { label: string; icon: string; color: string; accent: string }> = {
  daily:   { label: 'Daily',   icon: '☀️', color: 'emerald', accent: '#10b981' },
  weekly:  { label: 'Weekly',  icon: '📅', color: 'blue',    accent: '#3b82f6' },
  monthly: { label: 'Monthly', icon: '📆', color: 'violet',  accent: '#8b5cf6' },
  yearly:  { label: 'Yearly',  icon: '🎯', color: 'amber',   accent: '#f59e0b' },
};

export const TASK_TYPES: TaskType[] = ['daily', 'weekly', 'monthly', 'yearly'];

export const PRIORITY_SCORES: Record<Priority, number> = {
  low: 5,
  medium: 10,
  high: 20,
  critical: 30,
};

export const PRIORITY_COLORS: Record<Priority, string> = {
  low: 'bg-gray-500',
  medium: 'bg-blue-500',
  high: 'bg-amber-500',
  critical: 'bg-red-500',
};

export const PRAYERS = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];

export const PERFORMANCE_LABELS = [
  { min: 90, label: '🌟 Excellent Day', color: 'text-emerald-400' },
  { min: 75, label: '✅ Good Day',      color: 'text-green-400'   },
  { min: 50, label: '😐 Average Day',  color: 'text-yellow-400'  },
  { min: 25, label: '⚠️ Below Average', color: 'text-orange-400' },
  { min: 0,  label: '❌ Poor Day',      color: 'text-red-400'    },
];
