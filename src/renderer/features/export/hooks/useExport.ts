import type { DragEvent } from 'react'
import { useShallow } from 'zustand/react/shallow'

import { selectReady, useLibrary } from '@/entities/library'
import { desktop } from '@/shared/api'
import { t } from '@/shared/i18n'
import { useBusy, useTask } from '@/shared/tasks'

import { exportBatch } from '../model/exportBatch'

export function useExport() {
  const order = useLibrary((state) => state.order)
  const selected = useLibrary((state) => state.selected)
  const ready = useLibrary(useShallow(selectReady))
  const busy = useBusy()
  const run = useTask(t.exporting, exportBatch)
  const show = useTask(t.reveal, (_, id: string) => desktop.reveal(id))

  function exportAll() {
    void run(order)
  }

  function exportSelection() {
    void run(selected)
  }

  function drag(event: DragEvent) {
    event.preventDefault()

    if (!busy) {
      desktop.drag(ready.map((output) => output.id))
    }
  }

  function reveal() {
    if (ready.length) {
      void show(ready[0].id)
    }
  }

  return {
    busy,
    count: order.length,
    selected: selected.length,
    ready,
    exportAll,
    exportSelection,
    drag,
    reveal,
  }
}
