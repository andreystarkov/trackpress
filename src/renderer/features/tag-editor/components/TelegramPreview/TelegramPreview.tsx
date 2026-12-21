import { Play } from 'lucide-react'

import { t } from '@/shared/i18n'

import { usePreview } from '../../hooks/usePreview'
import { Bubble, Disk, Header, Label } from './TelegramPreviewStyles'

export function TelegramPreview() {
  const { multiple, cover, name, time } = usePreview()

  return (
    <section>
      <Header>
        <h3>{t.telegram}</h3>
        {multiple && <span>{t.first}</span>}
      </Header>
      <Bubble>
        <Disk>
          {cover ? (
            <img
              src={cover}
              alt=""
              draggable={false}
            />
          ) : (
            <Play />
          )}
        </Disk>
        <Label>
          <strong title={name}>{name}</strong>
          <span>{time}</span>
        </Label>
      </Bubble>
    </section>
  )
}
