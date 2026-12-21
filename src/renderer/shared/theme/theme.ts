import { darken, lighten, mix, rgba } from 'polished'

import { artwork, colors, control, font, geometry, px } from './constants'

export type ColorMode = keyof typeof colors

function createShadows(dark: boolean, ink: string, focus: string, danger: string) {
  return {
    none: 'none',
    sm: `0 1px 2px ${rgba(ink, dark ? 0.18 : 0.06)}`,
    md: `0 4px 14px ${rgba(ink, dark ? 0.26 : 0.1)}, 0 1px 3px ${rgba(ink, 0.05)}`,
    lg: `0 16px 52px ${rgba(ink, dark ? 0.43 : 0.17)}, 0 3px 8px ${rgba(ink, 0.07)}`,
    focus: `0 0 0 3px ${focus}`,
    invalid: `0 0 0 3px ${rgba(danger, 0.18)}`,
    sleeve: `drop-shadow(0 6px 6px ${rgba(ink, dark ? 0.42 : 0.16)})`,
    disc: `drop-shadow(0 4px 4px ${rgba(ink, dark ? 0.45 : 0.19)})`,
  } as const
}

const createTheme = (mode: ColorMode) => {
  const palette = colors[mode]
  const dark = mode === 'dark'
  const ink = dark ? '#010511' : '#102346'
  const tint = (color: string) => mix(dark ? 0.15 : 0.09, color, palette.surface)
  const focus = rgba(palette.accent, dark ? 0.32 : 0.17)

  return {
    ...geometry,
    artwork,
    mode,
    font,
    control,
    size: px,
    space: px,
    colors: {
      ...palette,
      accentSoft: tint(palette.accent),
      dangerSoft: tint(palette.danger),
      successSoft: tint(palette.success),
      warningSoft: tint(palette.warning),
      onDanger: dark ? '#260c12' : '#ffffff',
      dangerHover: dark ? lighten(0.06, palette.danger) : darken(0.07, palette.danger),
      dangerActive: dark ? darken(0.05, palette.danger) : darken(0.12, palette.danger),
      focus,
      overlay: rgba(ink, dark ? 0.66 : 0.36),
      transparent: 'transparent',
    },
    shadow: createShadows(dark, ink, focus, palette.danger),
  } as const
}

export const lightTheme = createTheme('light')
export const darkTheme = createTheme('dark')

export type AppTheme = ReturnType<typeof createTheme>

declare module '@emotion/react' {
  interface Theme extends AppTheme {}
}
