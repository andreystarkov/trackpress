import { LockKeyhole } from 'lucide-react'

import { t } from '@/shared/i18n'

import { useFormat } from '../../hooks/useFormat'
import { formats } from '../../model/constants'
import { Heading, Hint, Lock, Option, Options, Row } from './FormatPickerStyles'

export function FormatPicker() {
  const { format, hint, locked, choose, busy } = useFormat()

  return (
    <Row>
      <div>
        <Heading>{t.format}</Heading>
        <Hint>{hint}</Hint>
      </div>
      {locked ? (
        <Lock>
          <LockKeyhole />
          MP3
        </Lock>
      ) : (
        <Options
          role="group"
          aria-label={t.format}
        >
          {formats.map((value) => (
            <Option
              key={value}
              type="button"
              aria-pressed={format === value}
              disabled={busy}
              onClick={choose(value)}
            >
              {value.toUpperCase()}
            </Option>
          ))}
        </Options>
      )}
    </Row>
  )
}
