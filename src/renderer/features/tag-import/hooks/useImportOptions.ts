import { useState } from 'react'

import { desktop } from '@/shared/api'
import { t } from '@/shared/i18n'
import { useBusy, useTasks } from '@/shared/tasks'

import { initialFields } from '../model/constants'
import type { FieldName } from '../model/types'
import { useImportShortcut } from './useImportShortcut'
import { useImportSources } from './useImportSources'
import { useTagImport } from './useTagImport'

export function useImportOptions() {
  const [open, setOpen] = useState(false)
  const [fields, setFields] = useState(initialFields)
  const selection = useImportSources(open)
  const busy = useBusy()
  const job = useTasks((state) => (open ? state.job : null))
  const notice = useTasks((state) => (open ? state.notice : null))
  const notify = useTasks((state) => state.notify)
  const run = useTagImport()
  const enabled = !busy && selection.pairs.length > 0 && Object.values(fields).some(Boolean)

  function show() {
    notify(null)
    setOpen(true)
  }

  function close() {
    setOpen(false)
  }

  function toggle(field: FieldName) {
    return () => setFields((previous) => ({ ...previous, [field]: !previous[field] }))
  }

  function apply() {
    if (!enabled) {
      return
    }

    void run(selection.sources, fields)
      .then((completed) => {
        if (completed && useTasks.getState().notice?.kind === 'success') {
          close()
        }
      })
      .catch((error: unknown) =>
        notify({ kind: 'error', message: error instanceof Error ? error.message : t.error }),
      )
  }

  function cancel() {
    useTasks.getState().stop()
    desktop.cancel()
  }

  useImportShortcut(busy, show)

  return {
    ...selection,
    open,
    fields,
    job,
    busy,
    enabled,
    notice,
    show,
    close,
    toggle,
    apply,
    cancel,
  }
}
