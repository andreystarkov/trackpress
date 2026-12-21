import { basename, extname, resolve } from 'node:path'

import { cleanTag, type AudioInfo, type Tags, type Tools } from '../../contracts'
import { prepareCover } from './artwork'
import { audioErrors, localInputArgs, lossyCodecs } from './constants'
import { runTool } from './process'

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function readTags(formatTags: unknown, audioTags: unknown): Tags {
  const tags = new Map<string, string>()

  for (const fields of [formatTags, audioTags]) {
    if (!isRecord(fields)) {
      continue
    }

    for (const [key, value] of Object.entries(fields)) {
      if (typeof value === 'string') {
        tags.set(key.toLowerCase(), value)
      }
    }
  }

  return {
    title: tags.get('title') ?? '',
    artist: tags.get('artist') ?? '',
    comment: tags.get('comment') ?? tags.get('description') ?? '',
  }
}

function findArtwork(streams: Record<string, unknown>[]) {
  const pictures = streams.filter(
    (stream) =>
      stream.codec_type === 'video' &&
      isRecord(stream.disposition) &&
      stream.disposition.attached_pic === 1,
  )
  const picture =
    pictures.find((stream) => isRecord(stream.tags) && stream.tags.comment === 'Cover (front)') ??
    pictures[0]

  if (!picture || typeof picture.index !== 'number' || !Number.isInteger(picture.index)) {
    return undefined
  }

  return {
    index: picture.index,
    codec_name: picture.codec_name,
    width: picture.width,
    height: picture.height,
    tags: isRecord(picture.tags) ? picture.tags : undefined,
  }
}

function parseProbe(raw: unknown) {
  if (!isRecord(raw) || !Array.isArray(raw.streams)) {
    throw new Error(audioErrors.invalidAudio)
  }

  const streams = raw.streams.filter(isRecord)
  const audio = streams.find((stream) => stream.codec_type === 'audio')

  if (!audio || typeof audio.codec_name !== 'string' || !audio.codec_name) {
    throw new Error(audioErrors.invalidAudio)
  }

  const format = isRecord(raw.format) ? raw.format : {}
  const duration = Number(format.duration) || Number(audio.duration)

  return {
    tags: readTags(format.tags, audio.tags),
    codec: audio.codec_name,
    duration: Number.isFinite(duration) && duration > 0 ? duration : 0,
    picture: findArtwork(streams),
  }
}

function initialTags(name: string, tags: Tags): Tags {
  const title = cleanTag(tags.title) || cleanTag(basename(name, extname(name)))
  const artist = cleanTag(tags.artist)
  const parts = artist || tags.title ? null : title.match(/^(.+?)\s+[-–—]\s+(.+)$/u)

  if (parts?.[1] && parts[2]) {
    return { title: cleanTag(parts[2]), artist: cleanTag(parts[1]), comment: tags.comment }
  }

  return { title, artist, comment: tags.comment }
}

export async function probeAudio(path: string, tools: Tools, signal: AbortSignal) {
  const args = [
    '-v',
    'error',
    '-of',
    'json',
    '-show_entries',
    'stream=index,codec_type,codec_name,duration,width,height:stream_tags:stream_disposition=attached_pic:format=duration:format_tags',
    ...localInputArgs,
    resolve(path),
  ]

  try {
    const result = await runTool(tools.ffprobe, args, signal)
    const audio = parseProbe(JSON.parse(result.toString('utf8')))

    return {
      ...audio,
      name: basename(path),
      mp3Only: audio.codec === 'mp3' || extname(path).toLowerCase() === '.mp3',
    }
  } catch (cause) {
    signal.throwIfAborted()

    if (cause instanceof Error && cause.message === audioErrors.toolMissing) {
      throw cause
    }

    throw new Error(audioErrors.invalidAudio, { cause })
  }
}

export async function inspectAudio(
  path: string,
  tools: Tools,
  signal: AbortSignal,
): Promise<AudioInfo> {
  const { picture, ...source } = await probeAudio(path, tools, signal)
  let cover: string | null = null

  if (picture) {
    try {
      cover = await prepareCover(path, tools, signal, picture.index)
    } catch (error) {
      if (!(error instanceof Error && error.message === audioErrors.invalidCover)) {
        throw error
      }
    }
  }

  return {
    ...source,
    tags: initialTags(source.name, source.tags),
    format: source.mp3Only || lossyCodecs.has(source.codec) ? 'mp3' : 'flac',
    cover,
  }
}
