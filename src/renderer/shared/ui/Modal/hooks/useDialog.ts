import { useEffect, useId, useRef, type SyntheticEvent } from 'react'

import type { ModalProps } from '../types'

export function useDialog({ onClose, locked }: ModalProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const id = useId()
  useEffect(() => {
    const element = dialog.current
    element?.showModal()

    return () => element?.close()
  }, [])

  function dismiss(event: SyntheticEvent) {
    event.preventDefault()

    if (!locked) {
      onClose()
    }
  }

  return { dialog, id, dismiss }
}
