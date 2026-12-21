import { useState, type ChangeEvent } from 'react'
import { useShallow } from 'zustand/react/shallow'

import type { Donor } from '@contracts'
import { selectActive, useLibrary, type Entry } from '@/entities/library'
import { desktop } from '@/shared/api'
import { t } from '@/shared/i18n'
import { useTask, useTasks } from '@/shared/tasks'

import { sourceTypes } from '../model/constants'
import type { SourceType } from '../model/types'
import { matches, splitLinks } from '../model/utils'

function pairSources(selected: Entry[], sources: (string | Donor)[]) {
  if (!matches(sources.length, selected.length)) {
    return []
  }

  return selected.map(({ id, name }, index) => {
    const source = sources.length === 1 ? sources[0] : sources[index]

    return { id, name, source: typeof source === 'string' ? source : source.name }
  })
}

export function useImportSources(open: boolean) {
  const [mode, setMode] = useState<SourceType>('links')
  const [input, setInput] = useState('')
  const [donors, setDonors] = useState<Donor[]>([])
  const selected = useLibrary(useShallow((state) => (open ? selectActive(state) : [])))
  const notify = useTasks((state) => state.notify)
  const pick = useTask(t.reading, async () => {
    const result = await desktop.chooseDonors()

    if (result.length > 0) {
      setDonors(result)
    }
  })

  function choose() {
    void pick()
  }

  function switchTo(type: SourceType) {
    return () => {
      setMode(type)
      notify(null)
    }
  }

  function change(event: ChangeEvent<HTMLTextAreaElement>) {
    setInput(event.target.value)
    notify(null)
  }

  const links = open && mode === 'links' ? splitLinks(input) : []
  const sources = mode === 'links' ? links : donors
  const pairs = pairSources(selected, sources)
  const tabs = sourceTypes.map(
    (type) =>
      ({
        type,
        active: mode === type,
        variant: mode === type ? 'secondary' : 'ghost',
        select: switchTo(type),
      }) as const,
  )

  return {
    mode,
    input,
    donors,
    tabs,
    sources,
    pairs,
    mismatch: sources.length > 0 && pairs.length === 0,
    choose,
    change,
  }
}
