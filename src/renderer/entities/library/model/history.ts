import { historyLimit } from './constants'
import type { Edit, Entry, HistoryStep, Library } from './types'
import { editTracks } from './updates'
import { applyEdit, removeTracks } from './utils'

function remember(past: HistoryStep[], step: HistoryStep) {
  return { past: [...past, step].slice(-historyLimit), future: [] }
}

function sameEdits(a: Entry, b: Entry) {
  return (
    a.cover === b.cover &&
    a.format === b.format &&
    a.tags.title === b.tags.title &&
    a.tags.artist === b.tags.artist &&
    a.tags.comment === b.tags.comment
  )
}

function previousEdit(last: HistoryStep | undefined, group?: symbol) {
  return group && last && 'entries' in last && last.group === group ? last : null
}

export function recordEdit(state: Library, ids: string[], edit: Edit, group?: symbol) {
  const { tracks } = editTracks(state, ids, edit)

  if (tracks === state.tracks) {
    return state
  }

  const previous = previousEdit(state.past.at(-1), group)
  const entries = { ...previous?.entries }

  for (const id of ids) {
    if (tracks[id] === state.tracks[id]) {
      continue
    }

    entries[id] ??= state.tracks[id]

    if (sameEdits(entries[id], tracks[id])) {
      delete entries[id]
    }
  }

  const past = previous ? state.past.slice(0, -1) : state.past

  if (!Object.keys(entries).length) {
    return { tracks, past }
  }

  return { tracks, ...remember(past, { group, entries }) }
}

function restoreEdits(state: Library, entries: Record<string, Entry>) {
  const tracks = { ...state.tracks }
  const inverse: Record<string, Entry> = {}

  for (const [id, entry] of Object.entries(entries)) {
    inverse[id] = tracks[id]
    tracks[id] = applyEdit(tracks[id], entry)
  }

  return { update: { tracks }, inverse: { entries: inverse } }
}

export function changeHistory(state: Library, from: 'past' | 'future') {
  const step = state[from].at(-1)

  if (!step) {
    return state
  }

  const { update, inverse } = restoreEdits(state, step.entries)
  const remaining = state[from].slice(0, -1)

  if (from === 'past') {
    return { ...update, past: remaining, future: [...state.future, inverse] }
  }

  return { ...update, past: [...state.past, inverse], future: remaining }
}

function prune(steps: HistoryStep[], removed: Set<string>) {
  const kept: HistoryStep[] = []

  for (const step of steps) {
    const entries = Object.entries(step.entries).filter(([id]) => !removed.has(id))

    if (entries.length) {
      kept.push({ entries: Object.fromEntries(entries) })
    }
  }

  return kept
}

export function removeFromLibrary(state: Library, ids: string[]) {
  const next = removeTracks(state, ids)

  if (next === state) {
    return state
  }

  const removed = new Set(ids)

  return { ...next, past: prune(state.past, removed), future: prune(state.future, removed) }
}
