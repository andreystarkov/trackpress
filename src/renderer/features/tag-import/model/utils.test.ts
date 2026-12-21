import { describe, expect, it } from 'vitest'

import type { RemoteMetadata } from '@contracts'

import { initialFields } from './constants'
import { asEdit, matches, splitLinks } from './utils'

describe('metadata mapping', () => {
  const metadata: RemoteMetadata = {
    kind: 'track',
    artist: 'Kekoriy',
    title: 'Abstracted .72',
    cover: 'jpeg',
  }

  it('maps one source to the selection or one source per item, rejecting ambiguous lists', () => {
    expect(splitLinks(' one  \n \r\n two \n')).toEqual(['one', 'two'])
    expect(matches(1, 3)).toBe(true)
    expect(matches(2, 3)).toBe(false)
    expect(matches(3, 3)).toBe(true)
    expect(matches(0, 0)).toBe(false)
    expect(matches(1, 0)).toBe(false)
  })

  it('honors field selection without replacing comments', () => {
    expect(asEdit(metadata, { ...initialFields, title: false, artist: false })).toEqual({
      cover: 'jpeg',
    })
    expect(asEdit(metadata, { ...initialFields, cover: false })).toEqual({
      tags: { artist: 'Kekoriy', title: 'Abstracted .72' },
    })
  })

  it('keeps the existing cover if the provider returns no image', () => {
    expect(asEdit({ ...metadata, cover: null }, initialFields)).not.toHaveProperty('cover')
    expect(
      asEdit({ ...metadata, cover: null }, { title: false, artist: false, cover: true }),
    ).toBeNull()
  })

  it('a playlist imports only its cover and an album leaves local titles alone', () => {
    expect(
      asEdit(
        {
          ...metadata,
          kind: 'playlist',
          artist: '',
          title: '',
        },
        initialFields,
      ),
    ).toEqual({ cover: 'jpeg' })
    expect(asEdit({ ...metadata, kind: 'album', title: '' }, initialFields)).toEqual({
      tags: { artist: 'Kekoriy' },
      cover: 'jpeg',
    })
  })
})
