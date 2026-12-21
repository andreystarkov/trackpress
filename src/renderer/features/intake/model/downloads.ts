import { create } from 'zustand'

import { downloadLimit, type Track } from '@contracts'
import { useLibrary } from '@/entities/library'
import { desktop } from '@/shared/api'
import { t } from '@/shared/i18n'

import { linkLabel } from './links'
import type { DownloadItem, DownloadState } from './types'

function waiting(link: string): DownloadItem {
  return {
    id: crypto.randomUUID(),
    link,
    label: linkLabel(link),
    fraction: 0,
    status: 'waiting',
  }
}

function readyPrefix(items: DownloadItem[]) {
  const tracks: Track[] = []

  for (const item of items) {
    if (item.status === 'failed') {
      continue
    }

    if (!item.track) {
      break
    }

    tracks.push(item.track)
  }

  return tracks
}

async function transfer({ id, link }: DownloadItem, report: (fraction: number) => void) {
  const unsubscribe = desktop.onDownloadProgress(({ job, fraction }) => {
    if (job === id) {
      report(fraction)
    }
  })

  try {
    return await desktop.download({ id, link })
  } finally {
    unsubscribe()
  }
}

function nextDownloads(items: DownloadItem[]) {
  const active = items.filter((item) => item.status === 'running' || item.status === 'stopping')

  return items.filter((item) => item.status === 'waiting').slice(0, downloadLimit - active.length)
}

function publishReady(items: DownloadItem[]) {
  const tracks = readyPrefix(items)

  if (!tracks.length) {
    return items
  }

  useLibrary.getState().append(tracks, 'preserve')
  const published = new Set(tracks)

  return items.filter((item) => !item.track || !published.has(item.track))
}

export const useDownloads = create<DownloadState>()((set, get) => {
  function update(id: string, patch: Partial<DownloadItem>) {
    set(({ items }) => ({
      items: items.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    }))
  }

  function discard(id: string) {
    set(({ items }) => ({ items: items.filter((item) => item.id !== id) }))
  }

  async function run(item: DownloadItem) {
    const { id } = item

    try {
      const track = await transfer(item, (fraction) => update(id, { fraction }))
      update(id, { status: 'ready', fraction: 1, track })
    } catch (error) {
      if (get().items.some((entry) => entry.id === id && entry.status === 'stopping')) {
        discard(id)
      } else {
        update(id, { status: 'failed', error: error instanceof Error ? error.message : t.error })
      }
    } finally {
      pump()
    }
  }

  function pump() {
    const previous = get().items
    const items = publishReady(previous)

    if (items !== previous) {
      set({ items })
    }

    for (const item of nextDownloads(items)) {
      update(item.id, { status: 'running' })
      void run(item)
    }
  }

  function enqueue(links: string[]) {
    const seen = new Set(get().items.map((item) => item.link))
    const added = [...new Set(links)].filter((link) => !seen.has(link)).map(waiting)
    set(({ items }) => ({ items: [...items, ...added] }))
    pump()
  }

  function cancel(id: string) {
    const item = get().items.find((entry) => entry.id === id)

    if (item?.status === 'running') {
      update(id, { status: 'stopping' })
      desktop.cancelDownload(id)
    } else if (item?.status === 'waiting' || item?.status === 'failed') {
      discard(id)
      pump()
    }
  }

  function retry(id: string) {
    const item = get().items.find((entry) => entry.id === id)

    if (item?.status === 'failed') {
      discard(id)
      enqueue([item.link])
    }
  }

  return {
    items: [],
    enqueue,
    cancel,
    retry,
  }
})
