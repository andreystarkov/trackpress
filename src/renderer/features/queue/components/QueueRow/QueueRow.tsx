import { memo } from 'react'
import { Check, CircleAlert, CircleCheck, GripVertical, Music2, TriangleAlert } from 'lucide-react'

import { t } from '@/shared/i18n'

import { useQueueRow } from '../../hooks'
import {
  Artist,
  Checkbox,
  Cover,
  Details,
  Info,
  Row,
  Status,
  Title,
  Toggle,
} from './QueueRowStyles'
import type { QueueRowProps } from './types'

export const QueueRow = memo(function QueueRow({ id, index, selected, focusable }: QueueRowProps) {
  const { cover, title, artist, name, format, length, label, status } = useQueueRow(id)

  const tabIndex = focusable ? 0 : -1

  return (
    <Row
      role="option"
      aria-selected={selected}
      aria-label={label}
      tabIndex={tabIndex}
      data-track={id}
      draggable
      title={`${name}\n${t.selectHint}`}
    >
      <Toggle
        data-toggle
        aria-hidden
      >
        <span>{index + 1}</span>
        <GripVertical />
        <Checkbox>{selected && <Check />}</Checkbox>
      </Toggle>
      <Cover aria-hidden>
        {cover ? (
          <img
            src={cover}
            loading="lazy"
            decoding="async"
            draggable={false}
            alt=""
          />
        ) : (
          <Music2 />
        )}
      </Cover>
      <Details>
        <Title>{title}</Title>
        <Artist>{artist}</Artist>
        <Info>
          {length} · {format}
        </Info>
      </Details>
      {status && (
        <Status
          $tone={status.tone}
          title={status.label}
          aria-hidden
        >
          {status.tone === 'danger' && <CircleAlert />}
          {status.tone === 'success' && <CircleCheck />}
          {status.tone === 'warning' && <TriangleAlert />}
        </Status>
      )}
    </Row>
  )
})
