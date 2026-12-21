import { X } from 'lucide-react'

import { t } from '@/shared/i18n'
import { Button } from '@/shared/ui'

import { statusIcons } from './constants'
import { useStatus } from './hooks/useStatus'
import { Detail, InfoText, Line, Progress } from './StatusLineStyles'

export function StatusLine() {
  const { job, notice, dismiss, cancel, fraction, role, details } = useStatus()

  if (job) {
    return (
      <Line role="status">
        <strong>
          {job.label}
          {job.total > 1 && ` · ${job.index + 1} / ${job.total}`}
        </strong>
        <Detail>{job.detail}</Detail>
        <Progress
          max={1}
          value={fraction}
          aria-label={job.label}
        />
        <Button
          size="sm"
          disabled={job.stopping}
          onClick={cancel}
        >
          {t.cancel}
        </Button>
      </Line>
    )
  }

  if (!notice) {
    return null
  }

  const Icon = statusIcons[notice.kind]

  return (
    <Line
      data-kind={notice.kind}
      role={role}
    >
      <Icon />
      <InfoText>
        {notice.message}
        {details.length > 0 && (
          <details>
            <summary>
              {t.more} (+{details.length})
            </summary>
            {details.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </details>
        )}
      </InfoText>
      <Button
        size="sm"
        variant="ghost"
        iconOnly
        aria-label={t.close}
        onClick={dismiss}
      >
        <X />
      </Button>
    </Line>
  )
}
