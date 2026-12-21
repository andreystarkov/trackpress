import type { LibraryData } from './types'

export const selectActive = (state: LibraryData) => state.selected.map((id) => state.tracks[id])
export const selectCount = (state: LibraryData) => state.order.length
export function selectReady(state: LibraryData) {
  const exported = new Set(state.batch)

  return state.order
    .filter((id) => exported.has(id))
    .flatMap((id) => state.tracks[id]?.output ?? [])
}
