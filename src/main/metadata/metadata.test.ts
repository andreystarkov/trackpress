import { mkdir, mkdtemp, realpath, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { beforeEach, describe, expect, it, onTestFinished, vi } from 'vitest'

import { maxResponseBytes, metadataErrors, progressPrefix } from './constants'
import { downloadTrack, lookupMetadata } from './index'

const { get, prepareCover, runTool } = vi.hoisted(() => ({
  get: vi.fn(),
  prepareCover: vi.fn(),
  runTool: vi.fn(),
}))
vi.mock('axios', () => ({ default: { get } }))
vi.mock('../audio', () => ({ prepareCover, runTool }))

const tools = { ffmpeg: 'ffmpeg', ffprobe: 'ffprobe', ytDlp: 'yt-dlp' }
const audioUrl = 'https://soundcloud.com/user/song'
const sharedUrl = 'https://on.soundcloud.com/abcd'
const artwork = 'https://i1.sndcdn.com/art.jpg'
const signal = new AbortController().signal

function respond(body: string) {
  get.mockResolvedValueOnce({ status: 200, data: Buffer.from(body), headers: {} })
}

function redirect(location: string) {
  get.mockResolvedValueOnce({ status: 302, headers: { location } })
}

function soundCloud(image = '', kind = 'tracks', title = 'Track by Artist', author = 'Artist') {
  respond(
    JSON.stringify({
      html: `<iframe src="https://w.soundcloud.com/player/?url=https://api-v2.soundcloud.com/${
        kind
      }/1"></iframe>`,
      title,
      author_name: author,
      thumbnail_url: image,
    }),
  )
}

beforeEach(() => {
  vi.resetAllMocks()
})

describe('lookupMetadata', () => {
  it('resolves mobile sharing URLs and reads metadata and the prepared cover', async () => {
    redirect('https://m.soundcloud.com/user/song?si=123')
    soundCloud(artwork)
    respond('bytes')
    prepareCover.mockResolvedValue('jpeg')
    await expect(lookupMetadata(sharedUrl, tools, signal)).resolves.toEqual({
      kind: 'track',
      title: 'Track',
      artist: 'Artist',
      cover: 'jpeg',
    })
    expect(get).toHaveBeenNthCalledWith(
      2,
      `https://soundcloud.com/oembed?format=json&url=${encodeURIComponent(audioUrl)}`,
      expect.objectContaining({
        maxRedirects: 0,
        maxContentLength: maxResponseBytes.soundCloud,
        adapter: 'http',
      }),
    )
    expect(prepareCover).toHaveBeenCalledWith(Buffer.from('bytes'), tools, signal)
  })

  it.each([
    'https://127.0.0.1/a',
    'https://example.com/song',
    'https://u:pass@soundcloud.com/a/b',
    'http://soundcloud.com/a/b',
  ])('does not follow a share link to %s', async (destination) => {
    redirect(destination)
    await expect(lookupMetadata(sharedUrl, tools, signal)).rejects.toThrow()
    expect(get).toHaveBeenCalledTimes(1)
  })

  it('stops redirect loops', async () => {
    get.mockResolvedValue({ status: 301, headers: { location: sharedUrl } })
    await expect(lookupMetadata(sharedUrl, tools, signal)).rejects.toThrow(metadataErrors.shortLink)
    expect(get.mock.calls.length).toBeLessThan(10)
  })

  it('never sends a Bandcamp redirect to a different provider or runs the fallback for it', async () => {
    redirect('https://notbandcamp.com/track/1')
    await expect(lookupMetadata('label.bandcamp.com/track/1', tools, signal)).rejects.toThrow(
      metadataErrors.bandcampPage,
    )
    expect(get).toHaveBeenCalledTimes(1)
    expect(runTool).not.toHaveBeenCalled()
  })

  it('tries a metadata-only fallback when a Bandcamp track page has no structured data', async () => {
    respond('<html></html>')
    runTool.mockResolvedValue(
      Buffer.from(
        JSON.stringify({
          track: 'Song',
          artist: 'Author',
          thumbnail: 'https://f4.bcbits.com/art.jpg',
        }),
      ),
    )
    respond('bytes')
    prepareCover.mockResolvedValue('jpeg')
    await expect(lookupMetadata('label.bandcamp.com/track/1', tools, signal)).resolves.toEqual({
      kind: 'track',
      title: 'Song',
      artist: 'Author',
      cover: 'jpeg',
    })
    expect(runTool).toHaveBeenCalledWith(
      tools.ytDlp,
      expect.arrayContaining(['--skip-download', '--no-playlist']),
      signal,
    )
  })

  it('preserves usable tags and refuses unsafe image redirects', async () => {
    soundCloud(artwork)
    redirect('https://sndcdn.com.example.com/a')
    await expect(lookupMetadata(audioUrl, tools, signal)).resolves.toEqual({
      kind: 'track',
      title: 'Track',
      artist: 'Artist',
      cover: null,
    })
    expect(get).toHaveBeenCalledTimes(2)
    expect(prepareCover).not.toHaveBeenCalled()
  })

  it('requires a valid playlist cover', async () => {
    soundCloud(artwork, 'playlists')
    respond('broken')
    prepareCover.mockRejectedValue(new Error('bad image'))
    await expect(lookupMetadata('soundcloud.com/u/sets/mix', tools, signal)).rejects.toThrow(
      metadataErrors.playlistCover,
    )
  })

  it('propagates cancellation instead of returning partial metadata', async () => {
    const controller = new AbortController()
    soundCloud(artwork)
    get.mockImplementationOnce(() => {
      controller.abort(new Error('stopped'))
      throw new Error('network error')
    })
    await expect(lookupMetadata(audioUrl, tools, controller.signal)).rejects.toThrow('stopped')
  })
})

describe('downloadTrack', () => {
  const onProgress = vi.fn<(fraction: number) => void>()

  async function sampleAudio() {
    const folder = await mkdtemp(join(tmpdir(), 'preparator-test-'))
    onTestFinished(() => rm(folder, { recursive: true, force: true }))
    const file = join(folder, 'audio.mp3')
    await writeFile(file, 'audio')
    soundCloud('', 'tracks', 'Denev - Arupa Music Podcast #047 by Arupa Music', 'Arupa Music')
    runTool.mockImplementation(
      (
        _: string,
        _args: string[],
        __: AbortSignal,
        { onLine }: { onLine: (message: string) => void },
      ) => {
        for (const percent of [10, 5, 50, 100]) {
          onLine(`${progressPrefix + percent}%`)
        }

        return Promise.resolve(
          Buffer.from(
            JSON.stringify({ filepath: file, description: ' Track comment ', duration: 23 }),
          ),
        )
      },
    )

    return { folder, file }
  }

  it('uses the returned description, expected duration and monotonic progress', async () => {
    const { folder, file } = await sampleAudio()
    const progress: number[] = []
    const result = await downloadTrack(audioUrl, folder, {
      tools,
      signal,
      onProgress: (value) => progress.push(value),
    })
    expect(result).toEqual({
      path: await realpath(file),
      cover: null,
      duration: 23,
      tags: { title: 'Arupa Music Podcast #047', artist: 'Denev', comment: 'Track comment' },
    })
    expect(progress).toEqual([0, 0.1, 0.5, 1])
    expect(runTool).toHaveBeenCalledWith(
      tools.ytDlp,
      expect.arrayContaining([
        '--ignore-config',
        '--no-playlist',
        '--abort-on-unavailable-fragments',
        '--paths',
        folder,
        '--',
        audioUrl,
      ]),
      signal,
      expect.any(Object),
    )
  })

  it('rejects a receipt naming a file outside the isolated directory', async () => {
    const { folder } = await sampleAudio()
    const isolated = join(folder, 'isolated')
    await mkdir(isolated)
    await expect(downloadTrack(audioUrl, isolated, tools, signal, onProgress)).rejects.toThrow(
      metadataErrors.file,
    )
  })

  it('rejects an empty file even if the downloader exits normally', async () => {
    const { file, folder } = await sampleAudio()
    await writeFile(file, '')
    await expect(downloadTrack(audioUrl, folder, { tools, signal, onProgress })).rejects.toThrow(
      metadataErrors.file,
    )
  })

  it('blocks a playlist identified in the provider response', async () => {
    soundCloud(artwork, 'playlists')
    await expect(downloadTrack(audioUrl, '', { tools, signal, onProgress })).rejects.toThrow(
      metadataErrors.track,
    )
    expect(runTool).not.toHaveBeenCalled()
  })

  it('blocks playlists and Bandcamp even before requesting a track', async () => {
    for (const link of ['soundcloud.com/u/sets/mix', 'label.bandcamp.com/track/1']) {
      await expect(downloadTrack(link, '', { tools, signal, onProgress })).rejects.toThrow(
        metadataErrors.track,
      )
    }

    expect(get).not.toHaveBeenCalled()
    expect(runTool).not.toHaveBeenCalled()
  })
})
