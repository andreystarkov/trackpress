import { missing, useLibrary, type Entry } from '@/entities/library'
import { desktop } from '@/shared/api'
import { t } from '@/shared/i18n'
import type { TaskContext } from '@/shared/tasks'

function validate(tracks: Entry[], notify: TaskContext['notify']) {
  const invalid = tracks.filter((track) => missing(track).length > 0)

  if (!invalid.length) {
    return true
  }

  const messages = invalid.map((track) => {
    const names = missing(track).map((field) => t[field])

    return `${track.name} — ${t.missing} · ${names.join(', ')}`
  })
  useLibrary.getState().select(invalid[0].id)
  notify({ kind: 'error', message: messages[0], details: messages.slice(1) })

  return false
}

async function exportEntry(track: Entry, context: TaskContext) {
  const { id, tags, format, cover } = track

  if (!cover) {
    return
  }

  try {
    const output = await desktop.exportTrack({
      id,
      tags,
      format,
      cover,
    })
    const library = useLibrary.getState()

    if (library.tracks[id] === track) {
      library.finish(id, output)
    }
  } catch (error) {
    if (context.cancelled()) {
      return
    }

    const issue = error instanceof Error ? error.message : t.error
    const library = useLibrary.getState()

    if (library.tracks[id] === track) {
      library.finish(id, undefined, issue)
    }

    return `${track.name} — ${issue}`
  }
}

export async function exportBatch(context: TaskContext, ids: string[]) {
  const library = useLibrary.getState()
  const tracks = ids.map((id) => library.tracks[id]).filter(Boolean)

  if (!tracks.length || !validate(tracks, context.notify)) {
    return
  }

  if (!(await desktop.chooseFolder()) || context.cancelled()) {
    return
  }

  library.beginBatch()
  const errors: string[] = []

  for (const [index, track] of tracks.entries()) {
    if (context.cancelled()) {
      return
    }

    if (useLibrary.getState().tracks[track.id] !== track) {
      continue
    }

    context.step(index, tracks.length, track.name)
    const issue = await exportEntry(track, context)

    if (issue) {
      errors.push(issue)
    }
  }

  if (errors.length) {
    context.notify({ kind: 'error', message: errors[0], details: errors.slice(1) })
  }
}
