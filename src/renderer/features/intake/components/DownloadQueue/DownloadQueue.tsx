import { ChevronDown, CloudDownload, RotateCw, X } from 'lucide-react'

import { t } from '@/shared/i18n'
import { Button } from '@/shared/ui'

import { useDownloadQueue } from '../../hooks'
import { Caption, Drawer, Items, Row } from './DownloadQueueStyles'

export function DownloadQueue() {
  const downloads = useDownloadQueue()

  if (!downloads.length) {
    return null
  }

  return (
    <Drawer open>
      <summary>
        <CloudDownload />
        <strong role="status">
          {t.downloads} · {downloads.length}
        </strong>
        <ChevronDown />
      </summary>
      <Items aria-label={t.downloads}>
        {downloads.map((item) => (
          <Row
            key={item.id}
            data-status={item.status}
          >
            <strong title={item.label}>{item.label}</strong>
            {item.status === 'running' && (
              <progress
                max={1}
                value={item.progress}
                aria-label={item.label}
              />
            )}
            <Caption title={item.description}>{item.description}</Caption>
            {item.canRetry && (
              <Button
                size="sm"
                variant="ghost"
                onClick={item.handleRetry}
              >
                <RotateCw />
                {t.retry}
              </Button>
            )}
            {item.canDismiss && (
              <Button
                size="sm"
                variant="ghost"
                iconOnly
                aria-label={item.cancelLabel}
                title={item.cancelLabel}
                onClick={item.handleCancel}
              >
                <X />
              </Button>
            )}
          </Row>
        ))}
      </Items>
    </Drawer>
  )
}
