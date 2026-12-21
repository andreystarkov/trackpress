import { useTasks } from '../model/store'

export function useBusy(scope: 'task' | 'editing' = 'task') {
  return useTasks(({ job }) => (scope === 'editing' ? job?.mode === 'exclusive' : !!job))
}
