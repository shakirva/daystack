// ── Task Types ────────────────────────────────────────────────
export type CategoryId =
  | 'religious'
  | 'work'
  | 'business'
  | 'learning'
  | 'fitness'
  | 'wellbeing'
  | 'household';

export type TaskType = 'daily' | 'long-term';
export type Priority = 'low' | 'medium' | 'high' | 'critical';
export type TaskStatus = 'pending' | 'in-progress' | 'completed' | 'skipped';
export type Recurrence = 'daily' | 'weekdays' | 'weekends' | 'custom';

export interface SubTask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  category: CategoryId;
  type: TaskType;
  priority: Priority;
  status: TaskStatus;
  score: number;
  dueDate?: string;          // ISO date string
  recurrence?: Recurrence;
  customDays?: number[];     // 0=Sun … 6=Sat
  tags: string[];
  notes?: string;
  createdAt: string;
  completedAt?: string;
  isStarred: boolean;
  subTasks: SubTask[];
  milestone?: number;        // 0-100 for long-term tasks
  streak?: number;
}

// ── Score / History ───────────────────────────────────────────
export interface DayRecord {
  date: string;              // "YYYY-MM-DD"
  earned: number;
  max: number;
  tasks: { id: string; status: TaskStatus; score: number }[];
}

// ── Category ──────────────────────────────────────────────────
export interface Category {
  id: CategoryId;
  label: string;
  icon: string;
  color: string;             // Tailwind color class base
  accent: string;            // hex
}

// ── Settings ──────────────────────────────────────────────────
export interface AppSettings {
  theme: 'dark' | 'light';
  userName: string;
  resetHour: number;         // 0-23, default 0 (midnight)
  priorityScores: Record<Priority, number>;
  seeded: boolean;
}

// ── Store shapes (API-ready) ──────────────────────────────────
export interface TaskStore {
  tasks: Task[];
  addTask: (task: Task) => void;
  updateTask: (id: string, patch: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  toggleStatus: (id: string, status: TaskStatus) => void;
  resetDailyTasks: (date: string) => void;
}
