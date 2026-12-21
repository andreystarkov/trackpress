import { create } from 'zustand'

import type { TaskState } from './types'
import { updateJob } from './updates'

export const useTasks = create<TaskState>()((set) => ({
  job: null,

  notice: null,

  notify: (notice) => set({ notice }),

  start: (label, mode) =>
    set({
      job: {
        mode,
        label,
        detail: '',
        index: 0,
        total: 1,
        fraction: 0,
        stopping: false,
      },
      notice: null,
    }),

  progress: (fraction) => set((state) => updateJob(state, { fraction })),

  step: (index, total, detail = '') =>
    set((state) =>
      updateJob(state, {
        index,
        total,
        detail,
        fraction: 0,
      }),
    ),

  stop: () => set((state) => updateJob(state, { stopping: true })),

  end: () => set({ job: null }),
}))
