import { CloudDownload, Download } from 'lucide-react'

import { t } from '@/shared/i18n'
import { Button } from '@/shared/ui'

import { useDownload } from '../../hooks'
import { Form, Input } from './DownloadFormStyles'

export function DownloadForm({ onSubmit }: { onSubmit?: () => void }) {
  const { link, rows, count, handleChange, handleKeyDown, handleSubmit } = useDownload(onSubmit)

  return (
    <Form
      aria-label={t.fromSoundCloud}
      onSubmit={handleSubmit}
    >
      <Input>
        <CloudDownload />
        <textarea
          rows={rows}
          aria-label={t.pasteAudio}
          placeholder={t.pasteMany}
          value={link}
          spellCheck={false}
          autoComplete="off"
          onKeyDown={handleKeyDown}
          onChange={handleChange}
        />
      </Input>
      <Button
        size="lg"
        type="submit"
        disabled={!count}
      >
        <Download />
        {t.download}
        {count > 1 && ` (${count})`}
      </Button>
    </Form>
  )
}
