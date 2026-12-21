import type { RemoteMetadata, Tools } from '../../contracts'
import { runTool } from '../audio'
import { readBandcamp, readCover, readSoundCloud, resolveSoundCloud } from './client'
import { downloaderFlags, metadataErrors } from './constants'
import { isBandcamp, parseLink } from './links'
import { parseBandcamp, parseBandcampFallback, parseSoundCloud } from './providers'

export async function lookupSoundCloud(
  input: URL,
  tools: Tools,
  signal: AbortSignal,
  trackOnly: boolean,
) {
  const url = await resolveSoundCloud(input, trackOnly, signal)
  let details

  try {
    details = parseSoundCloud(await readSoundCloud(url, signal))
  } catch (cause) {
    signal.throwIfAborted()
    throw new Error(metadataErrors.soundCloudPage, { cause })
  }

  const { kind, title, artist, image } = details

  if (kind === 'playlist' && trackOnly) {
    throw new Error(metadataErrors.track)
  }

  const cover = await readCover(image, 'soundCloudCover', tools, signal)
  signal.throwIfAborted()

  if (kind === 'playlist' && !cover) {
    throw new Error(metadataErrors.playlistCover)
  }

  return {
    url,
    metadata: {
      kind,
      title,
      artist,
      cover,
    },
  }
}

async function bandcampFallback(url: URL, tools: Tools, signal: AbortSignal) {
  if (!url.pathname.startsWith('/track/')) {
    throw new Error(metadataErrors.bandcampPage)
  }

  const result = await runTool(
    tools.ytDlp,
    [
      ...downloaderFlags,
      '--skip-download',
      '--print',
      '%(.{track,artist,thumbnail})j',
      '--',
      url.href,
    ],
    signal,
  )

  return parseBandcampFallback(result.toString('utf8'))
}

async function lookupBandcamp(
  url: URL,
  tools: Tools,
  signal: AbortSignal,
): Promise<RemoteMetadata> {
  try {
    const page = await readBandcamp(url, signal)
    const { kind, title, artist, image } =
      parseBandcamp(page) ?? (await bandcampFallback(url, tools, signal))
    const cover = await readCover(image, 'bandcampCover', tools, signal)
    signal.throwIfAborted()

    if (title || artist || cover) {
      return {
        kind,
        title,
        artist,
        cover,
      }
    }
  } catch (cause) {
    signal.throwIfAborted()
    throw new Error(metadataErrors.bandcampPage, { cause })
  }

  throw new Error(metadataErrors.bandcampPage)
}

export async function lookupMetadata(
  link: string,
  tools: Tools,
  signal: AbortSignal,
): Promise<RemoteMetadata> {
  signal.throwIfAborted()
  const url = parseLink(link)

  if (isBandcamp(url.hostname)) {
    return lookupBandcamp(url, tools, signal)
  }

  const { metadata } = await lookupSoundCloud(url, tools, signal, false)

  return metadata
}
