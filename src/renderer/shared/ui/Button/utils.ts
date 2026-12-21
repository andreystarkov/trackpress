import type { AppTheme } from '../../theme'
import type { ButtonVariant } from './types'

export const buttonColors = ({ colors, shadow }: AppTheme, variant: ButtonVariant) => {
  switch (variant) {
    case 'primary':
      return {
        text: colors.onAccent,
        background: colors.accent,
        hover: colors.accentHover,
        active: colors.accentActive,
        border: colors.transparent,
        shadow: shadow.sm,
      }
    case 'secondary':
      return {
        text: colors.text,
        background: colors.surface,
        hover: colors.subtle,
        active: colors.hover,
        border: colors.border,
        shadow: shadow.sm,
      }
    case 'ghost':
      return {
        text: colors.secondary,
        background: colors.transparent,
        hover: colors.hover,
        active: colors.selected,
        border: colors.transparent,
        shadow: shadow.none,
      }
    case 'danger':
      return {
        text: colors.onDanger,
        background: colors.danger,
        hover: colors.dangerHover,
        active: colors.dangerActive,
        border: colors.transparent,
        shadow: shadow.sm,
      }
  }
}
