import { FormatPicker, TagFields, TelegramPreview } from '@/features/tag-editor'
import { ImportOptions, InlineImport } from '@/features/tag-import'
import { t } from '@/shared/i18n'

import { Content, Note, Pane, Title } from './EditorStyles'
import { useEditor } from './hooks/useEditor'

export function Editor() {
  const { multiple, count, selection } = useEditor()

  return (
    <Pane>
      <Content>
        <Title>
          <div>
            <h1>{multiple ? `${t.batch} · ${count}` : t.tagEditor}</h1>
            {multiple && <Note>{t.editHint}</Note>}
          </div>
          <ImportOptions key={selection} />
        </Title>
        <TagFields />
        <FormatPicker />
        <TelegramPreview />
        <InlineImport key={selection} />
      </Content>
    </Pane>
  )
}
