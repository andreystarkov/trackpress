import { useMemo } from 'react'

import { useLibrary } from '@/entities/library'
import { useBusy } from '@/shared/tasks'

import { useQueueNavigation } from './useQueueNavigation'
import { useQueueRemoval } from './useQueueRemoval'

export function useQueue() {
  const busy = useBusy()
  const order = useLibrary((state) => state.order)
  const ids = useLibrary((state) => state.selected)
  const selected = useMemo(() => new Set(ids), [ids])
  const removal = useQueueRemoval()
  const {
    list: listRef,
    onClick: handleClick,
    onKeyDown: handleKeyDown,
    selectAll,
  } = useQueueNavigation(order, busy, removal.requestRemoval)
  const canSelectAll = !busy && selected.size !== order.length
  const canRemove = !busy && selected.size > 0

  return {
    busy,
    order,
    selected,
    first: ids[0],
    removal,
    listRef,
    handleClick,
    handleKeyDown,
    selectAll,
    canSelectAll,
    canRemove,
  }
}
