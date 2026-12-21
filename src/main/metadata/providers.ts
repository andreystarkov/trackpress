import { cleanTag, type RemoteMetadata } from '../../contracts'
import {
  bandcampScripts,
  metadataErrors,
  soundCloudApiHosts,
  soundCloudArtistTitle,
  soundCloudVersionSuffix,
} from './constants'

type Details = Omit<RemoteMetadata, 'cover'> & { image: string }

function object(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' ? (value as Record<string, unknown>) : {}
}

function text(value: unknown) {
  return typeof value === 'string' ? value.trim() : ''
}

function resourcePath(html: string) {
  const src = html.match(/\bsrc\s*=\s*["']([^"']+)["']/i)?.[1]?.replaceAll('&amp;', '&')

  if (!src || !URL.canParse(src)) {
    return ''
  }

  const resource = new URL(src).searchParams.get('url')

  if (!resource || !URL.canParse(resource)) {
    return ''
  }

  const url = new URL(resource)

  return soundCloudApiHosts.has(url.hostname) ? url.pathname : ''
}

function splitSoundCloudAttribution(label: string, attribution: string) {
  const separator = label.lastIndexOf(' by ')
  const fallback = separator > 0 ? label.slice(separator + 4) : ''
  const author = attribution || fallback
  const hasAttribution = author && label.endsWith(` by ${author}`)
  const name = hasAttribution ? label.slice(0, -4 - author.length) : label

  return { name, author }
}

function soundCloudTags(label: string, attribution: string) {
  const { name, author } = splitSoundCloudAttribution(label, attribution)
  const parts = name.split(' > ').map(cleanTag)
  const [podcast, guest] = parts

  if (parts.length === 2 && podcast && guest) {
    return { title: podcast, artist: guest }
  }

  const title = cleanTag(name)
  const credit = title.match(soundCloudArtistTitle)

  if (credit && !soundCloudVersionSuffix.test(credit[2])) {
    return { artist: credit[1], title: credit[2] }
  }

  const artist = cleanTag(author)

  if (!title || !artist) {
    throw new Error(metadataErrors.soundCloudPage)
  }

  return { title, artist }
}

export function parseSoundCloud(source: string): Details {
  const embed = object(JSON.parse(source))
  const path = resourcePath(text(embed.html))
  const image = text(embed.thumbnail_url)

  if (path.startsWith('/playlists/')) {
    return {
      kind: 'playlist',
      title: '',
      artist: '',
      image,
    }
  }

  if (!path.startsWith('/tracks/')) {
    throw new Error(metadataErrors.soundCloudPage)
  }

  const tags = soundCloudTags(text(embed.title), text(embed.author_name))

  return { kind: 'track', ...tags, image }
}

function singleRecording(track: unknown): Record<string, unknown> {
  const tracks = object(track).itemListElement

  if (!Array.isArray(tracks) || tracks.length !== 1) {
    return {}
  }

  return object(object(tracks[0]).item)
}

function bandcampDetails(value: unknown): Details | undefined {
  const page = object(value)
  const album = page['@type'] === 'MusicAlbum'

  if (!album && page['@type'] !== 'MusicRecording') {
    return
  }

  const recording = album ? singleRecording(page.track) : page
  const title = cleanTag(text(recording.name))
  const artist = cleanTag(text(object(recording.byArtist).name) || text(object(page.byArtist).name))
  const image = text(recording.image) || text(page.image)

  if (title || artist || image) {
    return {
      kind: album ? 'album' : 'track',
      title,
      artist,
      image,
    }
  }
}

function structuredItems(body: string): unknown[] {
  try {
    const resource: unknown = JSON.parse(body)

    if (Array.isArray(resource)) {
      return resource
    }

    const graph = object(resource)['@graph']

    return Array.isArray(graph) ? graph : [resource]
  } catch {
    return []
  }
}

export function parseBandcamp(source: string) {
  for (const [, body] of source.matchAll(bandcampScripts)) {
    for (const item of structuredItems(body)) {
      const details = bandcampDetails(item)

      if (details) {
        return details
      }
    }
  }
}

export function parseBandcampFallback(source: string): Details {
  const record = object(JSON.parse(source))
  const title = cleanTag(text(record.track))
  const artist = cleanTag(text(record.artist))
  const image = text(record.thumbnail)

  if (!title || !artist) {
    throw new Error(metadataErrors.bandcampPage)
  }

  return {
    kind: 'track',
    title,
    artist,
    image,
  }
}
