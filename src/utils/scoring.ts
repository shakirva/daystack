import type { Task, TaskType, DayRecord } from '../types';
import { PERFORMANCE_LABELS } from './constants';

export const calcDayScore = (tasks: Task[], maxScoreLimit?: number) => {
  const daily = tasks.filter(t => t.type === 'daily');
  let max = daily.reduce((s, t) => s + t.score, 0);
  if (maxScoreLimit && maxScoreLimit > 0) {
    max = maxScoreLimit;
  }
  const earned = daily
    .filter(t => t.status === 'completed')
    .reduce((s, t) => s + t.score, 0);
  return { earned, max, pct: max > 0 ? Math.round((earned / max) * 100) : 0 };
};

export const performanceLabel = (pct: number) =>
  PERFORMANCE_LABELS.find(l => pct >= l.min) ?? PERFORMANCE_LABELS[PERFORMANCE_LABELS.length - 1];

export const typeScore = (tasks: Task[], type: TaskType) => {
  const typed = tasks.filter(t => t.type === type);
  const max = typed.reduce((s, t) => s + t.score, 0);
  const earned = typed.filter(t => t.status === 'completed').reduce((s, t) => s + t.score, 0);
  return { earned, max, pct: max > 0 ? Math.round((earned / max) * 100) : 0 };
};

export const weeklyAvg = (records: DayRecord[]) => {
  if (!records.length) return 0;
  const total = records.reduce((s, r) => s + (r.max > 0 ? (r.earned / r.max) * 100 : 0), 0);
  return Math.round(total / records.length);
};
