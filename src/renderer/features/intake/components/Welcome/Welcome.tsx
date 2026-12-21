import { FolderOpen, ShieldCheck } from 'lucide-react'

import { t } from '@/shared/i18n'
import { Button, SleeveArt } from '@/shared/ui'

import { DownloadForm } from '../DownloadForm'
import type { WelcomeProps } from './types'
import { Files, Formats, Hint, Intro, Local, Separator, Stage, Title } from './WelcomeStyles'

export function Welcome({ add, busy, dragging }: WelcomeProps) {
  return (
    <Stage data-dragging={dragging}>
      <Intro>
        <SleeveArt active={dragging} />
        <Title>{t.emptyTitle}</Title>
        <Hint>{t.emptyHint}</Hint>
        <Files>
          <Button
            size="lg"
            variant="primary"
            disabled={busy}
            onClick={add}
          >
            <FolderOpen />
            {t.choose}
          </Button>
          <Formats>{t.formats}</Formats>
        </Files>
        <Separator>{t.fromSoundCloud}</Separator>
        <DownloadForm />
      </Intro>
      <Local>
        <ShieldCheck />
        {t.local}
      </Local>
    </Stage>
  )
}
