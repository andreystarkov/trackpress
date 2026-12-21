import type { InputHTMLAttributes } from 'react'

import type { AppTheme } from '../../theme'

export interface TextInputProps extends InputHTMLAttributes<HTMLInputElement> {
  controlSize?: keyof AppTheme['control']
}

export interface TextInputStyleProps {
  $controlSize: keyof AppTheme['control']
}
