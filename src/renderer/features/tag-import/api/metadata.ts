import { queryOptions } from '@tanstack/react-query'

import { desktop } from '@/shared/api'

import { queryKey } from '../model/constants'

export function metadataQuery(link: string) {
  return queryOptions({
    queryKey: [queryKey, link],
    queryFn: () => desktop.lookup(link),
    networkMode: 'always',
    retry: false,
  })
}
