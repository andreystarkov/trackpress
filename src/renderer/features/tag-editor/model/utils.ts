import type { Format } from '@contracts'
import { common, type Entry } from '@/entities/library'
import { t } from '@/shared/i18n'

import { fields } from './constants'

export function buildFields(tracks: Entry[]) {
  return fields.map((key) => {
    const value = common(tracks, (track) => track.tags[key])
    const hint = key === 'comment' ? t.optional : t[key]
    const placeholder = value === undefined ? t.mixed : hint

    return { key, value: value ?? '', placeholder }
  })
}

function formatHint(tracks: Entry[], format?: Format) {
  if (!format) {
    return t.mixedFormat
  }

  if (tracks.every((track) => track.codec === format)) {
    return t.copy
  }

  return format === 'flac' ? t.lossless : t.transcode
}

export function formatDetails(tracks: Entry[]) {
  const editable = tracks.filter((track) => !track.mp3Only)
  const format = common(editable, (track) => track.format)

  if (!editable.length) {
    return { format: 'mp3', locked: true, hint: t.mp3Only }
  }

  const hint = editable.length < tracks.length ? t.keepMp3 : formatHint(editable, format)

  return { format, locked: false, hint }
}
