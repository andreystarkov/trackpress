import type { ButtonHTMLAttributes } from 'react'

import type { AppTheme } from '../../theme'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger'
export type ControlSize = keyof AppTheme['control']

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ControlSize
  iconOnly?: boolean
}

export interface ButtonStyleProps {
  $variant: ButtonVariant
  $size: ControlSize
  $iconOnly: boolean
}
