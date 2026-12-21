import { css } from '@emotion/react'
import styled from '@emotion/styled'

import type { ButtonStyleProps } from './types'
import { buttonColors } from './utils'

export const Control = styled.button<ButtonStyleProps>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  white-space: nowrap;
  appearance: none;
  border-style: solid;
  border-width: ${({ theme }) => theme.border.thin};
  border-radius: ${({ theme, $size }) => ($size === 'sm' ? theme.radius.sm : theme.radius.md)};
  font-weight: ${({ theme }) => theme.font.weight.semibold};
  line-height: ${({ theme }) => theme.font.line.tight};
  transition-property: background-color, border-color, color, box-shadow, transform;
  transition-duration: ${({ theme }) => theme.motion.fast};
  transition-timing-function: ${({ theme }) => theme.motion.ease};

  ${({ theme, $variant, $size, $iconOnly }) => {
    const palette = buttonColors(theme, $variant)
    const dimensions = theme.control[$size]

    return css`
      gap: ${dimensions.gap};
      height: ${dimensions.height};
      width: ${$iconOnly ? dimensions.height : 'auto'};
      font-size: ${dimensions.fontSize};
      padding: ${theme.space(0)} ${$iconOnly ? theme.space(0) : dimensions.inset};
      color: ${palette.text};
      background: ${palette.background};
      border-color: ${palette.border};
      box-shadow: ${palette.shadow};

      > svg {
        flex-shrink: 0;
        width: ${dimensions.icon};
        height: ${dimensions.icon};
      }

      &:enabled:hover {
        background: ${palette.hover};
      }

      &:enabled:active {
        background: ${palette.active};
        box-shadow: ${theme.shadow.none};
      }
    `
  }}

  @media (prefers-reduced-motion: no-preference) {
    &:enabled:active {
      transform: translateY(${({ theme }) => theme.motion.press});
    }
  }

  &:disabled {
    opacity: ${({ theme }) => theme.opacity.disabled};
    box-shadow: ${({ theme }) => theme.shadow.none};
  }
`
