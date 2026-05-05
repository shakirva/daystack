import mongoose, { Schema, Document } from 'mongoose';

export interface ISettings extends Document {
  userId: string;      // "default" for single-user; swap for real auth later
  theme: 'dark' | 'light';
  userName: string;
  resetHour: number;
  priorityScores: { low: number; medium: number; high: number; critical: number };
  seeded: boolean;
}

const SettingsSchema = new Schema<ISettings>(
  {
    userId:    { type: String, required: true, unique: true, default: 'default' },
    theme:     { type: String, enum: ['dark', 'light'], default: 'dark' },
    userName:  { type: String, default: 'Shakir' },
    resetHour: { type: Number, default: 0, min: 0, max: 23 },
    priorityScores: {
      low:      { type: Number, default: 5  },
      medium:   { type: Number, default: 10 },
      high:     { type: Number, default: 20 },
      critical: { type: Number, default: 30 },
    },
    seeded: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const Settings = mongoose.model<ISettings>('Settings', SettingsSchema);
