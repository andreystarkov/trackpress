import { CloudDownload, Plus, Redo2, Undo2 } from 'lucide-react'

import { t } from '@/shared/i18n'
import { BrandMark, Button, Modal } from '@/shared/ui'
import { DownloadForm } from 'feature/intake'

import { choices } from './constants'
import { useHistory, useToolbar } from './hooks'
import { Brand, Group, Header, Line, Mode, Toggle } from './ToolbarStyles'
import type { ToolbarProps } from './types'

function HistoryControls() {
  const { undo, redo, canUndo, canRedo } = useHistory()

  return (
    <>
      <Button
        size="sm"
        variant="ghost"
        iconOnly
        title={t.undo}
        aria-label={t.undo}
        disabled={!canUndo}
        onClick={undo}
      >
        <Undo2 />
      </Button>
      <Button
        size="sm"
        variant="ghost"
        iconOnly
        title={t.redo}
        aria-label={t.redo}
        disabled={!canRedo}
        onClick={redo}
      >
        <Redo2 />
      </Button>
    </>
  )
}

export function Toolbar(props: ToolbarProps) {
  const { mac, dialog, change, open, close } = useToolbar(props)

  return (
    <Header data-mac={mac}>
      <Brand>
        <BrandMark />
        Trackpress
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
            <HistoryControls />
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
