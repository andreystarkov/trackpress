import { useState } from 'react'

import { useLibrary } from '@/entities/library'
import { desktop } from '@/shared/api'
import { t } from '@/shared/i18n'
import { useBusy, useTask } from '@/shared/tasks'

export function useQueueRemoval() {
  const [pending, setPending] = useState<string[]>([])
  const remove = useLibrary((state) => state.remove)
  const busy = useBusy()

  function requestRemoval() {
    if (!busy) {
      setPending(useLibrary.getState().selected)
    }
  }

  const dismiss = () => setPending([])
  const run = useTask(t.remove, async () => {
    await desktop.remove(pending)
    remove(pending)
  })

  function confirm() {
    void run().then(dismiss)
  }

  return {
    busy,
    pending,
    requestRemoval,
    dismiss,
    confirm,
  }
}
