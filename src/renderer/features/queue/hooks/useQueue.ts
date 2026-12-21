import { useMemo } from 'react'

import { useLibrary } from '@/entities/library'
import { useBusy } from '@/shared/tasks'

import { useQueueNavigation } from './useQueueNavigation'
import { useQueueRemoval } from './useQueueRemoval'
import { useQueueReorder } from './useQueueReorder'

export function useQueue() {
  const editingLocked = useBusy('editing')
  const order = useLibrary((state) => state.order)
  const ids = useLibrary((state) => state.selected)
  const selected = useMemo(() => new Set(ids), [ids])
  const removal = useQueueRemoval()
  const drag = useQueueReorder(editingLocked)
  const {
    list: listRef,
    onClick: handleClick,
    onKeyDown: handleKeyDown,
    selectAll,
  } = useQueueNavigation(order, editingLocked, removal.requestRemoval)
  const canSelectAll = !editingLocked && selected.size !== order.length
  const canRemove = !removal.busy && selected.size > 0

  return {
    editingLocked,
    order,
    selected,
    first: ids[0],
    removal,
    listRef,
    events: { ...drag, onClick: handleClick, onKeyDown: handleKeyDown },
    selectAll,
    canSelectAll,
    canRemove,
  }
}
