import { useRef, type DragEvent } from 'react'

import { useLibrary } from '@/entities/library'

import { movingTracks } from '../model/reorder'

function rowFrom(target: EventTarget) {
  return target instanceof Element ? target.closest<HTMLElement>('[data-track]') : null
}

function nearestRow(list: HTMLOListElement, y: number) {
  for (const row of list.children) {
    if (row instanceof HTMLElement && row.getBoundingClientRect().bottom >= y) {
      return row
    }
  }

  return rowFrom(list.lastElementChild ?? list)
}

function findSlot(event: DragEvent<HTMLOListElement>) {
  const row = rowFrom(event.target) ?? nearestRow(event.currentTarget, event.clientY)

  if (!row) {
    return
  }

  const bounds = row.getBoundingClientRect()
  const after = event.clientY > bounds.top + bounds.height / 2

  return { row, after }
}

export function useQueueReorder(locked: boolean) {
  const moving = useRef<string[]>([])
  const marker = useRef<HTMLElement | null>(null)

  function clearMarker() {
    if (marker.current) {
      delete marker.current.dataset.insert
      marker.current = null
    }
  }

  function onDragEnd() {
    moving.current = []
    clearMarker()
  }

  function onDragStart(event: DragEvent<HTMLOListElement>) {
    const id = rowFrom(event.target)?.dataset.track

    if (locked || !id) {
      event.preventDefault()

      return
    }

    moving.current = movingTracks(id)
    event.dataTransfer.effectAllowed = 'move'
    event.dataTransfer.setData('application/x-trackpress-track', id)
  }

  function onDragOver(event: DragEvent<HTMLOListElement>) {
    if (locked || !moving.current.length) {
      return
    }

    const slot = findSlot(event)

    if (!slot) {
      return
    }

    event.preventDefault()
    event.dataTransfer.dropEffect = 'move'
    clearMarker()
    marker.current = slot.row
    slot.row.dataset.insert = slot.after ? 'after' : 'before'
  }

  function onDrop(event: DragEvent<HTMLOListElement>) {
    if (!moving.current.length) {
      return
    }

    event.preventDefault()
    const slot = findSlot(event)
    const { order, move } = useLibrary.getState()
    const id = slot?.row.dataset.track

    if (!locked && slot && id && order.includes(id)) {
      move(moving.current, order.indexOf(id) + Number(slot.after))
    }

    onDragEnd()
  }

  return {
    onDragStart,
    onDragOver,
    onDragEnd,
    onDrop,
    onDragLeave: clearMarker,
  }
}
