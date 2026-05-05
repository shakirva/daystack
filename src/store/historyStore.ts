import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { DayRecord } from '../types';
import { historyApi } from '../services/api';

interface HistoryState {
  records: DayRecord[];
  saveRecord: (record: DayRecord) => Promise<void>;
  fetchRecords: () => Promise<void>;
}

export const useHistoryStore = create<HistoryState>()(
  persist(
    (set) => ({
      records: [],

      fetchRecords: async () => {
        try {
          const data = await historyApi.getAll() as DayRecord[];
          set({ records: data });
        } catch { /* keep local */ }
      },

      saveRecord: async (record) => {
        set(s => ({
          records: [...s.records.filter(r => r.date !== record.date), record],
        }));
        try { await historyApi.save(record); } catch { /* keep local */ }
      },
    }),
    { name: 'daystack-history' }
  )
);
