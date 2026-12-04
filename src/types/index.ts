// ── Task Types ────────────────────────────────────────────────
export type Priority = 'low' | 'medium' | 'high' | 'critical';
export type TaskStatus = 'pending' | 'in-progress' | 'completed' | 'skipped';
export type TaskType = 'daily' | 'weekly' | 'monthly' | 'yearly' | 'todo';

export interface SubTask {
  id: string;
  title: string;
  completed: boolean;
}

export interface TopicItem {
  id: string;
  text: string;
  createdAt?: string;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  type: TaskType;
  priority: Priority;
  status: TaskStatus;
  dueDate?: string;            // ISO date string
  tags: string[];
  notes?: string;
  createdAt: string;
  completedAt?: string;
  isStarred: boolean;
  subTasks: SubTask[];
  topics?: TopicItem[];
  streak?: number;
  recoveredFrom?: string;      // "YYYY-MM-DD" — date this was recovered from
  completedDates?: string[];
}

// ── History ───────────────────────────────────────────────────
// History is now dynamically calculated from Task.completedDates

// ── Settings ──────────────────────────────────────────────────
export interface AppSettings {
  theme: 'dark' | 'light';
  userName: string;
  resetHour: number;           // 0-23, default 0 (midnight)
  seeded: boolean;
}
