import { link, mkdtemp, readdir, rename, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { basename, join } from 'node:path'

import type { BrowserWindow } from 'electron'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import type { AudioInfo, ExportRequest } from '@contracts'

import { channels, type Reply } from '../contracts/channels'
import { attachWorkspace } from './ipc'
import { describe as describeError, message } from './language'
import { Workspace } from './workspace'

type Handler = (event: unknown, payload?: unknown) => Promise<Reply<unknown>>
type Listener = (event: unknown, payload?: unknown) => void

const mocks = vi.hoisted(() => ({
  temp: '',
  languages: ['en'],
  handlers: new Map<string, Handler>(),
  listeners: new Map<string, Listener>(),
  show: vi.fn(),
  inspect: vi.fn(),
  download: vi.fn(),
  export: vi.fn(),
}))

vi.mock('electron', () => ({
  app: {
    isPackaged: false,
    getAppPath: () => process.cwd(),
    getPath: () => mocks.temp,
    getPreferredSystemLanguages: () => mocks.languages,
    getLocale: () => 'en-US',
  },
  ipcMain: {
    handle: (name: string, handler: Handler) => mocks.handlers.set(name, handler),
    removeHandler: (name: string) => mocks.handlers.delete(name),
    on: (name: string, handler: Listener) => mocks.listeners.set(name, handler),
    off: (name: string) => mocks.listeners.delete(name),
  },
  dialog: { showOpenDialog: mocks.show },
}))

vi.mock('./audio', () => ({ inspectAudio: mocks.inspect, exportAudio: mocks.export }))
vi.mock('./metadata', () => ({ downloadTrack: mocks.download }))

let workspace: Workspace
let controller: AbortController
let source: string
let info: AudioInfo

beforeEach(async () => {
  vi.resetAllMocks()
  workspace = new Workspace()
  controller = new AbortController()
  mocks.temp = await mkdtemp(join(tmpdir(), 'preparator-workspace-'))
  mocks.languages = ['en']
  source = join(mocks.temp, 'Original.mp3')
  await writeFile(source, 'original')
  info = {
    name: basename(source),
    format: 'mp3',
    codec: 'mp3',
    duration: 123,
    mp3Only: true,
    tags: { artist: 'Artist', title: 'Title', comment: '' },
    cover: 'data:image/jpeg;base64,/9j/2Q==',
  }
  mocks.inspect.mockResolvedValue(info)
  mocks.download.mockImplementation(async (_link: string, folder: string) => {
    const path = join(folder, 'audio.mp3')
    await writeFile(path, 'temporary')

    return {
      path,
      tags: info.tags,
      cover: null,
      duration: info.duration,
    }
  })
})

afterEach(async () => {
  controller.abort()
  await workspace.dispose()
  await rm(mocks.temp, { force: true, recursive: true, maxRetries: 3 })
})

describe('workspace', () => {
  it('detects aliases in one batch and across imports, and releases a removed file', async () => {
    const alias = join(mocks.temp, 'Alias.mp3')
    await link(source, alias)
    const add = (files: string[]) => workspace.importFiles(files, controller.signal, () => {})
    const batch = await add([source, source, alias])
    expect(batch.tracks).toHaveLength(1)
    expect(batch.errors).toHaveLength(2)
    expect((await add([alias])).tracks).toHaveLength(0)
    expect(mocks.inspect).toHaveBeenCalledTimes(1)
    expect(JSON.stringify(batch)).not.toContain(mocks.temp)
    await workspace.remove(batch.tracks.map((track) => track.id))
    expect((await add([source])).tracks).toHaveLength(1)
  })

  it('commits no partial entries when the user cancels a batch', async () => {
    const operation = workspace.importFiles([source, source], controller.signal, () =>
      controller.abort(),
    )
    await expect(operation).rejects.toMatchObject({ name: 'AbortError' })
    const retry = await workspace.importFiles([source], new AbortController().signal, () => {})
    expect(retry.tracks).toHaveLength(1)
  })

  it('cleans up downloads on removal, incomplete input, cancellation and close', async () => {
    const url = 'https://soundcloud.com/artist/title'
    const download = (link = url) => workspace.download(link, controller.signal, () => {})
    const first = await download()
    await expect(download(`${url}?utm_source=test`)).rejects.toThrow(message('duplicate'))
    expect(mocks.download).toHaveBeenCalledTimes(1)
    await workspace.remove([first.id])
    expect(await readdir(mocks.temp)).toEqual([info.name])
    mocks.inspect.mockResolvedValueOnce({ ...info, duration: 10 })
    await expect(download()).rejects.toThrow(message('partial'))
    expect(await readdir(mocks.temp)).toEqual([info.name])
    mocks.inspect.mockImplementationOnce(() => {
      controller.abort()

      return Promise.resolve(info)
    })
    await expect(download()).rejects.toMatchObject({ name: 'AbortError' })
    expect(await readdir(mocks.temp)).toEqual([info.name])
    controller = new AbortController()
    await download()
    await workspace.dispose()
    expect(await readdir(mocks.temp)).toEqual([info.name])
  })

  it('rejects invalid requests and gives the renderer only an output ID and filename', async () => {
    const { signal } = controller
    const { tracks } = await workspace.importFiles([source], signal, () => {})
    const request: ExportRequest = {
      id: tracks[0].id,
      tags: info.tags,
      cover: info.cover ?? '',
      format: 'mp3',
    }
    workspace.setFolder(mocks.temp)
    const run = (changes: Partial<ExportRequest>) =>
      workspace.export({ ...request, ...changes }, signal, () => {})
    await expect(run({ id: source })).rejects.toThrow(message('invalid'))
    await expect(run({ format: 'flac' })).rejects.toThrow(message('invalid'))
    await expect(run({ cover: source })).rejects.toThrow(message('invalid'))
    await expect(run({ tags: { ...info.tags, title: 'a\0b' } })).rejects.toThrow(message('invalid'))
    expect(mocks.export).not.toHaveBeenCalled()
    const destination = join(mocks.temp, 'Export.mp3')
    mocks.export.mockResolvedValue(destination)
    const result = await run({})
    expect(result.id).toBeTypeOf('string')
    expect(result).toEqual({ id: result.id, name: 'Export.mp3' })
    expect(workspace.getOutput(result.id)).toBe(destination)
    await rename(source, join(mocks.temp, 'Moved.mp3'))
    await writeFile(source, 'unrelated replacement')
    await expect(run({})).rejects.toThrow(message('missing'))
    expect(mocks.export).toHaveBeenCalledTimes(1)
    await workspace.remove([request.id])
    expect(() => workspace.getOutput(result.id)).toThrow(message('missing'))
  })

  it('keeps system paths and server details private in both languages', () => {
    expect(describeError(new Error(source))).toBe(message('failed'))
    const denied = Object.assign(new Error(`EACCES ${source}`), { code: 'EACCES' })
    expect(describeError(denied)).toBe(message('denied'))
    mocks.languages = ['de', 'ru_RU.UTF-8', 'en']
    expect(describeError(denied)).toBe('Проверьте права доступа к файлу или папке.')
    expect(describeError(new Error('Already in the queue.'))).toBe('Уже в списке.')
  })
})

describe('workspace IPC', () => {
  function attach() {
    const sender = { isDestroyed: () => false, mainFrame: {}, send: vi.fn() }
    const window = { webContents: sender, isDestroyed: () => false }
    const dispose = attachWorkspace(window as unknown as BrowserWindow)
    const event = { sender, senderFrame: sender.mainFrame }
    const invoke = (name: string, data?: unknown, frame = event) =>
      mocks.handlers.get(name)!(frame, data)

    return { event, invoke, dispose }
  }

  it('rejects messages from other frames and malformed payloads before doing work', async () => {
    const { event, invoke, dispose } = attach()

    try {
      expect(
        await invoke(channels.chooseTracks, undefined, { ...event, senderFrame: {} }),
      ).toMatchObject({
        ok: false,
      })
      expect(await invoke(channels.drop, ['relative.mp3'])).toMatchObject({ ok: false })
      expect(await invoke(channels.drop, [source, undefined])).toMatchObject({ ok: false })
      expect(await invoke(channels.remove, 'id')).toMatchObject({ ok: false })
      expect(await invoke(channels.exportTrack, null)).toMatchObject({ ok: false })
      expect(mocks.show).not.toHaveBeenCalled()
      expect(mocks.inspect).not.toHaveBeenCalled()
    } finally {
      await dispose()
    }
  })

  it('isolates downloads, their progress and cancellation from file operations', async () => {
    const { event, invoke, dispose } = attach()
    const link = 'https://soundcloud.com/artist/'
    mocks.show.mockImplementation(() => new Promise(() => {}))
    mocks.download.mockImplementation(
      (
        _url,
        _folder,
        { signal, onProgress }: { signal: AbortSignal; onProgress: (progress: number) => void },
      ) => {
        onProgress(0.25)

        return new Promise((_resolve, reject) => {
          signal.addEventListener('abort', () => reject(new Error('Cancelled')))
        })
      },
    )

    try {
      const request = (id: string) => invoke(channels.download, { id, link: link + id })
      const first = request('one')
      const second = request('two')
      const choosing = invoke(channels.chooseTracks)
      await vi.waitFor(() => expect(mocks.download).toHaveBeenCalledTimes(2))
      expect(await request('three')).toMatchObject({ ok: false, message: message('busy') })
      expect(event.sender.send).toHaveBeenCalledWith(channels.onDownloadProgress, {
        fraction: 0.25,
        job: 'two',
      })
      mocks.listeners.get(channels.cancelDownload)!(event, 'one')
      expect(await first).toMatchObject({ ok: false, cancelled: true })
      expect(await invoke(channels.chooseCover)).toMatchObject({
        ok: false,
        message: message('busy'),
      })
      mocks.listeners.get(channels.cancel)!(event)
      expect(await choosing).toMatchObject({ ok: false, cancelled: true })
      expect(await request('two')).toMatchObject({ ok: false, message: message('busy') })
      await dispose()
      expect(await second).toMatchObject({ ok: false, cancelled: true })
    } finally {
      await dispose()
    }
  })

  it('reserves the canonical URL before a download starts', async () => {
    const url = 'https://soundcloud.com/artist/song'
    const download = (link: string) => workspace.download(link, controller.signal, () => {})
    const results = await Promise.allSettled([download(url), download(`${url}?utm_source=test`)])
    expect(results.map(({ status }) => status)).toEqual(['fulfilled', 'rejected'])
    expect(mocks.download).toHaveBeenCalledOnce()
  })

  it('cancels a waiting picker, unlocks the next action and drains pending IPC on close', async () => {
    const { event, invoke, dispose } = attach()
    mocks.show.mockImplementation(() => new Promise(() => {}))
    const choosing = invoke(channels.chooseTracks)
    expect(await invoke(channels.chooseCover)).toMatchObject({
      ok: false,
      message: message('busy'),
    })
    mocks.listeners.get(channels.cancel)!(event)
    expect(await choosing).toMatchObject({ ok: false, cancelled: true })
    expect(await invoke(channels.drop, [source])).toMatchObject({ ok: true })
    expect(event.sender.send).toHaveBeenCalledWith(channels.onProgress, {
      fraction: 1,
      job: channels.drop,
    })
    const waiting = invoke(channels.chooseFolder)
    await dispose()
    expect(await waiting).toMatchObject({ ok: false, cancelled: true })
    expect(mocks.handlers.size).toBe(0)
    expect(mocks.listeners.size).toBe(0)
  })
})
