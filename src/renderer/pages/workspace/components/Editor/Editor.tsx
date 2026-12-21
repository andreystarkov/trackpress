import { t } from '@/shared/i18n'
import { FormatPicker, TagFields, TelegramPreview } from 'feature/tag-editor'
import { ImportOptions, InlineImport } from 'feature/tag-import'

import { Content, Note, Pane, Title } from './EditorStyles'
import { useEditor } from './hooks'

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
