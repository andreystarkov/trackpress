import { ImagePlus, Images, Trash2 } from 'lucide-react'

import { t } from '@/shared/i18n'
import { Button, TextInput } from '@/shared/ui'

import { useTagFields } from '../../hooks'
import { Artwork, Buttons, Comment, Cover, Fields, Label, Layout } from './TagFieldsStyles'

function CoverPreview({ cover }: { cover: string | null | undefined }) {
  if (cover) {
    return (
      <img
        alt={t.cover}
        src={cover}
        draggable={false}
      />
    )
  }

  if (cover === null) {
    return (
      <>
        <ImagePlus />
        {t.newCover}
      </>
    )
  }

  return (
    <>
      <Images />
      {t.various}
    </>
  )
}

export function TagFields() {
  const state = useTagFields()
  const { fields, editingLocked, change, beginEdit } = state
  const { cover, coverLabel, busy, clearCover, chooseCover } = state

  return (
    <Layout>
      <Artwork>
        <Cover
          type="button"
          disabled={busy}
          aria-label={coverLabel}
          onClick={chooseCover}
        >
          <CoverPreview cover={cover} />
        </Cover>
        <Buttons>
          <Button
            size="sm"
            disabled={busy}
            onClick={chooseCover}
          >
            {coverLabel}
          </Button>
          {cover !== null && (
            <Button
              size="sm"
              iconOnly
              aria-label={t.deleteCover}
              title={t.deleteCover}
              disabled={editingLocked}
              onClick={clearCover}
            >
              <Trash2 />
            </Button>
          )}
        </Buttons>
      </Artwork>
      <Fields onFocus={beginEdit}>
        {fields.map(({ key, value, placeholder }) => (
          <Label key={key}>
            {t[key]}
            {key === 'comment' ? (
              <Comment
                disabled={editingLocked}
                value={value}
                placeholder={placeholder}
                rows={2}
                onChange={change(key)}
              />
            ) : (
              <TextInput
                name={key}
                disabled={editingLocked}
                value={value}
                placeholder={placeholder}
                onChange={change(key)}
              />
            )}
          </Label>
        ))}
      </Fields>
    </Layout>
  )
}
