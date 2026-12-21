import type { RemoteMetadata } from '@contracts'
import type { Edit } from '@/entities/library'

import type { Fields } from './types'

export function splitLinks(input: string) {
  return input
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
}

export function asEdit(data: RemoteMetadata, fields: Fields) {
  const edit: Edit = {}

  if (fields.title && data.title) {
    edit.tags = { title: data.title }
  }

  if (fields.artist && data.artist) {
    edit.tags = { ...edit.tags, artist: data.artist }
  }

  if (fields.cover && data.cover) {
    edit.cover = data.cover
  }

  return edit.tags || edit.cover ? edit : null
}

export function matches(count: number, tracks: number) {
  return tracks > 0 && (count === 1 || count === tracks)
}
