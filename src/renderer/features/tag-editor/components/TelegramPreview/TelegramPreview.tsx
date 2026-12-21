import { memo, type MouseEventHandler } from 'react'
import { Maximize2, Play } from 'lucide-react'

import { duration, trackName, useLibrary } from '@/entities/library'
import { t } from '@/shared/i18n'
import { Button, Modal } from '@/shared/ui'

import { usePreview } from '../../hooks'
import { Bubble, Disk, Header, Label, Song } from './TelegramPreviewStyles'

type SongProps = { id: string; locked: boolean; onEdit: MouseEventHandler<HTMLButtonElement> }

const PreviewTrack = memo(function PreviewTrack({ id, locked, onEdit }: SongProps) {
  const track = useLibrary((state) => state.tracks[id])

  if (!track) {
    return null
  }

  const name = trackName(track)

  return (
    <Song
      type="button"
      disabled={locked}
      data-preview-track={id}
      onClick={onEdit}
    >
      <Disk>
        {track.cover ? (
          <img
            src={track.cover}
            alt=""
            draggable={false}
            loading="lazy"
            decoding="async"
          />
        ) : (
          <Play />
        )}
      </Disk>
      <Label>
        <strong title={name}>{name}</strong>
        <span>{duration(track.duration)}</span>
      </Label>
    </Song>
  )
})

export function TelegramPreview() {
  const { order, summary, expanded, open, close, editTrack, locked } = usePreview()
  const tracks = order.map((id) => (
    <PreviewTrack
      key={id}
      id={id}
      locked={locked}
      onEdit={editTrack}
    />
  ))

  return (
    <section aria-label={t.telegram}>
      <Header>
        <h3>{t.telegram}</h3>
        <span>{summary}</span>
        <Button
          size="sm"
          variant="ghost"
          iconOnly
          aria-label={t.previewPost}
          title={t.previewPost}
          onClick={open}
        >
          <Maximize2 />
        </Button>
      </Header>
      <Bubble data-inline>{tracks}</Bubble>
      {expanded && (
        <Modal
          title={`${t.telegram} · ${summary}`}
          onClose={close}
        >
          <Bubble>{tracks}</Bubble>
        </Modal>
      )}
    </section>
  )
}
