import type { TaskState } from './types'

export function updateJob(state: TaskState, patch: Partial<NonNullable<TaskState['job']>>) {
  if (!state.job) {
    return state
  }

  return { job: { ...state.job, ...patch } }
}
