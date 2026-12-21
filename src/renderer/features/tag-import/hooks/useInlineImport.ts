import { useState, type ChangeEvent, type FormEvent } from 'react'

import { useBusy } from '@/shared/tasks'

import { useTagImport } from './useTagImport'

export function useInlineImport() {
  const [link, setLink] = useState('')
  const busy = useBusy()
  const run = useTagImport()
  const url = link.trim()
  const canSubmit = !busy && url.length > 0

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    setLink(event.target.value)
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()

    if (canSubmit) {
      void run([url])
    }
  }

  return {
    link,
    busy,
    canSubmit,
    handleChange,
    handleSubmit,
  }
}
