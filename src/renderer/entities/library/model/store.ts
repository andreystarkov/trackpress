import { create } from 'zustand'

import { initialLibrary } from './constants'
import type { Library } from './types'
import { appendTracks, editTracks, finishTrack, selectAllTracks } from './updates'
import { removeTracks, selection } from './utils'

export const useLibrary = create<Library>()((set) => ({
  ...initialLibrary,
  append: (tracks, selectionMode) => set((state) => appendTracks(state, tracks, selectionMode)),

  select: (id, mode = 'single') => set((state) => selection(state, id, mode)),

  selectAll: () => set(selectAllTracks),

  remove: (ids) => set((state) => removeTracks(state, ids)),

  edit: (ids, changes) => set((state) => editTracks(state, ids, changes)),

  beginBatch: () => set({ batch: [] }),

  finish: (id, output, issue) => set((state) => finishTrack(state, id, output, issue)),
}))
