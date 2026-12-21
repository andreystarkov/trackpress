import { Upload } from 'lucide-react'

import { ExportBar } from '@/features/export'
import { Welcome } from '@/features/intake'
import { Queue } from '@/features/queue'
import { t } from '@/shared/i18n'

import { Editor } from '../Editor'
import { StatusLine } from '../StatusLine'
import { Toolbar, type ThemeProps } from '../Toolbar'
import { useWorkspace } from './hooks/useWorkspace'
import { Columns, DropZone, Frame } from './WorkspaceStyles'

export function Workspace(props: ThemeProps) {
  const { add, busy, dragging, dropProps, loaded } = useWorkspace()

  return (
    <Frame {...dropProps}>
      <Toolbar
        {...props}
        add={add}
        busy={busy}
        loaded={loaded}
      />
      {loaded ? (
        <Columns>
          <Queue />
          <Editor />
        </Columns>
      ) : (
        <Welcome
          add={add}
          busy={busy}
          dragging={dragging}
        />
      )}
      <StatusLine />
      {loaded && <ExportBar />}
      {dragging && loaded && (
        <DropZone>
          <Upload />
          {t.dropHere}
        </DropZone>
      )}
    </Frame>
  )
}
