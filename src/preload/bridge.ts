import { contextBridge, ipcRenderer, webUtils } from 'electron'

import type { Desktop, Platform } from '@contracts'

import { channels, type Reply } from '../contracts/channels'

function isReply(value: unknown): value is Reply<unknown> {
  if (!value || typeof value !== 'object' || !('ok' in value)) {
    return false
  }

  if (value.ok === true) {
    return 'value' in value
  }

  return (
    value.ok === false &&
    'message' in value &&
    typeof value.message === 'string' &&
    'cancelled' in value &&
    typeof value.cancelled === 'boolean'
  )
}

async function invoke<T>(channel: string, payload?: unknown): Promise<T> {
  const response: unknown = await ipcRenderer.invoke(channel, payload)

  if (!isReply(response)) {
    throw new Error('Invalid desktop response.')
  }

  if (response.ok) {
    return response.value as T
  }

  const error = new Error(response.message)

  if (response.cancelled) {
    error.name = 'AbortError'
  }

  throw error
}

function subscribe<T>(channel: string, handle: (value: T) => void) {
  function receive(_event: Electron.IpcRendererEvent, value: T) {
    handle(value)
  }

  ipcRenderer.on(channel, receive)

  return () => {
    ipcRenderer.off(channel, receive)
  }
}

function droppedPaths(files: File[]) {
  if (!Array.isArray(files)) {
    return []
  }

  try {
    return files.map((file) => webUtils.getPathForFile(file))
  } catch {
    return []
  }
}

function platform(): Platform {
  if (process.platform === 'darwin') {
    return 'mac'
  }

  return process.platform === 'win32' ? 'windows' : 'linux'
}

const bridge: Desktop = {
  language: process.argv.includes('--preparator-ru') ? 'ru' : 'en',
  platform: platform(),
  chooseTracks: () => invoke(channels.chooseTracks),
  drop: (files) => invoke(channels.drop, droppedPaths(files)),
  chooseCover: () => invoke(channels.chooseCover),
  chooseDonors: () => invoke(channels.chooseDonors),
  download: (request) => invoke(channels.download, request),
  cancelDownload: (id) => ipcRenderer.send(channels.cancelDownload, id),
  onDownloadProgress: (handle) => subscribe(channels.onDownloadProgress, handle),
  lookup: (link) => invoke(channels.lookup, link),
  chooseFolder: () => invoke(channels.chooseFolder),
  exportTrack: (request) => invoke(channels.exportTrack, request),
  reveal: (id) => invoke(channels.reveal, id),
  drag: (ids) => ipcRenderer.send(channels.drag, ids),
  cancel: () => ipcRenderer.send(channels.cancel),
  remove: (ids) => invoke(channels.remove, ids),
  onAdd: (handle) => subscribe(channels.onAdd, handle),
  onProgress: (handle) => subscribe(channels.onProgress, handle),
}

if (process.isMainFrame) {
  contextBridge.exposeInMainWorld('preparator', bridge)
}
