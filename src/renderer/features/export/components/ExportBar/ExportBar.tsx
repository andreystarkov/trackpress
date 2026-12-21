import { ArrowUpFromLine, FolderOpen, GripVertical, ShieldCheck } from 'lucide-react'

import { t } from '@/shared/i18n'
import { Button } from '@/shared/ui'

import { useExport } from '../../hooks/useExport'
import { Actions, Bar, Handle, Originals, Ready } from './ExportBarStyles'

export function ExportBar() {
  const { count, selected, ready, busy, exportAll, exportSelection, drag, reveal } = useExport()

  return (
    <Bar>
      {ready.length ? (
        <Ready>
          <Handle
            type="button"
            disabled={busy}
            draggable={!busy}
            title={ready[0].name}
            aria-label={t.drag}
            onDragStart={drag}
            onClick={reveal}
          >
            <GripVertical />
            <span>
              <strong>
                {t.ready} · {ready.length}
              </strong>
              <small>{t.drag}</small>
            </span>
          </Handle>
          <Button
            iconOnly
            title={t.reveal}
            aria-label={t.reveal}
            disabled={busy}
            onClick={reveal}
          >
            <FolderOpen />
          </Button>
        </Ready>
      ) : (
        <Originals>
          <ShieldCheck />
          {t.local}
        </Originals>
      )}
      <Actions>
        {selected < count && (
          <Button
            disabled={busy}
            onClick={exportSelection}
          >
            {t.exportSelected} ({selected})
          </Button>
        )}
        <Button
          variant="primary"
          disabled={busy}
          onClick={exportAll}
        >
          <ArrowUpFromLine />
          {count === 1 ? t.export : `${t.all} (${count})`}
        </Button>
      </Actions>
    </Bar>
  )
}
