import { mkdtemp, rm } from 'node:fs/promises'
import { join, resolve } from 'node:path'

import { cleanTag, type AudioInfo, type Format, type Tags, type Tools } from '../../contracts'
import { resolveMediaJob } from '../mediaJob'
import type { MediaJobArgs } from '../types'
import {
  audioErrors,
  coverInputArgs,
  coverOutputArgs,
  coverPrefix,
  coverSize,
  ffmpegArgs,
  flacArgs,
  id3Args,
  localInputArgs,
  maxCoverLength,
  mp3Args,
} from './constants'
import { probeAudio } from './probe'
import { runTool } from './process'
import { publishTrack } from './publish'

function coverBytes(value: string) {
  if (!value.startsWith(coverPrefix) || value.length > maxCoverLength) {
    throw new Error(audioErrors.invalidCover)
  }

  const data = Buffer.from(value.slice(coverPrefix.length), 'base64')

  if (
    data.length < 4 ||
    data.readUInt16BE() !== 0xffd8 ||
    data.readUInt16BE(data.length - 2) !== 0xffd9
  ) {
    throw new Error(audioErrors.invalidCover)
  }

  return data
}

function encodingArgs(codec: string, format: Format) {
  if (codec === format) {
    return ['-c:a', 'copy']
  }

  return format === 'mp3' ? mp3Args : flacArgs
}

function metadataArgs(tags: Tags) {
  return Object.entries({ ...tags, description: '' }).flatMap(([key, value]) => [
    '-metadata',
    `${key}=${value}`,
    '-metadata:s:a:0',
    `${key}=${value}`,
  ])
}

function trackProgress(duration: number, onProgress: (fraction: number) => void) {
  let last = 0

  return (line: string) => {
    if (!duration || !line.startsWith('out_time_us=')) {
      return
    }

    const next = Math.min(0.99, Number(line.split('=')[1]) / 1_000_000 / duration)

    if (next > last) {
      onProgress(next)
      last = next
    }
  }
}

function matchesTags(actual: Tags, expected: Tags) {
  return (
    actual.title === expected.title &&
    actual.artist === expected.artist &&
    actual.comment === expected.comment
  )
}

async function verifyTrack(
  path: string,
  { tags, format }: Pick<AudioInfo, 'tags' | 'format'>,
  tools: Tools,
  signal: AbortSignal,
) {
  const { picture, codec, tags: actual } = await probeAudio(path, tools, signal)

  if (
    codec !== format ||
    !matchesTags(actual, tags) ||
    picture?.codec_name !== 'mjpeg' ||
    picture.width !== coverSize ||
    picture.height !== coverSize ||
    picture.tags?.comment !== 'Cover (front)'
  ) {
    throw new Error(audioErrors.verificationFailed)
  }
}

function exportSettings(info: AudioInfo) {
  const tags = {
    title: cleanTag(info.tags.title),
    artist: cleanTag(info.tags.artist),
    comment: info.tags.comment,
  }
  const { format, cover } = info

  if (!tags.title || !tags.artist || !cover) {
    throw new Error(audioErrors.incomplete)
  }

  if (format !== 'mp3' && format !== 'flac') {
    throw new Error(audioErrors.exportFailed)
  }

  return { tags, format, image: coverBytes(cover) }
}

export async function exportAudio(
  path: string,
  folder: string,
  info: AudioInfo,
  ...job: MediaJobArgs
): Promise<string> {
  const { tools, signal, onProgress } = resolveMediaJob(job)
  signal.throwIfAborted()
  const settings = exportSettings(info)
  const { tags, format, image } = settings
  const source = await probeAudio(path, tools, signal)

  if (source.mp3Only && format !== 'mp3') {
    throw new Error(audioErrors.mp3Only)
  }

  const staging = await mkdtemp(resolve(folder, '.preparator-'))

  try {
    const staged = join(staging, `audio.${format}`)
    const args = [
      ...ffmpegArgs,
      '-progress',
      'pipe:1',
      '-nostats',
      ...localInputArgs,
      resolve(path),
      ...coverInputArgs,
      '-map',
      '0:a:0',
      '-map_metadata',
      '0',
      '-map_chapters',
      '-1',
      ...coverOutputArgs,
      ...encodingArgs(source.codec, format),
      ...metadataArgs(tags),
      ...(format === 'mp3' ? id3Args : []),
      staged,
    ]
    await runTool(tools.ffmpeg, args, signal, {
      onLine: trackProgress(source.duration, onProgress),
      input: image,
    })
    await verifyTrack(staged, settings, tools, signal)
    const destination = await publishTrack(staged, folder, settings, signal)
    onProgress(1)

    return destination
  } catch (cause) {
    signal.throwIfAborted()

    if (cause instanceof Error && cause.message === audioErrors.verificationFailed) {
      throw cause
    }

    throw new Error(audioErrors.exportFailed, { cause })
  } finally {
    await rm(staging, { recursive: true, force: true, maxRetries: 3 })
  }
}
