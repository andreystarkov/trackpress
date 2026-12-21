import { cleanTag, type Track } from '@contracts'

import type { Edit, Entry, LibraryData, SelectionMode } from './types'

export function selection(data: LibraryData, id: string, mode: SelectionMode) {
  if (!data.tracks[id]) {
    return data
  }

  const { order, anchor, selected } = data

  if (mode === 'range' && anchor) {
    const from = order.indexOf(anchor)
    const to = order.indexOf(id)

    return { selected: order.slice(Math.min(from, to), Math.max(from, to) + 1) }
  }

  if (mode === 'toggle') {
    const active = new Set(selected)

    if (!active.has(id)) {
      active.add(id)
    } else if (active.size > 1) {
      active.delete(id)
    }

    return { selected: order.filter((id) => active.has(id)), anchor: id }
  }

  return { selected: [id], anchor: id }
}

export function removeTracks(data: LibraryData, ids: string[]) {
  if (!ids.some((id) => data.tracks[id])) {
    return data
  }

  const removed = new Set(ids)
  const tracks = { ...data.tracks }
  ids.forEach((id) => delete tracks[id])
  const order = data.order.filter((id) => !removed.has(id))
  const selected = data.selected.filter((id) => !removed.has(id))

  if (!selected.length && order.length) {
    selected.push(order[Math.min(data.order.indexOf(ids[0]), order.length - 1)] ?? order[0])
  }

  return {
    order,
    tracks,
    selected,
    batch: data.batch.filter((id) => !removed.has(id)),
    anchor: selected[0],
  }
}

export function applyEdit(entry: Entry, edit: Edit): Entry {
  const tags = { ...entry.tags, ...edit.tags }
  const cover = edit.cover === undefined ? entry.cover : edit.cover
  const format = entry.mp3Only ? 'mp3' : (edit.format ?? entry.format)

  if (
    entry.format === format &&
    entry.cover === cover &&
    entry.tags.title === tags.title &&
    entry.tags.artist === tags.artist &&
    entry.tags.comment === tags.comment &&
    !entry.issue
  ) {
    return entry
  }

  return {
    ...entry,
    tags,
    format,
    cover,
    output: undefined,
    issue: undefined,
  }
}

export function missing(track: Track) {
  const fields: ('title' | 'artist' | 'cover')[] = []

  if (!cleanTag(track.tags.title)) {
    fields.push('title')
  }

  if (!cleanTag(track.tags.artist)) {
    fields.push('artist')
  }

  if (!track.cover) {
    fields.push('cover')
  }

  return fields
}

export function trackName(track: Track) {
  return (
    [cleanTag(track.tags.artist), cleanTag(track.tags.title)].filter(Boolean).join(' - ') ||
    cleanTag(track.name)
  )
}

export function duration(seconds: number) {
  const total = Math.max(0, Math.floor(seconds))
  const mins = Math.floor(total / 60)

  return [mins >= 60 ? Math.floor(mins / 60) : null, mins % 60, total % 60]
    .filter((value) => value !== null)
    .map((value, index) => (index ? String(value).padStart(2, '0') : String(value)))
    .join(':')
}

export function inputFormat(track: Track) {
  return (track.name.split('.').at(-1) || track.codec).toUpperCase()
}

export function common<T>(tracks: Entry[], read: (track: Entry) => T) {
  if (!tracks.length) {
    return undefined
  }

  const value = read(tracks[0])

  return tracks.every((track) => read(track) === value) ? value : undefined
}
