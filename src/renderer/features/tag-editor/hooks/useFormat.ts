import type { Format } from '@contracts'
import { useLibrary, useSelection } from '@/entities/library'
import { useBusy } from '@/shared/tasks'

import { formatDetails } from '../model/utils'

export function useFormat() {
  const tracks = useSelection()
  const busy = useBusy('editing')
  const ids = useLibrary((state) => state.selected)
  const edit = useLibrary((state) => state.edit)

  function choose(format: Format) {
    return () => edit(ids, { format })
  }

  return { ...formatDetails(tracks), choose, busy }
}
