import { beforeEach, describe, expect, it, vi } from 'vitest'

import type { RemoteMetadata, Track } from '@contracts'
import { useLibrary } from '@/entities/library'

import { initialFields } from '../model/constants'
import { importMetadata } from './importMetadata'

vi.mock('@/shared/api', () => ({ desktop: { language: 'en' } }))

function track(id: string): Track {
  return {
    id,
    name: `${id}.wav`,
    tags: { title: id, artist: '', comment: 'Original' },
    codec: 'pcm_s16le',
    duration: 10,
    mp3Only: false,
    format: 'flac',
    cover: null,
  }
}

describe('metadata import', () => {
  const metadata: RemoteMetadata = {
    kind: 'track',
    title: 'Song',
    artist: 'Artist',
    cover: 'art',
  }
  const context = {
    step: vi.fn(),
    notify: vi.fn(),
    cancelled: vi.fn(() => false),
  }

  beforeEach(() => {
    vi.clearAllMocks()
    context.cancelled.mockReturnValue(false)
    useLibrary.setState(useLibrary.getInitialState(), true)
    useLibrary.getState().append([track('one'), track('two')])
    useLibrary.getState().selectAll()
  })

  it('undoes all matched rows in a single step', async () => {
    const { undo, redo } = useLibrary.getState()
    await importMetadata(
      context,
      [metadata, { ...metadata, title: 'Second' }],
      initialFields,
      vi.fn(),
    )
    undo()
    expect(useLibrary.getState().tracks.one.tags.title).toBe('one')
    expect(useLibrary.getState().tracks.two.tags.title).toBe('two')
    redo()
    expect(useLibrary.getState().tracks.two.tags.title).toBe('Second')
  })

  it('marks only the failed row and keeps its current export while continuing with the next source', async () => {
    const output = { id: 'output', name: 'one.flac' }
    const lookup = vi.fn(() => {
      useLibrary.getState().finish('one', output)

      return Promise.reject(new Error('Unavailable'))
    })
    await importMetadata(context, ['link', metadata], initialFields, lookup)

    const { tracks } = useLibrary.getState()
    expect(tracks.one).toMatchObject({ output, issue: 'Unavailable' })
    expect(tracks.two.tags).toEqual({ title: 'Song', artist: 'Artist', comment: 'Original' })
    expect(context.notify).toHaveBeenCalledWith({
      kind: 'error',
      message: 'one.wav — Unavailable',
      details: [],
    })
  })

  it('applies one source to the original selection, excluding removed rows', async () => {
    const lookup = vi.fn(() => {
      useLibrary.getState().remove(['one'])
      useLibrary.getState().append([track('three')])

      return Promise.resolve(metadata)
    })
    await importMetadata(context, ['link'], initialFields, lookup)

    const { tracks } = useLibrary.getState()
    expect(tracks.one).toBeUndefined()
    expect(tracks.two.tags.title).toBe('Song')
    expect(tracks.three.tags.title).toBe('three')
    expect(lookup).toHaveBeenCalledOnce()
  })

  it('ignores a late response after cancellation', async () => {
    const initial = useLibrary.getState().tracks
    const lookup = vi.fn(() => {
      context.cancelled.mockReturnValue(true)

      return Promise.resolve(metadata)
    })
    await importMetadata(context, ['link', 'another'], initialFields, lookup)

    expect(lookup).toHaveBeenCalledOnce()
    expect(useLibrary.getState().tracks).toBe(initial)
    expect(context.notify).not.toHaveBeenCalled()
  })
})
