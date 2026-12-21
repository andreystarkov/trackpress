import type { Format, Output, Tags, Track } from '@contracts'

export type Entry = Track & { output?: Output; issue?: string }
export type Edit = { tags?: Partial<Tags>; format?: Format; cover?: string | null }
export type SelectionMode = 'single' | 'toggle' | 'range'
export type LibraryData = {
  tracks: Record<string, Entry>
  order: string[]
  batch: string[]
  selected: string[]
  anchor?: string
}
export type AppendSelection = 'incoming' | 'preserve'
export type HistoryStep = { group?: symbol; entries: Record<string, Entry> } | { order: string[] }
export type Library = LibraryData & {
  past: HistoryStep[]
  future: HistoryStep[]
  undo: () => void
  redo: () => void
  append: (tracks: Track[], selection?: AppendSelection) => void
  select: (id: string, mode?: SelectionMode) => void
  selectAll: () => void
  move: (ids: string[], slot: number) => void
  remove: (ids: string[]) => void
  edit: (ids: string[], edit: Edit, group?: symbol) => void
  beginBatch: () => void
  finish: (id: string, output?: Output, issue?: string) => void
}
