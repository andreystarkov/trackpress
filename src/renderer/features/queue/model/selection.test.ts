import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import type { Track } from '@contracts'
import { useLibrary } from '@/entities/library'

import { navigate, selectionMode } from './utils'

function track(id: string): Track {
  return {
    id,
    name: `${id}.wav`,
    tags: { title: id, artist: '', comment: '' },
    codec: 'pcm_s16le',
    format: 'flac',
    duration: 60,
    mp3Only: false,
    cover: null,
  }
}

function click(
  id: string,
  keys: { shiftKey?: boolean; ctrlKey?: boolean; metaKey?: boolean } = {},
  checkbox = false,
) {
  const modifiers = {
    shiftKey: false,
    ctrlKey: false,
    metaKey: false,
    ...keys,
  }
  useLibrary.getState().select(id, selectionMode(modifiers, checkbox))
}

describe('queue selection', () => {
  beforeEach(() => {
    useLibrary.getState().append(['a', 'b', 'c', 'd'].map(track))
  })
  afterEach(() => {
    useLibrary.setState(useLibrary.getInitialState(), true)
  })

  it('combines checkbox and modifier clicks in queue order', () => {
    click('d')
    click('b', {}, true)
    click('a', { metaKey: true })
    expect(useLibrary.getState().selected).toEqual(['a', 'b', 'd'])
    click('b', { ctrlKey: true })
    expect(useLibrary.getState().selected).toEqual(['a', 'd'])
    click('c')
    expect(useLibrary.getState().selected).toEqual(['c'])
  })

  it('keeps the original range anchor across direction changes', () => {
    click('c')
    click('a', { shiftKey: true }, true)
    expect(useLibrary.getState().selected).toEqual(['a', 'b', 'c'])
    click('d', { shiftKey: true })
    expect(useLibrary.getState().selected).toEqual(['c', 'd'])
  })

  it('keeps a track available to edit after removal until the queue is empty', () => {
    click('b')
    click('c', { shiftKey: true })
    const { selected, remove } = useLibrary.getState()
    remove(selected)
    expect(useLibrary.getState().selected).toEqual(['d'])
    remove(useLibrary.getState().order)
    expect(useLibrary.getState().selected).toEqual([])
  })

  it('keeps keyboard navigation inside the queue', () => {
    expect(navigate('ArrowUp', 0, 3)).toBe(0)
    expect(navigate('ArrowDown', 3, 3)).toBe(3)
    expect(navigate('ArrowDown', 1, 3)).toBe(2)
    expect(navigate('Home', 2, 3)).toBe(0)
    expect(navigate('End', 1, 3)).toBe(3)
    expect(navigate('Tab', 2, 3)).toBeNull()
  })
})
