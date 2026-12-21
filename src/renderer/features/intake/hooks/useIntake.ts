import { useEffect, useEffectEvent, useState, type DragEvent } from 'react'

import { useLibrary } from '@/entities/library'
import { desktop } from '@/shared/api'
import { t } from '@/shared/i18n'
import { useBusy, useTask } from '@/shared/tasks'

export function useIntake() {
  const [dragging, setDragging] = useState(false)
  const busy = useBusy()
  const run = useTask(t.reading, async ({ notify }, files?: File[]) => {
    const { append, edit, selected } = useLibrary.getState()
    const result = await (files ? desktop.drop(files) : desktop.chooseTracks())

    if (typeof result === 'string') {
      if (!selected.length) {
        throw new Error(t.noTracks)
      }

      edit(selected, { cover: result })

      return
    }

    append(result.tracks)

    if (result.errors.length) {
      notify({ kind: 'error', message: result.errors[0], details: result.errors.slice(1) })
    }
  })

  function add() {
    void run()
  }

  const open = useEffectEvent(() => {
    if (!document.querySelector('dialog[open]')) {
      add()
    }
  })
  useEffect(() => desktop.onAdd(open), [])

  function onDragOver(event: DragEvent) {
    if (!event.dataTransfer.types.includes('Files')) {
      return
    }

    event.preventDefault()

    if (busy || document.querySelector('dialog[open]')) {
      return
    }

    event.dataTransfer.dropEffect = 'copy'
    setDragging(true)
  }

  function onDragLeave(event: DragEvent) {
    if (
      !(event.relatedTarget instanceof Node) ||
      !event.currentTarget.contains(event.relatedTarget)
    ) {
      setDragging(false)
    }
  }

  function onDrop(event: DragEvent) {
    if (!event.dataTransfer.types.includes('Files')) {
      return
    }

    event.preventDefault()
    setDragging(false)

    if (document.querySelector('dialog[open]')) {
      return
    }

    const files = Array.from(event.dataTransfer.files)

    if (files.length && !busy) {
      void run(files)
    }
  }

  return {
    add,
    dragging,
    busy,
    dropProps: { onDragOver, onDragLeave, onDrop },
  }
}
