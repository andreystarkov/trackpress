import { useTasks } from '../model/store'

export function useBusy() {
  return useTasks((state) => Boolean(state.job))
}
