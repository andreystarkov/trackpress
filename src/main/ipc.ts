import { access } from 'node:fs/promises'
import { extname, isAbsolute } from 'node:path'

import {
  dialog,
  ipcMain,
  nativeImage,
  shell,
  type BrowserWindow,
  type IpcMainEvent,
  type IpcMainInvokeEvent,
  type OpenDialogOptions,
} from 'electron'

import {
  coverExtensions,
  downloadLimit,
  type Donor,
  type DownloadRequest,
  type ExportRequest,
} from '@contracts'

import { channels, type Reply } from '../contracts/channels'
import { inspectAudio, prepareCover } from './audio'
import { audioFilters, coverFilters, iconPath, tools } from './constants'
import { describe, message } from './language'
import { lookupMetadata } from './metadata'
import { localFile, Workspace } from './workspace'

type Progress = (fraction: number) => void
type Action<T, R> = (data: T, signal: AbortSignal, progress: Progress) => Promise<R>

function validList(value: unknown): value is string[] {
  if (!Array.isArray(value) || !value.length) {
    return false
  }

  for (const item of value) {
    if (typeof item !== 'string' || !item || item.includes('\0')) {
      return false
    }
  }

  return true
}

function progressReporter(
  event: IpcMainInvokeEvent,
  channel: string,
  id: string,
  isActive: () => boolean,
) {
  return (fraction: number) => {
    if (!isActive() || !Number.isFinite(fraction)) {
      return
    }

    event.sender.send(id ? channels.onDownloadProgress : channels.onProgress, {
      fraction: Math.min(1, Math.max(0, fraction)),
      job: id || channel,
    })
  }
}

function jobId(channel: string, payload: unknown) {
  if (channel !== channels.download) {
    return ''
  }

  if (!payload || typeof payload !== 'object' || !('id' in payload) || !('link' in payload)) {
    return null
  }

  const { id, link } = payload

  return typeof id === 'string' && id.length > 0 && id.length <= 64 && typeof link === 'string'
    ? id
    : null
}

function createJobs() {
  const active = new Map<string, { controller: AbortController; pending: Promise<unknown> }>()

  function busy(id: string) {
    const downloads = active.size - Number(active.has(''))

    return active.has(id) || (id !== '' && downloads >= downloadLimit)
  }

  function abort(id: string) {
    active.get(id)?.controller.abort()
  }

  async function drain() {
    const jobs = [...active.values()]

    for (const { controller } of jobs) {
      controller.abort()
    }

    await Promise.allSettled(jobs.map(({ pending }) => pending))
  }

  return {
    active,
    busy,
    abort,
    drain,
  }
}

function createSession(win: BrowserWindow) {
  const handlers: string[] = []
  const listeners = new Map<string, (event: IpcMainEvent, payload: unknown) => void>()
  const jobs = createJobs()
  let closing = false

  function valid(event: IpcMainInvokeEvent | IpcMainEvent) {
    return (
      !closing &&
      !win.isDestroyed() &&
      event.sender === win.webContents &&
      !event.sender.isDestroyed() &&
      event.senderFrame === win.webContents.mainFrame
    )
  }

  function handle<T, R>(channel: string, run: Action<T, R>) {
    handlers.push(channel)
    ipcMain.handle(channel, async (event, payload: T): Promise<Reply<R>> => {
      const id = jobId(channel, payload)

      if (!valid(event) || id === null) {
        return { ok: false, message: message('invalid'), cancelled: false }
      }

      if (jobs.busy(id)) {
        return { ok: false, message: message('busy'), cancelled: false }
      }

      const controller = new AbortController()

      const report = progressReporter(
        event,
        channel,
        id,
        () =>
          controller === jobs.active.get(id)?.controller &&
          !controller.signal.aborted &&
          valid(event),
      )

      try {
        const pending = run(payload, controller.signal, report)
        jobs.active.set(id, { controller, pending })

        return { ok: true, value: await pending }
      } catch (error) {
        const cancelled = controller.signal.aborted

        return { ok: false, message: cancelled ? message('cancelled') : describe(error), cancelled }
      } finally {
        jobs.active.delete(id)
      }
    })
  }

  function listen(channel: string, run: (payload: unknown) => void) {
    const handler = (event: IpcMainEvent, payload: unknown) => {
      if (valid(event)) {
        run(payload)
      }
    }
    ipcMain.on(channel, handler)
    listeners.set(channel, handler)
  }

  listen(channels.cancel, () => jobs.abort(''))
  listen(channels.cancelDownload, (id) => {
    if (typeof id === 'string' && id) {
      jobs.abort(id)
    }
  })

  async function dispose() {
    closing = true
    handlers.forEach((channel) => ipcMain.removeHandler(channel))
    listeners.forEach((handler, channel) => ipcMain.off(channel, handler))
    await jobs.drain()
  }

  return { handle, listen, dispose }
}

function choose(win: BrowserWindow, signal: AbortSignal, options: OpenDialogOptions) {
  signal.throwIfAborted()

  return new Promise<string[]>((resolve, reject) => {
    const abort = () => reject(new DOMException(message('cancelled'), 'AbortError'))
    signal.addEventListener('abort', abort, { once: true })
    const properties = options.properties ?? []
    void dialog
      .showOpenDialog(win, { ...options, properties: [...properties, 'dontAddToRecent'] })
      .then((result) => resolve(result.canceled ? [] : result.filePaths), reject)
      .finally(() => signal.removeEventListener('abort', abort))
  })
}

function registerImports(
  win: BrowserWindow,
  workspace: Workspace,
  handle: ReturnType<typeof createSession>['handle'],
) {
  function pickAudio(signal: AbortSignal) {
    return choose(win, signal, {
      properties: ['openFile', 'multiSelections'],
      filters: audioFilters,
    })
  }

  async function loadCover(path: string, signal: AbortSignal) {
    const file = await localFile(path)

    return prepareCover(file.path, tools, signal)
  }

  handle(channels.chooseTracks, async (_, signal, report) =>
    workspace.importFiles(await pickAudio(signal), signal, report),
  )
  handle(channels.drop, async (paths, signal, report) => {
    if (!validList(paths) || !paths.every(isAbsolute)) {
      throw new Error(message('invalid'))
    }

    const [first] = paths

    if (
      first &&
      paths.length === 1 &&
      coverExtensions.includes(extname(first).slice(1).toLowerCase())
    ) {
      return loadCover(first, signal)
    }

    return workspace.importFiles(paths, signal, report)
  })
  handle(channels.chooseCover, async (_, signal) => {
    const [path] = await choose(win, signal, { properties: ['openFile'], filters: coverFilters })

    return path ? loadCover(path, signal) : null
  })
  handle(channels.chooseDonors, async (_, signal, report) => {
    const donors: Donor[] = []
    const paths = await pickAudio(signal)

    for (const path of paths) {
      signal.throwIfAborted()
      const file = await localFile(path)
      const { tags, cover, name } = await inspectAudio(file.path, tools, signal)
      signal.throwIfAborted()
      donors.push({
        title: tags.title,
        artist: tags.artist,
        cover,
        name,
        kind: 'track',
      })
      report(donors.length / paths.length)
    }

    return donors
  })
}

export function attachWorkspace(win: BrowserWindow) {
  const workspace = new Workspace()
  const { handle, listen, dispose } = createSession(win)
  registerImports(win, workspace, handle)

  handle(channels.lookup, async (link: string, signal) => {
    const data = await lookupMetadata(link, tools, signal)
    signal.throwIfAborted()

    return data
  })
  handle(channels.download, async ({ link }: DownloadRequest, signal, report) =>
    workspace.download(link, signal, report),
  )
  handle(channels.remove, async (ids) => {
    if (!validList(ids)) {
      throw new Error(message('invalid'))
    }

    await workspace.remove(ids)
  })
  handle(channels.chooseFolder, async (_, signal) => {
    const [folder] = await choose(win, signal, { properties: ['openDirectory', 'createDirectory'] })
    signal.throwIfAborted()

    if (!folder) {
      return false
    }

    workspace.setFolder(folder)

    return true
  })
  handle(channels.exportTrack, async (request: ExportRequest, signal, report) =>
    workspace.export(request, signal, report),
  )
  handle(channels.reveal, async (id: string, signal) => {
    const path = workspace.getOutput(id)
    await access(path)
    signal.throwIfAborted()
    shell.showItemInFolder(path)
  })
  listen(channels.drag, (ids) => {
    if (!validList(ids)) {
      return
    }

    try {
      const files = Array.from(new Set(ids), (id) => workspace.getOutput(id))
      const [file] = files

      if (!file) {
        return
      }

      const icon = nativeImage.createFromPath(iconPath).resize({ width: 48 })
      win.webContents.startDrag({ file, files, icon })
    } catch {
      return
    }
  })

  return async () => {
    await dispose()
    await workspace.dispose()
  }
}
