import { CloudDownload, Download } from 'lucide-react'

import { t } from '@/shared/i18n'
import { Button, TextInput } from '@/shared/ui'

import { useDownload } from '../../hooks/useDownload'
import { Form, Input } from './DownloadFormStyles'

export function DownloadForm({ onSubmit }: { onSubmit?: () => void }) {
  const { link, isBusy, canSubmit, handleChange, handleSubmit } = useDownload(onSubmit)

  return (
    <Form
      aria-label={t.fromSoundCloud}
      onSubmit={handleSubmit}
    >
      <Input>
        <CloudDownload />
        <TextInput
          controlSize="lg"
          aria-label={t.pasteAudio}
          placeholder={t.pasteAudio}
          value={link}
          spellCheck={false}
          autoComplete="off"
          disabled={isBusy}
          onChange={handleChange}
        />
      </Input>
      <Button
        size="lg"
        type="submit"
        disabled={!canSubmit}
      >
        <Download />
        {t.download}
      </Button>
    </Form>
  )
}
