import { ArrowDownToLine, Link2 } from 'lucide-react'

import { t } from '@/shared/i18n'
import { Button, TextInput } from '@/shared/ui'

import { useInlineImport } from '../../hooks/useInlineImport'
import { Field, Form } from './InlineImportStyles'

export function InlineImport() {
  const { link, handleChange, handleSubmit, busy, canSubmit } = useInlineImport()

  return (
    <Form
      aria-label={t.linkLabel}
      onSubmit={handleSubmit}
    >
      <Field>
        <Link2 />
        <TextInput
          aria-label={t.oneLink}
          placeholder={t.oneLink}
          autoComplete="off"
          spellCheck={false}
          value={link}
          disabled={busy}
          onChange={handleChange}
        />
      </Field>
      <Button
        type="submit"
        disabled={!canSubmit}
      >
        <ArrowDownToLine />
        {t.fetchTags}
      </Button>
    </Form>
  )
}
