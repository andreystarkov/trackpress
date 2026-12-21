import { css, Global } from '@emotion/react'

import type { AppTheme } from './theme'

const globalStyles = (theme: AppTheme) => css`
  :root {
    color-scheme: ${theme.mode};
    background: ${theme.colors.canvas};
    color: ${theme.colors.text};
    font-family: ${theme.font.family};
    font-size: ${theme.font.size.md};
    font-weight: ${theme.font.weight.regular};
    line-height: ${theme.font.line.normal};
    letter-spacing: ${theme.font.tracking.body};
    font-synthesis: none;
    -webkit-font-smoothing: antialiased;
    accent-color: ${theme.colors.accent};
  }

  *,
  *::before,
  *::after {
    box-sizing: border-box;
  }

  html,
  body,
  #root {
    width: 100%;
    height: 100%;
  }

  body,
  h1,
  h2,
  h3,
  h4,
  p,
  figure,
  ul,
  ol {
    margin: ${theme.space(0)};
  }

  button,
  input,
  select,
  textarea {
    font: inherit;
    letter-spacing: inherit;
    color: inherit;
  }

  button {
    cursor: pointer;
    user-select: none;
  }

  :disabled {
    cursor: not-allowed;
  }

  :focus-visible {
    outline: ${theme.border.thick} solid ${theme.colors.accent};
    outline-offset: ${theme.space(3)};
  }

  ::selection {
    background: ${theme.colors.accent};
    color: ${theme.colors.onAccent};
  }

  @media (prefers-reduced-motion: reduce) {
    *,
    *::before,
    *::after {
      animation-duration: ${theme.motion.reduced} !important;
      animation-iteration-count: 1 !important;
      scroll-behavior: auto !important;
      transition-duration: ${theme.motion.reduced} !important;
    }
  }
`

export const GlobalStyles = () => <Global styles={globalStyles} />
