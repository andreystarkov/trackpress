import {
  maxLinkLength,
  metadataErrors,
  shareHosts,
  soundCloudHosts,
  soundCloudTabs,
} from './constants'

export function isBandcamp(host: string) {
  return host.endsWith('.bandcamp.com')
}

export function isSecure(url: URL) {
  return (
    url.href.length <= maxLinkLength &&
    url.protocol === 'https:' &&
    !url.username &&
    !url.password &&
    !url.port &&
    !/%2f|%5c/i.test(url.pathname)
  )
}

function soundCloudPath(pathname: string, trackOnly: boolean) {
  const segments = pathname.split('/').filter(Boolean)

  if (segments[1] === 'sets') {
    return !trackOnly && segments.length === 3 ? segments.join('/') : null
  }

  const suffix = segments[2] ?? ''

  if (segments.length === 3 && soundCloudTabs.has(suffix)) {
    segments.pop()
  }

  const isSecretTrack = segments.length === 3 && suffix.startsWith('s-')

  return segments.length === 2 || isSecretTrack ? segments.join('/') : null
}

export function canonicalSoundCloud(link: URL, trackOnly: boolean) {
  const url = new URL(link)
  const path = soundCloudPath(url.pathname, trackOnly)

  if (!isSecure(url) || !soundCloudHosts.has(url.hostname) || !path) {
    throw new Error(trackOnly ? metadataErrors.track : metadataErrors.soundCloud)
  }

  const token = url.searchParams.get('secret_token')
  url.hostname = 'soundcloud.com'
  url.pathname = path
  url.hash = ''
  url.search = ''

  if (token) {
    url.searchParams.set('secret_token', token)
  }

  return url
}

function extractAddress(input: string) {
  if (typeof input !== 'string' || input.length > maxLinkLength) {
    throw new Error(metadataErrors.link)
  }

  const text = input.trim()
  const links = text.match(/https?:\/\/[^\s<>"“”]+/gi) ?? []

  if (!text || links.length > 1 || (!links.length && /:\/\/|\s/.test(text))) {
    throw new Error(metadataErrors.link)
  }

  return (links[0] ?? `https://${text}`).replace(/[.,;!)\]}]+$/, '')
}

function normalizedUrl(input: string) {
  const address = extractAddress(input)

  if (!URL.canParse(address)) {
    throw new Error(metadataErrors.link)
  }

  const url = new URL(address)
  url.protocol = 'https:'
  url.hash = ''

  if (!isSecure(url)) {
    throw new Error(metadataErrors.link)
  }

  return url
}

export function parseLink(input: string, trackOnly = false) {
  const url = normalizedUrl(input)

  if (shareHosts.has(url.hostname)) {
    if (url.pathname === '/') {
      throw new Error(metadataErrors.shortLink)
    }

    return url
  }

  if (soundCloudHosts.has(url.hostname)) {
    return canonicalSoundCloud(url, trackOnly)
  }

  if (trackOnly) {
    throw new Error(metadataErrors.track)
  }

  if (!isBandcamp(url.hostname)) {
    throw new Error(metadataErrors.link)
  }

  if (!/^\/(?:track|album)\/[^/]+\/?$/.test(url.pathname)) {
    throw new Error(metadataErrors.bandcamp)
  }

  url.search = ''

  return url
}
