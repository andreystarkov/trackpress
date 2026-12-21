import type { LibraryData } from './types'

export const historyLimit = 50

export const initialLibrary: LibraryData = {
  tracks: {},
  order: [],
  selected: [],
  batch: [],
  anchor: undefined,
}
