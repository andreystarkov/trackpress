import { useState, type ChangeEvent, type FormEvent } from 'react'

import { useLibrary } from '@/entities/library'
import { desktop } from '@/shared/api'
import { t } from '@/shared/i18n'
import { useBusy, useTask } from '@/shared/tasks'

export function useDownload(onSubmit?: () => void) {
  const [link, setLink] = useState('')
  const isBusy = useBusy()
  const url = link.trim()
  const canSubmit = !isBusy && url.length > 0

  const download = useTask(
    t.downloading,
    async (_, url: string) => {
      const track = await desktop.download(url)
      useLibrary.getState().append([track], 'preserve')
      setLink('')
    },
    'background',
  )

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    setLink(event.target.value)
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()

    if (!canSubmit) {
      return
    }

    void download(url)
    onSubmit?.()
  }

  return {
    link,
    isBusy,
    canSubmit,
    handleChange,
    handleSubmit,
  }
}
