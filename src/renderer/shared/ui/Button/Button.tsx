import { forwardRef } from 'react'

import { Control } from './ButtonStyles'
import type { ButtonProps } from './types'

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'secondary', size = 'md', iconOnly = false, type = 'button', ...props },
  ref,
) {
  return (
    <Control
      {...props}
      ref={ref}
      type={type}
      $variant={variant}
      $size={size}
      $iconOnly={iconOnly}
    />
  )
})
