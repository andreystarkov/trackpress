import type { Appearance } from '@contracts'

export type ThemeProps = {
  appearance: Appearance
  onAppearanceChange: (mode: Appearance) => void
}

export type ToolbarProps = ThemeProps & { loaded: boolean; add: () => void; busy: boolean }
