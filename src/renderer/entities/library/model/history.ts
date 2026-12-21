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

function orderedSelection(state: Library, order: string[]) {
  const selected = new Set(state.selected)

  return { order, selected: order.filter((id) => selected.has(id)) }
}

export function moveTracks(state: Library, ids: string[], slot: number) {
  const moving = new Set(ids)
  const keep = (id: string) => !moving.has(id)
  const order = [
    ...state.order.slice(0, slot).filter(keep),
    ...state.order.filter((id) => moving.has(id)),
    ...state.order.slice(slot).filter(keep),
  ]

  if (order.every((id, index) => id === state.order[index])) {
    return state
  }

  return { ...orderedSelection(state, order), ...remember(state.past, { order: state.order }) }
}

function restoreOrder(state: Library, order: string[]) {
  const existing = new Set(order)
  const added = state.order.filter((id) => !existing.has(id))

  return { update: orderedSelection(state, [...order, ...added]), inverse: { order: state.order } }
}

export function changeHistory(state: Library, from: 'past' | 'future') {
  const step = state[from].at(-1)

  if (!step) {
    return state
  }

  const { update, inverse } =
    'order' in step ? restoreOrder(state, step.order) : restoreEdits(state, step.entries)
  const remaining = state[from].slice(0, -1)

  if (from === 'past') {
    return { ...update, past: remaining, future: [...state.future, inverse] }
  }

  return { ...update, past: [...state.past, inverse], future: remaining }
}

function prune(steps: HistoryStep[], removed: Set<string>, current: string[]) {
  const kept: HistoryStep[] = []
  let orderAfter = current

  for (const step of steps.toReversed()) {
    if ('order' in step) {
      const order = step.order.filter((id) => !removed.has(id))

      if (order.some((id, index) => id !== orderAfter[index])) {
        kept.push({ order })
      }

      orderAfter = order
      continue
    }

    const entries = Object.entries(step.entries).filter(([id]) => !removed.has(id))

    if (entries.length) {
      kept.push({ entries: Object.fromEntries(entries) })
    }
  }

  return kept.reverse()
}

export function removeFromLibrary(state: Library, ids: string[]) {
  const next = removeTracks(state, ids)

  if (next === state) {
    return state
  }

  const removed = new Set(ids)

  return {
    ...next,
    past: prune(state.past, removed, next.order),
    future: prune(state.future, removed, next.order),
  }
}
