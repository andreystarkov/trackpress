import { app } from 'electron'

import { mainErrors, publicMessages, systemErrors } from './constants'

export function isRussian() {
  const preferred = app
    .getPreferredSystemLanguages()
    .find((locale) => /^(ru|en)(?:[-_.]|$)/i.test(locale))

  return /^ru(?:[-_.]|$)/i.test(preferred || app.getLocale())
}

export function message(key: keyof typeof mainErrors) {
  return mainErrors[key][isRussian() ? 1 : 0]
}

export function describe(error: unknown): string {
  if (!(error instanceof Error)) {
    return message('failed')
  }

  if ('code' in error && typeof error.code === 'string') {
    const key = systemErrors.get(error.code)

    if (key) {
      return message(key)
    }
  }

  const known = publicMessages.find(([en, ru]) => error.message === en || error.message === ru)

  return known?.[isRussian() ? 1 : 0] ?? message('failed')
}
