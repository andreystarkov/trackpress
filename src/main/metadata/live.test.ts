import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { describe, expect, it } from 'vitest'

import { inspectAudio } from '../audio'
import { downloadTrack, lookupMetadata } from './index'

describe.skipIf(process.env.METADATA_LIVE !== '1')('live provider integration', () => {
  const tools = {
    ffmpeg: process.env.FFMPEG_PATH ?? 'ffmpeg',
    ffprobe: process.env.FFPROBE_PATH ?? 'ffprobe',
    ytDlp: process.env.YT_DLP_PATH ?? 'yt-dlp',
  }
  it.each([
    [
      'https://soundcloud.com/utrorec/utro-podcast-valentina',
      { kind: 'track', title: 'Utro podcast', artist: 'Valentina Kovalenko' },
    ],
    [
      'https://soundcloud.com/utrorec/sets/utro-podcast',
      { kind: 'playlist', title: '', artist: '' },
    ],
    [
      'https://kinggizzard.bandcamp.com/track/crumbling-castle',
      { kind: 'track', title: 'Crumbling Castle' },
    ],
    ['https://kinggizzard.bandcamp.com/album/polygondwanaland', { kind: 'album', title: '' }],
  ])(
    'reads %s',
    async (url, expected) => {
      const metadata = await lookupMetadata(url, tools, AbortSignal.timeout(45_000))
      expect(metadata).toMatchObject(expected)

      if (expected.kind !== 'playlist') {
        expect(metadata.artist).toBeTruthy()
      }

      expect(metadata.cover).toMatch(/^data:image\/jpeg;base64,/)
    },
    50_000,
  )

  it.skipIf(!process.env.METADATA_DOWNLOAD_URL)(
    'downloads a SoundCloud track',
    async () => {
      const folder = await mkdtemp(join(tmpdir(), 'preparator-download-'))
      const progress: number[] = []
      const signal = AbortSignal.timeout(110_000)

      try {
        const track = await downloadTrack(process.env.METADATA_DOWNLOAD_URL ?? '', folder, {
          tools,
          signal,
          onProgress: (fraction) => progress.push(fraction),
        })
        expect(track.tags.title).toBeTruthy()
        expect(track.tags.artist).toBeTruthy()
        expect(track.duration).toBeGreaterThan(0)
        const info = await inspectAudio(track.path, tools, signal)
        expect(Math.abs(info.duration - (track.duration ?? 0))).toBeLessThan(3)
        expect(progress.length).toBeGreaterThan(2)
        expect(progress.at(-1)).toBe(1)
      } finally {
        await rm(folder, { recursive: true, force: true })
      }
    },
    115_000,
  )
})
