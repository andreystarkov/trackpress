import { useCallback, useState, type MouseEvent } from 'react'

import { duration, useLibrary } from '@/entities/library'
import { useBusy } from '@/shared/tasks'

function focusTitle() {
  document.querySelector<HTMLInputElement>('input[name="title"]')?.focus()
}

export function usePreview() {
  const [expanded, setExpanded] = useState(false)
  const order = useLibrary((state) => state.order)
  const total = useLibrary(({ order, tracks }) =>
    order.reduce((sum, id) => sum + tracks[id].duration, 0),
  )
  const select = useLibrary((state) => state.select)
  const locked = useBusy('editing')

  function open() {
    setExpanded(true)
  }

  function close() {
    setExpanded(false)
  }

  const editTrack = useCallback(
    (event: MouseEvent<HTMLButtonElement>) => {
      const id = event.currentTarget.dataset.previewTrack

      if (locked || !id) {
        return
      }

      select(id)
      setExpanded(false)
      queueMicrotask(focusTitle)
    },
    [locked, select],
  )

  return {
    order,
    summary: `${order.length} · ${duration(total)}`,
    expanded,
    open,
    close,
    editTrack,
    locked,
  }
}
