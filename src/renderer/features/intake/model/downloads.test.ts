import { beforeEach, describe, expect, it, vi } from 'vitest'

import type { DownloadRequest, Track } from '@contracts'
import { useLibrary } from '@/entities/library'

import { useDownloads } from './downloads'
import { downloadLinks } from './links'

const mocks = vi.hoisted(() => ({
  download: vi.fn<(request: DownloadRequest) => Promise<Track>>(),
  cancelDownload: vi.fn(),
  unsubscribe: vi.fn(),
}))
vi.mock('@/shared/api', () => ({
  desktop: { ...mocks, language: 'en', onDownloadProgress: () => mocks.unsubscribe },
}))

function result(id: string): Track {
  return {
    id,
    name: `${id}.mp3`,
    format: 'mp3',
    codec: 'mp3',
    cover: null,
    tags: { artist: 'Guest', title: id, comment: '' },
    duration: 30,
    mp3Only: true,
  }
}

function transfer() {
  let complete!: (track: Track) => void
  let fail!: (error: Error) => void
  const promise = new Promise<Track>((resolve, reject) => {
    complete = resolve
    fail = reject
  })
  mocks.download.mockReturnValueOnce(promise)

  return { complete, fail }
}

describe('SoundCloud download queue', () => {
  const read = useDownloads.getState
  const links = ['one', 'two', 'three', 'four'].map((name) => `https://soundcloud.com/dj/${name}`)
  beforeEach(() => {
    vi.clearAllMocks()
    useLibrary.setState(useLibrary.getInitialState(), true)
    useDownloads.setState(useDownloads.getInitialState(), true)
  })

  it('accepts shared text, bare links and multiple lines without duplicating requests', () => {
    expect(downloadLinks(`Listen to x: ${links[0]}\n${links[1]} ${links[0]}\nsnd.sc/test`)).toEqual(
      [links[0], links[1], 'snd.sc/test'],
    )
  })

  it('keeps pasted order, schedules only two at a time and skips cancelled entries', async () => {
    const first = transfer()
    const second = transfer()
    const third = transfer()
    read().enqueue(links)
    read().enqueue([links[0]])
    expect(mocks.download).toHaveBeenCalledTimes(2)
    expect(read().items).toHaveLength(4)
    read().cancel(read().items[3].id)
    second.complete(result('b'))
    await vi.waitFor(() => expect(mocks.download).toHaveBeenCalledTimes(3))
    third.complete(result('c'))
    first.complete(result('a'))
    await vi.waitFor(() => expect(read().items).toEqual([]))
    expect(useLibrary.getState().order).toEqual(['a', 'b', 'c'])
    expect(mocks.unsubscribe).toHaveBeenCalledTimes(3)
  })

  it('cancels the active job by ID, continues after failure and retries only the failed link', async () => {
    const first = transfer()
    const second = transfer()
    const retry = transfer()
    read().enqueue(links.slice(0, 2))
    const [active, failed] = read().items
    read().cancel(active.id)
    expect(mocks.cancelDownload).toHaveBeenCalledWith(active.id)
    first.fail(new DOMException('Cancelled', 'AbortError'))
    second.fail(new Error('Unavailable'))
    await vi.waitFor(() =>
      expect(read().items).toMatchObject([
        { id: failed.id, status: 'failed', error: 'Unavailable' },
      ]),
    )
    read().retry(failed.id)
    expect(mocks.download).toHaveBeenLastCalledWith(expect.objectContaining({ link: links[1] }))
    retry.complete(result('retry'))
    await vi.waitFor(() => expect(useLibrary.getState().order).toEqual(['retry']))
    expect(read().items).toEqual([])
  })
})
