import type { RemoteMetadata } from '@contracts'

import type { fieldNames, sourceTypes } from './constants'

export type FieldName = (typeof fieldNames)[number]
export type Fields = Record<FieldName, boolean>
export type SourceType = (typeof sourceTypes)[number]
export type Source = string | RemoteMetadata
