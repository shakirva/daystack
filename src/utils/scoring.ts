import type { Task } from '../types';
import { todayStr } from './dateUtils';

export const APP_START_DATE = new Date('2026-05-23T00:00:00');

/** Calculate completion stats for a specific day's habits */
export const calcDayCompletion = (tasks: Task[], date: string = todayStr()) => {
  const recurring = tasks.filter(t => t.type === 'daily');
  const total = recurring.length;
  const completed = recurring.filter(t => t.completedDates?.includes(date)).length;
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
  return { completed, total, pct };
};
