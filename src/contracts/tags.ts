import { extensionPattern } from './constants'

export function cleanTag(value: string) {
  return value.trim().replace(extensionPattern, '').trimEnd()
}
