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
  category: 'religious' | 'work' | 'business' | 'learning' | 'fitness' | 'wellbeing' | 'household';
  type: 'daily' | 'long-term';
  priority: 'low' | 'medium' | 'high' | 'critical';
  status: 'pending' | 'in-progress' | 'completed' | 'skipped';
  score: number;
  dueDate?: string;
  recurrence?: 'daily' | 'weekdays' | 'weekends' | 'custom';
  customDays?: number[];
  tags: string[];
  notes?: string;
  createdAt: Date;
  completedAt?: Date;
  isStarred: boolean;
  subTasks: { id: string; title: string; completed: boolean }[];
  milestone?: number;
  streak: number;
}

const TaskSchema = new Schema<ITask>(
  {
    id:          { type: String, required: true, unique: true },
    title:       { type: String, required: true, trim: true },
    description: { type: String },
    category: {
      type: String,
      required: true,
      enum: ['religious', 'work', 'business', 'learning', 'fitness', 'wellbeing', 'household'],
    },
    type:     { type: String, required: true, enum: ['daily', 'long-term'], default: 'daily' },
    priority: { type: String, required: true, enum: ['low', 'medium', 'high', 'critical'], default: 'medium' },
    status:   { type: String, required: true, enum: ['pending', 'in-progress', 'completed', 'skipped'], default: 'pending' },
    score:    { type: Number, required: true, default: 10, min: 0 },
    dueDate:  { type: String },
    recurrence: { type: String, enum: ['daily', 'weekdays', 'weekends', 'custom'] },
    customDays: [{ type: Number }],
    tags:        [{ type: String }],
    notes:       { type: String },
    completedAt: { type: Date },
    isStarred:   { type: Boolean, default: false },
    subTasks:    [SubTaskSchema],
    milestone:   { type: Number, min: 0, max: 100 },
    streak:      { type: Number, default: 0 },
  },
  {
    timestamps: true,
    toJSON:  { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Index for quick daily task queries
TaskSchema.index({ type: 1, status: 1 });
TaskSchema.index({ category: 1 });

export const Task = mongoose.model<ITask>('Task', TaskSchema);
