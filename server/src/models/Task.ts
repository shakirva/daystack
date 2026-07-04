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

// ── Task Schema ────────────────────────────────────────────────
export interface ITask extends Document {
  id: string;
  title: string;
  description?: string;
  isRecurring: boolean;
  priority: 'low' | 'medium' | 'high' | 'critical';
  status: 'pending' | 'in-progress' | 'completed' | 'skipped';
  dueDate?: string;
  tags: string[];
  notes?: string;
  createdAt: Date;
  completedAt?: Date;
  isStarred: boolean;
  subTasks: { id: string; title: string; completed: boolean }[];
  streak: number;
  recoveredFrom?: string;
}

const TaskSchema = new Schema<ITask>(
  {
    id:            { type: String, required: true, unique: true },
    title:         { type: String, required: true, trim: true },
    description:   { type: String },
    isRecurring:   { type: Boolean, default: false },
    priority:      { type: String, required: true, enum: ['low', 'medium', 'high', 'critical'], default: 'medium' },
    status:        { type: String, required: true, enum: ['pending', 'in-progress', 'completed', 'skipped'], default: 'pending' },
    dueDate:       { type: String },
    tags:          [{ type: String }],
    notes:         { type: String },
    completedAt:   { type: Date },
    isStarred:     { type: Boolean, default: false },
    subTasks:      [SubTaskSchema],
    streak:        { type: Number, default: 0 },
    recoveredFrom: { type: String },
  },
  {
    timestamps: true,
    toJSON:  { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Index for quick queries
TaskSchema.index({ isRecurring: 1, status: 1 });

export const Task = mongoose.model<ITask>('Task', TaskSchema);
