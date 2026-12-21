import type { DownloadRequest, Track } from '@contracts'

export type DownloadItem = DownloadRequest & {
  label: string
  status: 'waiting' | 'running' | 'stopping' | 'failed' | 'ready'
  fraction: number
  error?: string
  track?: Track
}

export type DownloadState = {
  items: DownloadItem[]
  enqueue: (links: string[]) => void
  cancel: (id: string) => void
  retry: (id: string) => void
}
