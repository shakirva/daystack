import type { Task } from '../types';
import { todayStr } from './dateUtils';
import { format } from 'date-fns';

export const APP_START_DATE = new Date('2026-05-23T00:00:00');

/** Calculate completion stats for a specific day's habits */
export const calcDayCompletion = (tasks: Task[], date: string = todayStr()) => {
  const recurring = tasks.filter(t => t.type === 'daily');
  const total = recurring.length;
  const completed = recurring.filter(t => t.completedDates?.includes(date)).length;
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
  return { completed, total, pct };
};

/** Get days with missing habits starting from May 23 */
export const getMissedTasks = (
  tasks: Task[],
  daysBack: number = 3
): { date: string; tasks: Task[] }[] => {
  const today = new Date();
  const missed: { date: string; tasks: Task[] }[] = [];

  for (let i = 1; i <= daysBack; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    
    if (d < APP_START_DATE) break; // Don't check before start date

    const dateStr = format(d, 'yyyy-MM-dd');
    const recurring = tasks.filter(t => t.type === 'daily');
    const incomplete = recurring.filter(t => !t.completedDates?.includes(dateStr));
    
    if (incomplete.length > 0) {
      missed.push({ date: dateStr, tasks: incomplete });
    }
  }

  return missed;
};
