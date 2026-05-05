import mongoose, { Schema, Document } from 'mongoose';

export interface IDayRecord extends Document {
  date: string;   // "YYYY-MM-DD"
  earned: number;
  max: number;
  tasks: { id: string; status: string; score: number }[];
}

const TaskSnapshotSchema = new Schema(
  {
    id:     { type: String, required: true },
    status: { type: String, required: true },
    score:  { type: Number, required: true },
  },
  { _id: false }
);

const DayRecordSchema = new Schema<IDayRecord>(
  {
    date:   { type: String, required: true, unique: true }, // "YYYY-MM-DD"
    earned: { type: Number, required: true, default: 0 },
    max:    { type: Number, required: true, default: 0 },
    tasks:  [TaskSnapshotSchema],
  },
  { timestamps: true }
);

DayRecordSchema.index({ date: -1 });

export const DayRecord = mongoose.model<IDayRecord>('DayRecord', DayRecordSchema);
