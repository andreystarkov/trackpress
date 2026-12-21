import { CloudDownload, Plus } from 'lucide-react'

import { DownloadForm } from '@/features/intake'
import { t } from '@/shared/i18n'
import { BrandMark, Button } from '@/shared/ui'
import { Modal } from '@/shared/ui/Modal'

import { choices } from './constants'
import { useToolbar } from './hooks/useToolbar'
import { Brand, Group, Header, Line, Mode, Toggle } from './ToolbarStyles'
import type { ToolbarProps } from './types'

export function Toolbar(props: ToolbarProps) {
  const { mac, dialog, change, open, close } = useToolbar(props)

  return (
    <Header data-mac={mac}>
      <Brand>
        <BrandMark />
        Preparator
      </Brand>
      <Group>
        <Toggle
          role="group"
          aria-label={t.theme}
        >
          {choices.map(([value, Icon]) => (
            <Mode
              key={value}
              title={t[value]}
              aria-label={t[value]}
              aria-pressed={props.appearance === value}
              type="button"
              onClick={change(value)}
            >
              <Icon />
            </Mode>
          ))}
        </Toggle>
        {props.loaded && (
          <>
            <Line />
            <Button
              size="sm"
              iconOnly
              title={t.addLink}
              aria-label={t.addLink}
              disabled={props.busy}
              onClick={open}
            >
              <CloudDownload />
            </Button>
            <Button
              size="sm"
              disabled={props.busy}
              onClick={props.add}
            >
              <Plus />
              {t.add}
            </Button>
          </>
        )}
      </Group>
      {dialog && (
        <Modal
          title={t.fromSoundCloud}
          locked={props.busy}
          onClose={close}
        >
          <DownloadForm onSubmit={close} />
        </Modal>
      )}
    </Header>
  )
}
