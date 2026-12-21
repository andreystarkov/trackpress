import styled from '@emotion/styled'

import type { TextInputStyleProps } from './types'

export const Field = styled.input<TextInputStyleProps>`
  display: block;
  min-width: ${({ theme }) => theme.size(0)};
  width: 100%;
  height: ${({ theme, $controlSize }) => theme.control[$controlSize].height};
  padding-inline: ${({ theme, $controlSize }) => theme.control[$controlSize].inset};
  font-size: ${({ theme, $controlSize }) => theme.control[$controlSize].fontSize};
  font-weight: ${({ theme }) => theme.font.weight.regular};
  color: ${({ theme }) => theme.colors.text};
  background: ${({ theme }) => theme.colors.surface};
  border: ${({ theme }) => theme.border.thin} solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme, $controlSize }) => ($controlSize === 'sm' ? theme.radius.sm : theme.radius.md)};
  transition-property: border-color, box-shadow, background-color;
  transition-duration: ${({ theme }) => theme.motion.fast};
  transition-timing-function: ${({ theme }) => theme.motion.ease};
  caret-color: ${({ theme }) => theme.colors.accent};

  &::placeholder {
    color: ${({ theme }) => theme.colors.muted};
  }

  &:enabled:hover:not(:focus):not([aria-invalid='true']) {
    border-color: ${({ theme }) => theme.colors.disabled};
  }

  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.colors.accent};
    box-shadow: ${({ theme }) => theme.shadow.focus};
  }

  &[aria-invalid='true'] {
    border-color: ${({ theme }) => theme.colors.danger};
    &:focus {
      box-shadow: ${({ theme }) => theme.shadow.invalid};
    }
  }

  &:disabled {
    background: ${({ theme }) => theme.colors.subtle};
    color: ${({ theme }) => theme.colors.muted};
  }
`
