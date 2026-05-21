import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AppSettings } from '../types';
import { settingsApi } from '../services/api';

interface SettingsState extends AppSettings {
  update: (patch: Partial<AppSettings>) => Promise<void>;
  fetchSettings: () => Promise<void>;
}

import { CATEGORIES } from '../utils/constants';

const defaults: AppSettings = {
  theme: 'dark',
  userName: 'Shakir',
  resetHour: 0,
  priorityScores: { low: 5, medium: 10, high: 20, critical: 30 },
  seeded: false,
  categories: CATEGORIES,
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      ...defaults,

      fetchSettings: async () => {
        try {
          const data = await settingsApi.get() as AppSettings;
          set(s => ({ ...s, ...data }));
        } catch { /* keep local */ }
      },

      update: async (patch) => {
        set(s => ({ ...s, ...patch }));
        try { await settingsApi.update(patch); } catch { /* keep local */ }
      },
    }),
    { name: 'daystack-settings' }
  )
);
