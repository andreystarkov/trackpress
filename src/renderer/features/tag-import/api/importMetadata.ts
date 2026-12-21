import type { RemoteMetadata } from '@contracts'
import { useLibrary } from '@/entities/library'
import { t } from '@/shared/i18n'
import type { TaskContext } from '@/shared/tasks'

import type { Fields, Source } from '../model/types'
import { asEdit, matches } from '../model/utils'

function importNotes(metadata: RemoteMetadata, fields: Fields, notes: Set<string>) {
  if (fields.cover && !metadata.cover) {
    notes.add(t.noCover)
  }

  if (metadata.kind === 'playlist') {
    notes.add(t.playlist)
  }

  if (metadata.kind === 'album' && !metadata.title && fields.title) {
    notes.add(t.album)
  }
}

function applyMetadata(
  ids: string[],
  metadata: RemoteMetadata,
  fields: Fields,
  batch: { notes: Set<string>; group: symbol },
) {
  const { tracks, edit } = useLibrary.getState()
  const active = ids.filter((id) => tracks[id])

  if (!active.length) {
    return 0
  }

  const update = asEdit(metadata, fields)

  if (!update) {
    throw new Error(t.noData)
  }

  edit(active, update, batch.group)
  importNotes(metadata, fields, batch.notes)

  return active.length
}

function recordFailure(ids: string[], isBatch: boolean, cause: unknown, errors: string[]) {
  const { tracks, finish } = useLibrary.getState()
  const reason = cause instanceof Error ? cause.message : t.error

  if (!isBatch) {
    if (ids.some((id) => tracks[id])) {
      errors.push(reason)
    }

    return
  }

  const track = tracks[ids[0]]

  if (!track) {
    return
  }

  finish(track.id, track.output, reason)
  errors.push(`${track.name} — ${reason}`)
}

function matchRow(selected: string[], index: number, isBatch: boolean) {
  if (!isBatch) {
    return { ids: selected, name: '' }
  }

  const id = selected[index]
  const track = useLibrary.getState().tracks[id]

  return track ? { ids: [id], name: track.name } : undefined
}

function reportImport(
  notify: TaskContext['notify'],
  errors: string[],
  applied: number,
  notes: Set<string>,
) {
  if (errors.length > 0) {
    notify({ kind: 'error', message: errors[0], details: errors.slice(1) })
  } else if (applied > 0) {
    const message = [`${t.imported} · ${applied}`, ...notes].join('  ')
    notify({ kind: 'success', message })
  }
}

export async function importMetadata(
  { step, notify, cancelled }: TaskContext,
  sources: Source[],
  fields: Fields,
  lookup: (link: string) => Promise<RemoteMetadata>,
) {
  const { selected } = useLibrary.getState()

  if (!matches(sources.length, selected.length)) {
    throw new Error(t.countMismatch)
  }

  const errors: string[] = []
  const notes = new Set<string>()
  const group = Symbol()
  const isBatch = sources.length > 1
  let applied = 0

  for (const [index, source] of sources.entries()) {
    if (cancelled()) {
      return
    }

    const row = matchRow(selected, index, isBatch)

    if (!row) {
      continue
    }

    step(index, sources.length, row.name)

    try {
      const metadata = typeof source === 'string' ? await lookup(source) : source

      if (cancelled()) {
        return
      }

      applied += applyMetadata(row.ids, metadata, fields, { notes, group })
    } catch (cause) {
      if (cancelled()) {
        return
      }

      recordFailure(row.ids, isBatch, cause, errors)
    }
  }

  reportImport(notify, errors, applied, notes)
}
