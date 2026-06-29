import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';
import type { Task, TaskStatus } from '../types';
import { PRIORITY_SCORES } from '../utils/constants';
import { todayStr } from '../utils/dateUtils';
import { tasksApi, checkServerHealth } from '../services/api';

interface TaskState {
  tasks: Task[];
  lastResetDate: string;
  isOnline: boolean;
  addTask: (task: Omit<Task, 'id' | 'createdAt'>) => Promise<void>;
  updateTask: (id: string, patch: Partial<Task>) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  setStatus: (id: string, status: TaskStatus, notes?: string) => Promise<void>;
  toggleStar: (id: string) => Promise<void>;
  toggleSubTask: (taskId: string, subId: string) => Promise<void>;
  checkAndResetDaily: () => Promise<void>;
  seedDefaultTasks: () => Promise<void>;
  syncFromServer: () => Promise<void>;
  setOnline: (online: boolean) => void;
}

const DEFAULT_TASKS: Omit<Task, 'id' | 'createdAt'>[] = [
  { title: 'Quran Reading (1 page)', type: 'daily', priority: 'high', status: 'pending', score: 15, recurrence: 'daily', tags: ['quran'], isStarred: false, subTasks: [] },
  { title: 'Morning Azkar', type: 'daily', priority: 'medium', status: 'pending', score: 10, recurrence: 'daily', tags: ['azkar'], isStarred: false, subTasks: [] },
  { title: 'Evening Azkar', type: 'daily', priority: 'medium', status: 'pending', score: 10, recurrence: 'daily', tags: ['azkar'], isStarred: false, subTasks: [] },
  { title: '30-min Workout', type: 'daily', priority: 'high', status: 'pending', score: 15, recurrence: 'daily', tags: ['workout'], isStarred: false, subTasks: [] },
  { title: 'Drink 8 Glasses of Water', type: 'daily', priority: 'medium', status: 'pending', score: 10, recurrence: 'daily', tags: ['hydration'], isStarred: false, subTasks: [] },
  { title: '30-min Learning / Course', type: 'daily', priority: 'medium', status: 'pending', score: 15, recurrence: 'daily', tags: ['learning'], isStarred: false, subTasks: [] },
  { title: 'Check & Action Client Tasks', type: 'daily', priority: 'critical', status: 'pending', score: 20, recurrence: 'daily', tags: ['client'], isStarred: true, subTasks: [] },
  { title: 'Check Business Tasks', type: 'daily', priority: 'critical', status: 'pending', score: 20, recurrence: 'daily', tags: ['business'], isStarred: false, subTasks: [] },
  { title: 'Sleep 7+ Hours', type: 'daily', priority: 'high', status: 'pending', score: 10, recurrence: 'daily', tags: ['sleep'], isStarred: false, subTasks: [] },
  { title: 'Weekly Review & Planning', type: 'weekly', priority: 'high', status: 'pending', score: 25, tags: ['planning'], isStarred: false, subTasks: [] },
  { title: 'Grocery Shopping', type: 'weekly', priority: 'medium', status: 'pending', score: 10, tags: ['household'], isStarred: false, subTasks: [] },
  { title: 'Monthly Budget Review', type: 'monthly', priority: 'high', status: 'pending', score: 30, tags: ['finance'], isStarred: false, subTasks: [] },
  { title: 'Monthly Health Checkup', type: 'monthly', priority: 'medium', status: 'pending', score: 15, tags: ['health'], isStarred: false, subTasks: [] },
];

export const useTaskStore = create<TaskState>()(
  persist(
    (set, get) => ({
      tasks: [],
      lastResetDate: '',
      isOnline: false,

      setOnline: (online) => set({ isOnline: online }),

      syncFromServer: async () => {
        try {
          const data = await tasksApi.getAll() as Task[];
          set({ tasks: data });
        } catch { /* keep localStorage */ }
      },

      addTask: async (task) => {
        const newTask: Task = {
          ...task,
          id: uuidv4(),
          createdAt: new Date().toISOString(),
          score: task.score ?? PRIORITY_SCORES[task.priority],
        };
        set(s => ({ tasks: [...s.tasks, newTask] }));
        try {
          const saved = await tasksApi.create(newTask) as Task;
          set(s => ({ tasks: s.tasks.map(t => t.id === newTask.id ? saved : t) }));
        } catch { /* keep local */ }
      },

      updateTask: async (id, patch) => {
        set(s => ({ tasks: s.tasks.map(t => t.id === id ? { ...t, ...patch } : t) }));
        try { await tasksApi.update(id, patch); } catch { /* keep local */ }
      },

      deleteTask: async (id) => {
        set(s => ({ tasks: s.tasks.filter(t => t.id !== id) }));
        try { await tasksApi.delete(id); } catch { /* keep local */ }
      },

      setStatus: async (id, status, notes) => {
        set(s => ({
          tasks: s.tasks.map(t =>
            t.id === id ? {
              ...t, status,
              notes: notes ?? t.notes,
              completedAt: status === 'completed' ? new Date().toISOString() : undefined,
            } : t
          ),
        }));
        try { await tasksApi.setStatus(id, status, notes); } catch { /* keep local */ }
      },

      toggleStar: async (id) => {
        set(s => ({ tasks: s.tasks.map(t => t.id === id ? { ...t, isStarred: !t.isStarred } : t) }));
        try { await tasksApi.toggleStar(id); } catch { /* keep local */ }
      },

      toggleSubTask: async (taskId, subId) => {
        set(s => ({
          tasks: s.tasks.map(t =>
            t.id === taskId
              ? { ...t, subTasks: t.subTasks.map(st => st.id === subId ? { ...st, completed: !st.completed } : st) }
              : t
          ),
        }));
        try { await tasksApi.toggleSub(taskId, subId); } catch { /* keep local */ }
      },

      checkAndResetDaily: async () => {
        const today = todayStr();
        if (get().lastResetDate !== today) {
          set(s => ({
            lastResetDate: today,
            tasks: s.tasks.map(t =>
              t.type === 'daily' ? { ...t, status: 'pending', completedAt: undefined } : t
            ),
          }));
          try { await tasksApi.resetDaily(); } catch { /* keep local */ }
        }
      },

      seedDefaultTasks: async () => {
        const online = await checkServerHealth();
        set({ isOnline: online });

        if (online) {
          try {
            const serverTasks = await tasksApi.getAll() as Task[];
            if (serverTasks.length > 0) {
              set({ tasks: serverTasks, lastResetDate: todayStr() });
              return;
            }
            const seeded = DEFAULT_TASKS.map(t => ({ ...t, id: uuidv4(), createdAt: new Date().toISOString() }));
            await tasksApi.bulk(seeded);
            set({ tasks: seeded, lastResetDate: todayStr() });
            return;
          } catch { /* fall through */ }
        }

        if (get().tasks.length === 0) {
          const seeded = DEFAULT_TASKS.map(t => ({ ...t, id: uuidv4(), createdAt: new Date().toISOString() }));
          set({ tasks: seeded, lastResetDate: todayStr() });
        }
      },
    }),
    { name: 'daystack-tasks' }
  )
);
