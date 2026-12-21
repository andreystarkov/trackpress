import axios from 'axios'

import type { Tools } from '../../contracts'
import { prepareCover } from '../audio'
import {
  bandcampImageHost,
  maxRedirects,
  maxResponseBytes,
  metadataErrors,
  redirectCodes,
  requestTimeout,
  shareHosts,
  soundCloudEndpoint,
  soundCloudHosts,
  soundCloudImageHost,
  totalTimeout,
} from './constants'
import { canonicalSoundCloud, isBandcamp, isSecure } from './links'

type Resource = keyof typeof maxResponseBytes

function allows(url: URL, resource: Resource) {
  if (!isSecure(url)) {
    return false
  }

  switch (resource) {
    case 'soundCloud':
      return soundCloudHosts.has(url.hostname) && url.pathname === '/oembed'
    case 'share':
      return shareHosts.has(url.hostname)
    case 'bandcamp':
      return isBandcamp(url.hostname)
    case 'soundCloudCover':
      return url.hostname.endsWith(soundCloudImageHost)
    case 'bandcampCover':
      return url.hostname.endsWith(bandcampImageHost)
  }
}

async function request(start: URL, resource: Resource, signal: AbortSignal) {
  const deadline = AbortSignal.any([signal, AbortSignal.timeout(totalTimeout)])
  let url = start

  for (let hop = 0; hop <= maxRedirects; hop++) {
    deadline.throwIfAborted()

    if (resource === 'share' && soundCloudHosts.has(url.hostname)) {
      return { url, bytes: Buffer.alloc(0) }
    }

    if (!allows(url, resource)) {
      break
    }

    const response = await axios.get<Buffer>(url.href, {
      adapter: 'http',
      responseType: 'arraybuffer',
      maxRedirects: 0,
      maxContentLength: maxResponseBytes[resource],
      timeout: requestTimeout,
      signal: deadline,
      validateStatus: () => true,
    })

    if (response.status === 200 && resource !== 'share') {
      return { url, bytes: response.data }
    }

    const location: unknown = response.headers.location

    if (!redirectCodes.has(response.status) || typeof location !== 'string') {
      break
    }

    url = new URL(location, url)
  }

  throw new Error(metadataErrors.link)
}

export async function resolveSoundCloud(url: URL, trackOnly: boolean, signal: AbortSignal) {
  if (!shareHosts.has(url.hostname)) {
    return url
  }

  const destination = await request(url, 'share', signal).catch((cause: unknown) => {
    signal.throwIfAborted()
    throw new Error(metadataErrors.shortLink, { cause })
  })

  return canonicalSoundCloud(destination.url, trackOnly)
}

export async function readSoundCloud(url: URL, signal: AbortSignal) {
  const endpoint = new URL(soundCloudEndpoint)
  endpoint.searchParams.set('format', 'json')
  endpoint.searchParams.set('url', url.href)
  const { bytes } = await request(endpoint, 'soundCloud', signal)

  return bytes.toString('utf8')
}

export async function readBandcamp(url: URL, signal: AbortSignal) {
  const { bytes } = await request(url, 'bandcamp', signal)

  return bytes.toString('utf8')
}

export async function readCover(
  image: string,
  resource: 'soundCloudCover' | 'bandcampCover',
  tools: Tools,
  signal: AbortSignal,
) {
  if (!image) {
    return null
  }

  try {
    const { bytes } = await request(new URL(image), resource, signal)

    return await prepareCover(bytes, tools, signal)
  } catch {
    signal.throwIfAborted()

    return null
  }
}
