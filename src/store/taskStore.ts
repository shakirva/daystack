import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';
import type { Task, TaskStatus } from '../types';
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
  recoverTask: (taskId: string, fromDate: string) => Promise<void>;
}

const DEFAULT_TASKS: Omit<Task, 'id' | 'createdAt'>[] = [
  { title: 'Quran Reading (1 page)', isRecurring: true, priority: 'high', status: 'pending', tags: ['quran'], isStarred: false, subTasks: [] },
  { title: 'Morning Azkar', isRecurring: true, priority: 'medium', status: 'pending', tags: ['azkar'], isStarred: false, subTasks: [] },
  { title: 'Evening Azkar', isRecurring: true, priority: 'medium', status: 'pending', tags: ['azkar'], isStarred: false, subTasks: [] },
  { title: '30-min Workout', isRecurring: true, priority: 'high', status: 'pending', tags: ['workout'], isStarred: false, subTasks: [] },
  { title: 'Drink 8 Glasses of Water', isRecurring: true, priority: 'medium', status: 'pending', tags: ['hydration'], isStarred: false, subTasks: [] },
  { title: '1-Hour Study (Software Engineering)', isRecurring: true, priority: 'high', status: 'pending', tags: ['learning'], isStarred: true, subTasks: [] },
  { title: 'Check & Action Client Tasks', isRecurring: true, priority: 'critical', status: 'pending', tags: ['client'], isStarred: true, subTasks: [] },
  { title: 'Check Business Tasks', isRecurring: true, priority: 'critical', status: 'pending', tags: ['business'], isStarred: false, subTasks: [] },
  { title: 'Sleep 7+ Hours', isRecurring: true, priority: 'high', status: 'pending', tags: ['sleep'], isStarred: false, subTasks: [] },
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
            tasks: s.tasks
              // Reset recurring tasks for new day
              .map(t => t.isRecurring && !t.recoveredFrom
                ? { ...t, status: 'pending' as const, completedAt: undefined }
                : t
              )
              // Remove completed recovered tasks (they were one-offs)
              .filter(t => !(t.recoveredFrom && t.status === 'completed'))
          }));
          try { await tasksApi.resetDaily(); } catch { /* keep local */ }
        }
      },

      recoverTask: async (taskId, fromDate) => {
        const original = get().tasks.find(t => t.id === taskId);
        if (!original) return;

        const recoveredTask: Task = {
          ...original,
          id: uuidv4(),
          status: 'pending',
          completedAt: undefined,
          recoveredFrom: fromDate,
          createdAt: new Date().toISOString(),
        };
        set(s => ({ tasks: [...s.tasks, recoveredTask] }));
        try {
          await tasksApi.create(recoveredTask);
        } catch { /* keep local */ }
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
