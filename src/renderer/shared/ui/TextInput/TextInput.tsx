import { forwardRef } from 'react'

import { Field } from './TextInputStyles'
import type { TextInputProps } from './types'

export const TextInput = forwardRef<HTMLInputElement, TextInputProps>(function TextInput(
  { controlSize = 'md', ...props },
  ref,
) {
  return (
    <Field
      {...props}
      ref={ref}
      $controlSize={controlSize}
    />
  )
})
