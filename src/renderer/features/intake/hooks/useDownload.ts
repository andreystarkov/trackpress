import { useState, type ChangeEvent, type FormEvent, type KeyboardEvent } from 'react'

import { useTasks } from '@/shared/tasks'

import { useDownloads } from '../model/downloads'
import { downloadLinks } from '../model/links'

export function useDownload(onSubmit?: () => void) {
  const [link, setLink] = useState('')
  const enqueue = useDownloads((state) => state.enqueue)
  const links = downloadLinks(link)
  const count = links.length
  const rows = Math.min(4, link.split('\n').length)

  function handleChange(event: ChangeEvent<HTMLTextAreaElement>) {
    setLink(event.target.value)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault()
      event.currentTarget.form?.requestSubmit()
    }
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()

    if (!count) {
      return
    }

    useTasks.getState().notify(null)
    enqueue(links)
    setLink('')
    onSubmit?.()
  }

  return {
    link,
    count,
    rows,
    handleChange,
    handleKeyDown,
    handleSubmit,
  }
}
