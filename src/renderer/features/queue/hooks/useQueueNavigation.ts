import { useEffect, useRef, type KeyboardEvent, type MouseEvent } from 'react'

import { useLibrary } from '@/entities/library'

import { moveShortcut } from '../model/reorder'
import { navigate, selectionMode } from '../model/utils'

function isSelectAll(event: KeyboardEvent) {
  return (
    (event.ctrlKey || event.metaKey) && (event.code === 'KeyA' || event.key.toLowerCase() === 'a')
  )
}

function handleShortcut(event: KeyboardEvent, action: () => void) {
  event.preventDefault()

  if (!event.repeat) {
    action()
  }
}

function focusTrack(list: HTMLOListElement, index: number) {
  const next = list.children.item(index)

  if (next instanceof HTMLElement) {
    next.focus()
  }
}

function trackIdFrom(target: EventTarget) {
  return target instanceof HTMLElement ? target.dataset.track : undefined
}

export function useQueueNavigation(order: string[], busy: boolean, requestRemoval: () => void) {
  const list = useRef<HTMLOListElement>(null)
  const select = useLibrary((state) => state.select)
  const selectAll = useLibrary((state) => state.selectAll)
  const single = useLibrary((state) => (state.selected.length === 1 ? state.selected[0] : null))

  const revealSelection = () => {
    const state = useLibrary.getState()
    const index = state.order.indexOf(state.selected[0])
    list.current?.children.item(index)?.scrollIntoView({ block: 'nearest' })
  }

  useEffect(() => {
    revealSelection()
  }, [order, single])

  const onClick = (event: MouseEvent<HTMLOListElement>) => {
    if (busy || !(event.target instanceof Element)) {
      return
    }

    const row = event.target.closest<HTMLElement>('[data-track]')
    const id = row?.dataset.track

    if (!row || !id) {
      return
    }

    row.focus({ preventScroll: true })
    select(id, selectionMode(event, Boolean(event.target.closest('[data-toggle]'))))
  }

  const onKeyDown = (event: KeyboardEvent<HTMLOListElement>) => {
    const id = trackIdFrom(event.target)

    if (busy || !id) {
      return
    }

    if (moveShortcut(event, id)) {
      return
    }

    if (isSelectAll(event)) {
      event.preventDefault()
      selectAll()

      return
    }

    if (['Delete', 'Backspace'].includes(event.key)) {
      handleShortcut(event, requestRemoval)

      return
    }

    if (event.key === ' ' || event.key === 'Enter') {
      handleShortcut(event, () => select(id, selectionMode(event, event.key === ' ')))

      return
    }

    const index = navigate(event.key, order.indexOf(id), order.length - 1)

    if (index !== null) {
      event.preventDefault()
      focusTrack(event.currentTarget, index)
      select(order[index], event.shiftKey ? 'range' : 'single')
    }
  }

  return {
    list,
    onClick,
    onKeyDown,
    selectAll,
  }
}
