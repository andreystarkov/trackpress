import { useState, useSyncExternalStore } from 'react'

import type { Appearance } from '@contracts'
import { darkTheme, lightTheme } from '@/shared/theme'

import { darkQuery, modes, preferenceKey } from '../constants'

function subscribe(onChange: () => void) {
  const query = matchMedia(darkQuery)
  query.addEventListener('change', onChange)

  return () => query.removeEventListener('change', onChange)
}

function initialAppearance(): Appearance {
  const stored = localStorage.getItem(preferenceKey)

  return modes.find((mode) => mode === stored) ?? 'system'
}

function systemDark() {
  return matchMedia(darkQuery).matches
}

export function useAppearance() {
  const [appearance, setAppearance] = useState(initialAppearance)
  const dark = useSyncExternalStore(subscribe, systemDark)
  const theme = appearance === 'dark' || (appearance === 'system' && dark) ? darkTheme : lightTheme

  function change(mode: Appearance) {
    localStorage.setItem(preferenceKey, mode)
    setAppearance(mode)
  }

  return { theme, appearance, change }
}
