import type { KeyboardEvent } from 'react'

import { useLibrary } from '@/entities/library'

export function movingTracks(id: string) {
  const { selected, order } = useLibrary.getState()

  return selected.includes(id) && selected.length < order.length ? selected : [id]
}

function restoreRowFocus(row: EventTarget) {
  if (row instanceof HTMLElement && document.activeElement === document.body && row.isConnected) {
    row.focus()
  }
}

export function moveShortcut(event: KeyboardEvent, id: string) {
  if (!(event.metaKey || event.ctrlKey) || !['ArrowUp', 'ArrowDown'].includes(event.key)) {
    return false
  }

  event.preventDefault()
  const { order, move } = useLibrary.getState()
  const ids = movingTracks(id)
  const up = event.key === 'ArrowUp'
  const edge = up ? ids[0] : ids[ids.length - 1]
  const slot = order.indexOf(edge) + (up ? -1 : 2)

  if (slot >= 0 && slot <= order.length) {
    move(ids, slot)
    queueMicrotask(() => restoreRowFocus(event.target))
  }

  return true
}
