import { useShallow } from 'zustand/react/shallow'

import { selectActive } from '../model/selectors'
import { useLibrary } from '../model/store'

export function useSelection() {
  return useLibrary(useShallow(selectActive))
}
