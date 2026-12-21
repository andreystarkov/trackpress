import type { SelectionMode } from '@/entities/library'

export function selectionMode(
  modifiers: { shiftKey: boolean; ctrlKey: boolean; metaKey: boolean },
  checkbox: boolean,
): SelectionMode {
  if (modifiers.shiftKey) {
    return 'range'
  }

  if (checkbox || modifiers.metaKey || modifiers.ctrlKey) {
    return 'toggle'
  }

  return 'single'
}

export function navigate(key: string, index: number, last: number) {
  switch (key) {
    case 'Home':
      return 0
    case 'End':
      return last
    case 'ArrowUp':
      return Math.max(0, index - 1)
    case 'ArrowDown':
      return Math.min(last, index + 1)
    default:
      return null
  }
}
