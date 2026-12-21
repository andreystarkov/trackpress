import { linkPattern } from './constants'

export function downloadLinks(input: string) {
  const text = input.trim()

  if (!text) {
    return []
  }

  const matches = text.match(linkPattern) ?? [text]

  return [...new Set(matches.map((link) => link.replace(/[.,;!)\]}]+$/, '')).filter(Boolean))]
}

export function linkLabel(link: string) {
  const address = link.includes('://') ? link : `https://${link}`

  if (!URL.canParse(address)) {
    return 'SoundCloud'
  }

  const { pathname } = new URL(address)

  return pathname.split('/').filter(Boolean).slice(0, 2).join(' / ') || 'SoundCloud'
}
