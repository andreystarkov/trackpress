import type { Output, Track } from '@contracts'

import type { AppendSelection, Edit, LibraryData } from './types'
import { applyEdit } from './utils'

export function appendTracks(
  state: LibraryData,
  items: Track[],
  selection: AppendSelection = 'incoming',
) {
  const incoming = new Map<string, Track>()

  for (const track of items) {
    if (!state.tracks[track.id] && !incoming.has(track.id)) {
      incoming.set(track.id, track)
    }
  }

  if (!incoming.size) {
    return state
  }

  const ids = [...incoming.keys()]
  const preserve = selection === 'preserve' && state.selected.length > 0

  return {
    tracks: { ...state.tracks, ...Object.fromEntries(incoming) },
    order: [...state.order, ...ids],
    selected: preserve ? state.selected : [ids[0]],
    anchor: preserve ? state.anchor : ids[0],
  }
}

export function selectAllTracks(state: LibraryData) {
  if (state.selected.length === state.order.length && state.anchor === state.order[0]) {
    return state
  }

  return { selected: state.order, anchor: state.order[0] }
}

export function editTracks(state: LibraryData, ids: string[], changes: Edit) {
  let tracks = state.tracks

  for (const id of ids) {
    const original = tracks[id]

    if (!original) {
      continue
    }

    const next = applyEdit(original, changes)

    if (next === original) {
      continue
    }

    if (tracks === state.tracks) {
      tracks = { ...tracks }
    }

    tracks[id] = next
  }

  if (tracks === state.tracks) {
    return state
  }

  return { tracks }
}

export function finishTrack(state: LibraryData, id: string, output?: Output, issue?: string) {
  const entry = state.tracks[id]

  if (!entry) {
    return state
  }

  const add = output && !issue && !state.batch.includes(id)

  if (!add && entry.output === output && entry.issue === issue) {
    return state
  }

  return {
    tracks: { ...state.tracks, [id]: { ...entry, output, issue } },
    batch: add ? [...state.batch, id] : state.batch,
  }
}
