import { t } from '@/shared/i18n'

import { useDownloads } from '../model/downloads'
import type { DownloadItem } from '../model/types'

function describe(item: DownloadItem) {
  switch (item.status) {
    case 'running':
      return `${Math.floor(item.fraction * 100)}%`
    case 'ready':
      return t.awaitingOrder
    case 'waiting':
      return t.waiting
    case 'failed':
      return item.error ?? t.error
    case 'stopping':
      return t.stopping
  }
}

export function useDownloadQueue() {
  const items = useDownloads((state) => state.items)
  const cancel = useDownloads((state) => state.cancel)
  const retry = useDownloads((state) => state.retry)

  return items.map((item) => ({
    ...item,
    description: describe(item),
    progress: item.fraction || undefined,
    cancelLabel: item.status === 'failed' ? t.close : t.cancel,
    canRetry: item.status === 'failed',
    canDismiss: item.status !== 'ready' && item.status !== 'stopping',
    handleCancel: () => cancel(item.id),
    handleRetry: () => retry(item.id),
  }))
}
