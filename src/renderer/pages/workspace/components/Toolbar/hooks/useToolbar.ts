import { useState } from 'react'

import type { Appearance } from '@contracts'
import { desktop } from '@/shared/api'

import type { ToolbarProps } from '../types'

export function useToolbar({ onAppearanceChange }: ToolbarProps) {
  const [dialog, setDialog] = useState(false)
  const mac = desktop.platform === 'mac'

  function change(mode: Appearance) {
    return () => onAppearanceChange(mode)
  }

  function open() {
    setDialog(true)
  }

  function close() {
    setDialog(false)
  }

  return {
    mac,
    dialog,
    change,
    open,
    close,
  }
}
