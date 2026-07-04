import type { Task, DayRecord } from '../types';

/** Calculate completion stats for today's recurring tasks */
export const calcDayCompletion = (tasks: Task[]) => {
  const recurring = tasks.filter(t => t.type === 'daily' && !t.recoveredFrom);
  const total = recurring.length;
  const completed = recurring.filter(t => t.status === 'completed').length;
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
  return { completed, total, pct };
};

/** Calculate monthly completion average from records */
export const monthlyAvg = (records: DayRecord[]) => {
  if (!records.length) return 0;
  const total = records.reduce((s, r) => s + (r.totalCount > 0 ? (r.completedCount / r.totalCount) * 100 : 0), 0);
  return Math.round(total / records.length);
};

/** Get missed recurring tasks from history for recovery */
export const getMissedTasks = (
  records: DayRecord[],
  currentTasks: Task[],
  daysBack: number = 3
): { date: string; tasks: { id: string; title: string }[] }[] => {
  const today = new Date();
  const missed: { date: string; tasks: { id: string; title: string }[] }[] = [];

  for (let i = 1; i <= daysBack; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().slice(0, 10);
    const record = records.find(r => r.date === dateStr);

    if (record) {
      const incomplete = record.tasks
        .filter(t => t.status !== 'completed' && !t.recovered)
        .filter(t => {
          // Only show tasks that still exist as daily
          const exists = currentTasks.find(ct => ct.id === t.id && ct.type === 'daily');
          return !!exists;
        });

      if (incomplete.length > 0) {
        missed.push({ date: dateStr, tasks: incomplete });
      }
    }
  }

  return missed;
};
