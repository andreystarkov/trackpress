import type { LibraryData } from './types'

export const selectActive = (state: LibraryData) => state.selected.map((id) => state.tracks[id])
export const selectCount = (state: LibraryData) => state.order.length
export const selectReady = (state: LibraryData) =>
  state.batch.flatMap((id) => state.tracks[id]?.output ?? [])
