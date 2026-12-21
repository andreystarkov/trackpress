import { Trash2 } from 'lucide-react'

import { t } from '@/shared/i18n'
import { Button } from '@/shared/ui'
import { Modal } from '@/shared/ui/Modal'

import { useQueue } from '../../hooks/useQueue'
import { QueueRow } from '../QueueRow'
import { Count, Footer, Header, Heading, List, Note, Selected, Sidebar } from './QueueStyles'

export function Queue() {
  const {
    order,
    busy,
    selected,
    first,
    removal,
    listRef,
    handleClick,
    handleKeyDown,
    selectAll,
    canSelectAll,
    canRemove,
  } = useQueue()

  return (
    <Sidebar aria-label={t.tracks}>
      <Header>
        <Heading>
          {t.tracks} <Count>{order.length}</Count>
        </Heading>
        <Button
          variant="ghost"
          size="sm"
          disabled={!canSelectAll}
          onClick={selectAll}
        >
          {t.selectAll}
        </Button>
      </Header>
      <List
        ref={listRef}
        role="listbox"
        aria-label={t.tracks}
        aria-multiselectable
        aria-disabled={busy}
        aria-description={t.selectHint}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
      >
        {order.map((id, index) => (
          <QueueRow
            key={id}
            id={id}
            index={index}
            selected={selected.has(id)}
            focusable={id === first}
          />
        ))}
      </List>
      <Footer>
        <Selected aria-live="polite">
          {t.selected} {selected.size}
        </Selected>
        <Button
          variant="ghost"
          size="sm"
          disabled={!canRemove}
          onClick={removal.requestRemoval}
        >
          <Trash2 aria-hidden />
          {t.remove}
        </Button>
      </Footer>
      <RemovalDialog
        removal={removal}
        busy={busy}
      />
    </Sidebar>
  )
}

function RemovalDialog({ removal, busy }: Pick<ReturnType<typeof useQueue>, 'removal' | 'busy'>) {
  if (removal.pending.length === 0) {
    return null
  }

  return (
    <Modal
      title={t.removeTitle}
      locked={busy}
      footer={
        <>
          <Button
            disabled={busy}
            onClick={removal.dismiss}
          >
            {t.cancel}
          </Button>
          <Button
            variant="danger"
            disabled={busy}
            onClick={removal.confirm}
          >
            {t.removeAction} ({removal.pending.length})
          </Button>
        </>
      }
      onClose={removal.dismiss}
    >
      <Note>{t.removeNote}</Note>
    </Modal>
  )
}
