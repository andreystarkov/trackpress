import { create } from 'zustand'

import { initialLibrary } from './constants'
import { changeHistory, recordEdit, removeFromLibrary } from './history'
import type { Library } from './types'
import { appendTracks, finishTrack, selectAllTracks } from './updates'
import { selection } from './utils'

export const useLibrary = create<Library>()((set) => ({
  ...initialLibrary,
  past: [],

  future: [],

  undo: () => set((state) => changeHistory(state, 'past')),

  redo: () => set((state) => changeHistory(state, 'future')),

  append: (tracks, selectionMode) => set((state) => appendTracks(state, tracks, selectionMode)),

  select: (id, mode = 'single') => set((state) => selection(state, id, mode)),

  selectAll: () => set(selectAllTracks),

  remove: (ids) => set((state) => removeFromLibrary(state, ids)),

  edit: (ids, changes, group) => set((state) => recordEdit(state, ids, changes, group)),

  beginBatch: () => set({ batch: [] }),

  finish: (id, output, issue) => set((state) => finishTrack(state, id, output, issue)),
}))
