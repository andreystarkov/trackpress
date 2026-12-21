import { useEffect } from 'react'

import { useLibrary } from '@/entities/library'
import { useBusy } from '@/shared/tasks'

function ignoreShortcut(event: KeyboardEvent) {
  if (
    event.defaultPrevented ||
    event.isComposing ||
    event.altKey ||
    !(event.metaKey || event.ctrlKey)
  ) {
    return true
  }

  if (
    event.target instanceof HTMLElement &&
    (event.target.matches('input,textarea') || event.target.isContentEditable)
  ) {
    return true
  }

  return Boolean(document.querySelector('dialog[open]'))
}

function historyShortcut(event: KeyboardEvent) {
  if (ignoreShortcut(event)) {
    return
  }

  const { undo, redo } = useLibrary.getState()

  if (event.code === 'KeyZ') {
    event.preventDefault()
    const run = event.shiftKey ? redo : undo
    run()
  } else if (event.ctrlKey && event.code === 'KeyY') {
    event.preventDefault()
    redo()
  }
}

export function useHistory() {
  const locked = useBusy('editing')
  const undo = useLibrary((state) => state.undo)
  const redo = useLibrary((state) => state.redo)
  const canUndo = useLibrary((state) => state.past.length > 0)
  const canRedo = useLibrary((state) => state.future.length > 0)

  useEffect(() => {
    if (locked) {
      return
    }

    window.addEventListener('keydown', historyShortcut)

    return () => window.removeEventListener('keydown', historyShortcut)
  }, [locked])

  return {
    undo,
    redo,
    canUndo: !locked && canUndo,
    canRedo: !locked && canRedo,
  }
}
