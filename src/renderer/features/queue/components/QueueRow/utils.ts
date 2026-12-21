import { cleanTag } from '@contracts'
import { duration, inputFormat, missing, type Entry } from '@/entities/library'
import { t } from '@/shared/i18n'

function getStatus(track: Entry) {
  if (track.issue) {
    return { tone: 'danger', label: `${t.fileIssue} — ${track.issue}` } as const
  }

  if (track.output) {
    return { tone: 'success', label: t.ready } as const
  }

  const fields = missing(track)

  if (fields.length === 0) {
    return null
  }

  return {
    tone: 'warning',
    label: `${t.missing} — ${fields.map((field) => t[field]).join(', ')}`,
  } as const
}

export function describeTrack(track: Entry) {
  const title = cleanTag(track.tags.title) || cleanTag(track.name) || track.name
  const artist = cleanTag(track.tags.artist) || track.name
  const input = inputFormat(track)
  const output = track.format.toUpperCase()
  const format = input === output ? output : `${input} → ${output}`
  const length = duration(track.duration)
  const status = getStatus(track)
  const label = [title, artist, length, format, status?.label].filter(Boolean).join(', ')

  return {
    title,
    artist,
    format,
    length,
    status,
    label,
    name: track.name,
    cover: track.cover,
  }
}
