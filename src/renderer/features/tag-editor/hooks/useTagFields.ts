import { useRef, type ChangeEvent } from 'react'

import type { Tags } from '@contracts'
import { common, useLibrary, useSelection } from '@/entities/library'
import { desktop } from '@/shared/api'
import { t } from '@/shared/i18n'
import { useBusy, useTask, useTasks } from '@/shared/tasks'

import { buildFields } from '../model/utils'

export function useTagFields() {
  const tracks = useSelection()
  const session = useRef<symbol | undefined>(undefined)
  const ids = useLibrary((state) => state.selected)
  const edit = useLibrary((state) => state.edit)
  const notify = useTasks((state) => state.notify)
  const busy = useBusy()
  const editingLocked = useBusy('editing')
  const cover = common(tracks, (track) => track.cover)
  const coverLabel = cover === null ? t.addCover : t.changeCover
  const fields = buildFields(tracks)
  const replace = useTask(t.reading, async () => {
    const image = await desktop.chooseCover()

    if (image) {
      edit(ids, { cover: image })
    }
  })

  function beginEdit() {
    session.current = Symbol()
  }

  function change(key: keyof Tags) {
    return (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      edit(ids, { tags: { [key]: event.target.value } }, session.current)
      notify(null)
    }
  }

  function clearCover() {
    edit(ids, { cover: null })
    notify(null)
  }

  function chooseCover() {
    void replace()
  }

  return {
    fields,
    beginEdit,
    cover,
    coverLabel,
    busy,
    editingLocked,
    change,
    clearCover,
    chooseCover,
  }
}
