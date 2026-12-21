import { Upload } from 'lucide-react'

import { t } from '@/shared/i18n'
import { ExportBar } from 'feature/export'
import { DownloadQueue, Welcome } from 'feature/intake'
import { Queue } from 'feature/queue'

import { Editor } from '../Editor'
import { StatusLine } from '../StatusLine'
import { Toolbar, type ThemeProps } from '../Toolbar'
import { useWorkspace } from './hooks'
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
      <DownloadQueue />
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
