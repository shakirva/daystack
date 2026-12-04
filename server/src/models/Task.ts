import mongoose, { Schema, Document } from 'mongoose';

// ── Sub-document schemas ───────────────────────────────────────
const SubTaskSchema = new Schema(
  {
    id:        { type: String, required: true },
    title:     { type: String, required: true },
    completed: { type: Boolean, default: false },
  },
  { _id: false }
);

const TopicSchema = new Schema(
  {
    id:        { type: String, required: true },
    text:      { type: String, required: true },
    createdAt: { type: String, default: () => new Date().toISOString() },
  },
  { _id: false }
);

// ── Task Schema ────────────────────────────────────────────────
export interface ITask extends Document {
  id: string;
  title: string;
  description?: string;
  type: 'daily' | 'weekly' | 'monthly' | 'yearly' | 'todo';
  priority: 'low' | 'medium' | 'high' | 'critical';
  status: 'pending' | 'in-progress' | 'completed' | 'skipped';
  dueDate?: string;
  tags: string[];
  notes?: string;
  createdAt: Date;
  completedAt?: Date;
  isStarred: boolean;
  subTasks: { id: string; title: string; completed: boolean }[];
  topics: { id: string; text: string; createdAt?: string }[];
  streak: number;
  recoveredFrom?: string;
  completedDates: string[];
}

const TaskSchema = new Schema<ITask>(
  {
    id:            { type: String, required: true, unique: true },
    title:         { type: String, required: true, trim: true },
    description:   { type: String },
    type:          { type: String, required: true, enum: ['daily', 'weekly', 'monthly', 'yearly', 'todo'], default: 'todo' },
    priority:      { type: String, required: true, enum: ['low', 'medium', 'high', 'critical'], default: 'medium' },
    status:        { type: String, required: true, enum: ['pending', 'in-progress', 'completed', 'skipped'], default: 'pending' },
    dueDate:       { type: String },
    tags:          [{ type: String }],
    notes:         { type: String },
    completedAt:   { type: Date },
    isStarred:     { type: Boolean, default: false },
    subTasks:      [SubTaskSchema],
    topics:        [TopicSchema],
    streak:        { type: Number, default: 0 },
    recoveredFrom: { type: String },
    completedDates: [{ type: String }],
  },
  {
    timestamps: true,
    toJSON:  { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Index for quick queries
TaskSchema.index({ type: 1, status: 1 });

export const Task = mongoose.model<ITask>('Task', TaskSchema);
