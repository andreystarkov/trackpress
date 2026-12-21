import { useQueryClient } from '@tanstack/react-query'

import { t } from '@/shared/i18n'
import { useTask } from '@/shared/tasks'

import { importMetadata } from '../api/importMetadata'
import { metadataQuery } from '../api/metadata'
import { initialFields } from '../model/constants'
import type { Fields, Source } from '../model/types'

export function useTagImport() {
  const client = useQueryClient()
  const lookup = (link: string) => client.fetchQuery(metadataQuery(link))

  return useTask(t.lookingUp, (context, sources: Source[], fields: Fields = initialFields) =>
    importMetadata(context, sources, fields, lookup),
  )
}
