import { mkdtemp, readdir, readFile, rename, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { basename, join } from 'node:path'

import { afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest'

import type { Tools } from '../../contracts'
import { audioErrors, coverPrefix, ffmpegArgs, maxNameBytes } from './constants'
import { exportAudio, inspectAudio, prepareCover, runTool } from './index'
import { outputStem } from './publish'

let tools: Tools
let controller: AbortController
let folder: string
let png: Buffer
let cover: string

beforeAll(async () => {
  tools = {
    ffmpeg: process.env.FFMPEG_PATH || 'ffmpeg',
    ffprobe: process.env.FFPROBE_PATH || 'ffprobe',
    ytDlp: '',
  }
  const { signal } = new AbortController()
  png = await runTool(
    tools.ffmpeg,
    [
      ...ffmpegArgs,
      '-f',
      'lavfi',
      '-i',
      'color=c=blue:s=640x480',
      '-frames:v',
      '1',
      '-c:v',
      'png',
      '-f',
      'image2pipe',
      'pipe:1',
    ],
    signal,
  )
  cover = await prepareCover(png, tools, signal)
})

beforeEach(async () => {
  controller = new AbortController()
  folder = await mkdtemp(join(tmpdir(), 'preparator-test-'))
})

afterEach(async () => {
  controller.abort()
  await rm(folder, { recursive: true, force: true, maxRetries: 3 })
})

async function createSource(name: string, tags: string[] = []) {
  const path = join(folder, name)
  await runTool(
    tools.ffmpeg,
    [
      ...ffmpegArgs,
      '-f',
      'lavfi',
      '-i',
      'sine=frequency=440:duration=1',
      ...tags.flatMap((tag) => ['-metadata', tag]),
      path,
    ],
    controller.signal,
  )

  return path
}

function encodedHash(path: string) {
  return runTool(
    tools.ffmpeg,
    [...ffmpegArgs, '-i', path, '-map', '0:a:0', '-c:a', 'copy', '-f', 'hash', 'pipe:1'],
    controller.signal,
  )
}

describe('inspection and export', () => {
  it('creates a square JPEG from both image bytes and local files', async () => {
    const image = join(folder, 'cover.png')
    await writeFile(image, png)
    expect(cover.startsWith(coverPrefix)).toBe(true)
    expect(await prepareCover(image, tools, controller.signal)).toBe(cover)
    await expect(
      prepareCover(Buffer.from('not an image'), tools, controller.signal),
    ).rejects.toThrow(audioErrors.invalidCover)
    await expect(inspectAudio(image, tools, controller.signal)).rejects.toThrow(
      audioErrors.invalidAudio,
    )
  })

  it.each(['mp3', 'flac'] as const)(
    'retags %s while preserving encoded audio and the source',
    async (format) => {
      const { signal } = controller
      const source = await createSource(`Музыка - Трек.${format}`, [
        'artist=Artist',
        'title=Title.mp3',
        'comment=Original',
        'album=Album',
      ])
      const original = await readFile(source)
      const info = await inspectAudio(source, tools, signal)
      expect(info).toMatchObject({
        tags: { artist: 'Artist', title: 'Title', comment: 'Original' },
        format,
        mp3Only: format === 'mp3',
        cover: null,
      })
      const progress: number[] = []
      const tags = { artist: 'Музыка', title: 'Трек', comment: 'Пример\nhttps://example.com' }
      const output = await exportAudio(
        source,
        folder,
        {
          ...info,
          tags: { ...tags, title: 'Трек.flac.MP3' },
          cover,
        },
        tools,
        signal,
        (value) => progress.push(value),
      )
      expect(basename(output)).toBe(`Музыка - Трек (2).${format}`)
      expect(progress.at(-1)).toBe(1)
      expect(progress).toEqual([...progress].sort((a, b) => a - b))
      const exported = await inspectAudio(output, tools, signal)
      expect(exported).toMatchObject({ tags, codec: format })
      expect(exported.cover).toMatch(/^data:image\/jpeg;base64,/)
      expect(exported.duration).toBeCloseTo(1, 1)
      expect(await encodedHash(output)).toEqual(await encodedHash(source))
      expect(await readFile(source)).toEqual(original)
      const album = await runTool(
        tools.ffprobe,
        ['-v', 'error', '-show_entries', 'format_tags=album', '-of', 'json', output],
        signal,
      )
      expect(album.toString()).toContain('Album')
    },
  )

  it.each([
    ['aiff', 'mp3'],
    ['wav', 'flac'],
    ['flac', 'mp3'],
  ] as const)('converts %s to %s with tags and cover', async (extension, format) => {
    const { signal } = controller
    const source = await createSource(`Artist - Track.${extension}`)
    const info = await inspectAudio(source, tools, signal)
    expect(info.tags).toMatchObject({ artist: 'Artist', title: 'Track' })
    const output = await exportAudio(
      source,
      folder,
      { ...info, cover, format },
      tools,
      signal,
      () => {},
    )
    const result = await inspectAudio(output, tools, signal)
    expect(result).toMatchObject({ tags: info.tags, codec: format })
    expect(result.cover).toBeTruthy()
  })

  it('replaces an embedded cover and removes a previous comment', async () => {
    const { signal } = controller
    const path = await createSource('Artist - Title.flac', ['comment=Previous'])
    const source = await inspectAudio(path, tools, signal)
    const first = await exportAudio(path, folder, { ...source, cover }, tools, signal, () => {})
    const imported = await inspectAudio(first, tools, signal)
    expect(imported.tags.comment).toBe('Previous')
    const replacement = await runTool(
      tools.ffmpeg,
      [
        ...ffmpegArgs,
        '-f',
        'lavfi',
        '-i',
        'color=c=red:s=320x320',
        '-frames:v',
        '1',
        '-c:v',
        'mjpeg',
        '-f',
        'image2pipe',
        'pipe:1',
      ],
      signal,
    )
    const updated = {
      ...imported,
      tags: { ...imported.tags, comment: '' },
      cover: coverPrefix + replacement.toString('base64'),
    }
    const second = await exportAudio(first, folder, updated, tools, signal, () => {})
    expect((await inspectAudio(second, tools, signal)).tags.comment).toBe('')
    const encoded = await runTool(
      tools.ffmpeg,
      [...ffmpegArgs, '-i', second, '-map', '0:v', '-c:v', 'copy', '-f', 'image2pipe', 'pipe:1'],
      signal,
    )
    expect(encoded).toEqual(replacement)
  })

  it('detects a disguised MP3 and enforces the restriction again at export', async () => {
    const { signal } = controller
    const mp3 = await createSource('source.mp3')
    const path = join(folder, 'Artist - Title.wav')
    await rename(mp3, path)
    const info = await inspectAudio(path, tools, signal)
    expect(info).toMatchObject({ format: 'mp3', mp3Only: true })
    await expect(
      exportAudio(
        path,
        folder,
        {
          ...info,
          cover,
          mp3Only: false,
          codec: 'flac',
          format: 'flac',
        },
        tools,
        signal,
        () => {},
      ),
    ).rejects.toThrow(audioErrors.mp3Only)
    expect(await readdir(folder)).toEqual([info.name])
  })

  it('reserves duplicate names across concurrent exports and removes staging files', async () => {
    const { signal } = controller
    const source = await createSource('Artist - Title.wav')
    const info = { ...(await inspectAudio(source, tools, signal)), cover }
    const results = await Promise.all([
      exportAudio(source, folder, info, tools, signal, () => {}),
      exportAudio(source, folder, info, tools, signal, () => {}),
    ])
    expect(results.map((path) => basename(path)).sort()).toEqual([
      'Artist - Title (2).flac',
      'Artist - Title.flac',
    ])
    expect(await readdir(folder)).toHaveLength(3)
  })

  it('does not publish unverified files', async () => {
    const { signal } = controller
    const source = await createSource('Artist - Title.wav')
    const info = await inspectAudio(source, tools, signal)
    const invalid = coverPrefix + Buffer.from([255, 216, 0, 0, 255, 217]).toString('base64')
    await expect(
      exportAudio(source, folder, { ...info, cover: invalid }, tools, signal, () => {}),
    ).rejects.toThrow()
    expect(await readdir(folder)).toEqual([info.name])
  })

  it('removes staged audio when the export is cancelled', async () => {
    const { signal } = controller
    const source = await createSource('Artist - Title.wav')
    const info = await inspectAudio(source, tools, signal)
    const task = exportAudio(source, folder, { ...info, cover }, tools, signal, (value) => {
      if (value < 1) {
        controller.abort()
      }
    })
    await expect(task).rejects.toMatchObject({ name: 'AbortError' })
    expect(await readdir(folder)).toEqual([info.name])
  })

  it('keeps long Unicode names within filesystem limits and handles Windows reserved names', () => {
    const stem = outputStem({
      artist: 'CON.test',
      title: `:/?*|\\<>"${'🎧'.repeat(500)}`,
      comment: '',
    })
    expect(stem.startsWith('_CON.test - _________')).toBe(true)
    expect(Buffer.byteLength(stem)).toBeLessThanOrEqual(maxNameBytes + 1)
    expect(Buffer.from(stem).toString()).toBe(stem)
  })
})

describe('tool process', () => {
  it('passes binary input alongside progress callbacks', async () => {
    const lines: string[] = []
    const input = Buffer.from([1, 0, 254, 51])
    const output = await runTool(
      process.execPath,
      ['-e', "console.error('started'); process.stdin.pipe(process.stdout)"],
      controller.signal,
      { input, onLine: (line) => lines.push(line) },
    )
    expect(output).toEqual(input)
    expect(lines).toContain('started')
  })

  it('reports both streams as lines but returns only stdout bytes', async () => {
    const lines: string[] = []
    const output = await runTool(
      process.execPath,
      ['-e', "console.error('progress'); process.stdout.write('готово')"],
      controller.signal,
      (line) => lines.push(line),
    )
    expect(output.toString()).toBe('готово')
    expect(lines.sort()).toEqual(['progress', 'готово'])
  })

  it('rejects ongoing and pre-cancelled work with the original abort reason', async () => {
    const { signal } = controller
    const task = runTool(
      process.execPath,
      ['-e', "console.log('started'); setTimeout(() => {}, 60000)"],
      signal,
      () => controller.abort(),
    )
    await expect(task).rejects.toMatchObject({ name: 'AbortError' })
    await expect(runTool('unused', [], signal)).rejects.toBe(signal.reason)
  })
})
