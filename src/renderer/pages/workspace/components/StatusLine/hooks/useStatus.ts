import { desktop } from '@/shared/api'
import { useTasks } from '@/shared/tasks'

export function useStatus() {
  const job = useTasks((state) => state.job)
  const notice = useTasks((state) => state.notice)

  function cancel() {
    useTasks.getState().stop()
    desktop.cancel()
  }

  function dismiss() {
    useTasks.getState().notify(null)
  }

  const progress = job ? (job.index + job.fraction) / job.total : 0
  const role = notice?.kind === 'error' ? 'alert' : 'status'
  const details = Array.from(new Set(notice?.details))

  return {
    notice,
    job,
    fraction: progress || undefined,
    dismiss,
    cancel,
    role,
    details,
  }
}
