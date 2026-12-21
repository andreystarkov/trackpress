import type { Desktop } from '@contracts'

declare global {
  interface Window {
    preparator: Desktop
  }
}

export const desktop = window.preparator
