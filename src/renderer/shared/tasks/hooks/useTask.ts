import { useMutation } from '@tanstack/react-query'

import { desktop } from '@/shared/api'
import { t } from '@/shared/i18n'

import { useTasks } from '../model/store'
import type { TaskContext, TaskMode } from '../model/types'

function cancelled() {
  return !!useTasks.getState().job?.stopping
}

export function useTask<Args extends unknown[]>(
  label: string,
  action: (context: TaskContext, ...args: Args) => Promise<void>,
  mode: TaskMode = 'exclusive',
) {
  const { mutateAsync } = useMutation({
    mutationFn: async (args: Args) => {
      const { step, notify } = useTasks.getState()

      if (!cancelled()) {
        await action({ cancelled, step, notify }, ...args)
      }
    },
    networkMode: 'always',
    retry: false,
    gcTime: 0,
  })

  return async (...args: Args) => {
    const state = useTasks.getState()

    if (state.job) {
      return false
    }

    state.start(label, mode)
    const unsubscribe = desktop.onProgress(({ fraction }) => state.progress(fraction))

    try {
      await mutateAsync(args)

      return !cancelled()
    } catch (error) {
      if (!cancelled()) {
        state.notify({ kind: 'error', message: error instanceof Error ? error.message : t.error })
      }

      return false
    } finally {
      unsubscribe()

      if (cancelled()) {
        state.notify({ kind: 'info', message: t.interrupted })
      }

      state.end()
    }
  }
}
