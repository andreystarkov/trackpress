import { beforeEach, describe, expect, it } from 'vitest'

import type { Track } from '@contracts'

import { selectActive, selectReady } from './selectors'
import { useLibrary } from './store'
import { common, duration, missing, trackName } from './utils'

function fixture(id: string, mp3Only = false): Track {
  return {
    id,
    name: `${id}.wav`,
    tags: { artist: 'Artist.mp3', title: `${id}.flac`, comment: `note ${id}` },
    duration: 3859,
    mp3Only,
    codec: mp3Only ? 'mp3' : 'pcm_s16le',
    format: mp3Only ? 'mp3' : 'flac',
    cover: 'image',
  }
}

describe('track library', () => {
  const read = useLibrary.getState
  beforeEach(() => {
    useLibrary.setState(useLibrary.getInitialState(), true)
    read().append([fixture('a'), fixture('b', true), fixture('c')])
  })

  it('groups typing and replays edits without losing new tracks or restoring removed ones', () => {
    const group = Symbol()
    read().edit(['a', 'b'], { tags: { title: 'X' } }, group)
    read().edit(['a', 'b'], { tags: { title: 'XY' } }, group)
    read().append([fixture('d')], 'preserve')
    read().remove(['a'])
    read().undo()
    expect(read().tracks.b.tags.title).toBe('b.flac')
    expect(read().order).toEqual(['b', 'c', 'd'])
    expect(read().tracks.a).toBeUndefined()
    read().redo()
    expect(read().tracks.b.tags.title).toBe('XY')
    read().undo()
    read().edit(['b'], { cover: null })
    read().redo()
    expect(read().tracks.b.tags.title).toBe('b.flac')
    expect(read().tracks.b.cover).toBeNull()
  })

  it('invalidates outdated files after undo and skips removed edits', () => {
    read().edit(['a'], { format: 'mp3' })
    read().finish('a', { id: 'output', name: 'a.mp3' })
    read().edit(['b'], { cover: null })
    read().remove(['b'])
    read().undo()
    expect(read().tracks.a.format).toBe('flac')
    expect(selectReady(read())).toEqual([])
  })

  it('keeps ongoing edits, selection and range anchor when a download arrives', () => {
    read().select('c')
    read().select('a', 'toggle')
    read().edit(read().selected, { tags: { title: 'In progress' } })
    const previous = read()
    read().append([fixture('d')], 'preserve')
    expect(read().order).toEqual(['a', 'b', 'c', 'd'])
    expect(read().selected).toBe(previous.selected)
    expect(read().anchor).toBe(previous.anchor)
    expect(read().tracks.c.tags.title).toBe('In progress')
    expect(read().tracks.d.tags.title).toBe('d.flac')
  })

  it('selects the first download in an empty queue', () => {
    read().remove(read().order)
    read().append([fixture('d')], 'preserve')
    expect(read().selected).toEqual(['d'])
    expect(read().anchor).toBe('d')
  })

  it('avoids updates for unknown entries and unchanged tags', () => {
    const state = read()
    state.edit(['unknown', 'a'], { tags: { artist: state.tracks.a.tags.artist } })
    state.finish('unknown')
    state.remove(['unknown'])
    state.append([])
    expect(read()).toBe(state)
    state.edit(['a'], { tags: { title: 'Updated' } })
    expect(read().tracks.a).not.toBe(state.tracks.a)
    expect(read().tracks.c).toBe(state.tracks.c)
  })

  it('moves a group in queue order and keeps exported files in sync across undo', () => {
    const first = { id: 'out-a', name: 'a.flac' }
    const second = { id: 'out-b', name: 'b.mp3' }
    read().finish('a', first)
    read().finish('b', second)
    read().select('c', 'toggle')
    read().move(['c', 'a'], 3)
    expect(read().order).toEqual(['b', 'a', 'c'])
    expect(read().selected).toEqual(['a', 'c'])
    expect(read().anchor).toBe('c')
    expect(selectReady(read())).toEqual([second, first])
    read().append([fixture('d')], 'preserve')
    read().undo()
    expect(read().order).toEqual(['a', 'b', 'c', 'd'])
    expect(selectReady(read())).toEqual([first, second])
    read().redo()
    expect(read().order).toEqual(['b', 'a', 'c', 'd'])
  })

  it('skips empty moves and preserves membership after removing tracks', () => {
    const previous = read()
    read().move(['a'], 1)
    read().move(['unknown'], 2)
    expect(read()).toBe(previous)
    read().selectAll()
    read().move(['c'], 0)
    expect(read().selected).toEqual(['c', 'a', 'b'])
    read().remove(['a'])
    read().undo()
    expect(read().order).toEqual(['b', 'c'])
    expect(read().selected).toEqual(['b', 'c'])
  })

  it('skips an obsolete reorder when the moved track was removed', () => {
    read().edit(['a'], { cover: null })
    read().move(['b'], 0)
    read().remove(['b'])
    read().undo()
    expect(read().tracks.a.cover).toBe('image')
    expect(read().order).toEqual(['a', 'c'])
  })

  it('deduplicates items in the same import and in later imports', () => {
    read().append([fixture('a'), fixture('d'), fixture('d')])
    expect(read().order).toEqual(['a', 'b', 'c', 'd'])
    const original = read()
    read().append([fixture('d')])
    expect(read()).toBe(original)
  })

  it('preserves queue order, range anchor and selection on removal', () => {
    read().select('c')
    read().select('a', 'toggle')
    expect(read().selected).toEqual(['a', 'c'])
    read().select('b', 'range')
    expect(read().selected).toEqual(['a', 'b'])
    read().remove(['a', 'b'])
    expect(read().selected).toEqual(['c'])
    read().remove(['c'])
    expect(read().selected).toEqual([])
  })

  it('keeps individual titles and comments while editing a common field', () => {
    read().selectAll()
    const active = selectActive(read())
    expect(common(active, (track) => track.tags.title)).toBeUndefined()
    expect(common(active, (track) => track.tags.artist)).toBe('Artist.mp3')
    read().edit(read().selected, { tags: { artist: 'Guest' } })
    expect(read().tracks.b.tags).toEqual({ title: 'b.flac', artist: 'Guest', comment: 'note b' })
  })

  it('enforces MP3-only input in a mixed selection', () => {
    read().edit(read().order, { format: 'mp3' })
    read().edit(read().order, { format: 'flac' })
    expect(read().order.map((id) => read().tracks[id].format)).toEqual(['flac', 'mp3', 'flac'])
  })

  it('keeps only the latest batch available to drag, removing stale exports on edits', () => {
    const first = { id: 'a01', name: 'A.flac' }
    const second = { id: 'b01', name: 'B.mp3' }
    read().finish('a', first)
    read().beginBatch()
    read().finish('b', second)
    expect(selectReady(read())).toEqual([second])
    read().edit(['a'], { cover: null })
    expect(selectReady(read())).toEqual([second])
    read().edit(['b'], { tags: { artist: 'New' } })
    expect(selectReady(read())).toEqual([])
  })

  it('strips extensions in previews, verifies required fields and formats hour durations', () => {
    const track = read().tracks.a
    expect(trackName(track)).toBe('Artist - a')
    expect(duration(track.duration)).toBe('1:04:19')
    expect(duration(66)).toBe('1:06')
    expect(missing(track)).toEqual([])
    read().edit(['a'], { tags: { title: ' .mp3 ', artist: '  ' }, cover: null })
    expect(missing(read().tracks.a)).toEqual(['title', 'artist', 'cover'])
  })
})
