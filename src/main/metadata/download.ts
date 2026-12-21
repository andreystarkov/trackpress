import { lstat, realpath } from 'node:fs/promises'
import { basename, dirname, isAbsolute } from 'node:path'

import type { Tags, Tools } from '../../contracts'
import { runTool } from '../audio'
import { resolveMediaJob } from '../mediaJob'
import type { MediaJobArgs } from '../types'
import {
  audioFormat,
  downloaderFlags,
  metadataErrors,
  progressPrefix,
  recordingFilename,
} from './constants'
import { parseLink } from './links'
import { lookupSoundCloud } from './lookup'

type Downloaded = {
  path: string
  tags: Tags
  cover: string | null
  duration?: number
}

function downloadArgs(url: URL, folder: string, tools: Tools) {
  return [
    ...downloaderFlags,
    '--no-simulate',
    '--fragment-retries',
    '3',
    '--abort-on-unavailable-fragments',
    '--concurrent-fragments',
    '6',
    '--ffmpeg-location',
    tools.ffmpeg,
    '--format',
    audioFormat,
    '--paths',
    folder,
    '--output',
    'audio.%(ext)s',
    '--newline',
    '--progress',
    '--progress-template',
    `download:${progressPrefix}%(progress._percent_str)s`,
    '--print',
    'after_move:%(.{filepath,description,duration})j',
    '--',
    url.href,
  ]
}

function progressReporter(onProgress: (fraction: number) => void) {
  let previous = 0

  return (line: string) => {
    if (!line.startsWith(progressPrefix)) {
      return
    }

    const fraction = Number.parseFloat(line.slice(progressPrefix.length)) / 100

    if (fraction > previous && fraction < 1) {
      previous = fraction
      onProgress(fraction)
    }
  }
}

async function verifyRecording(filepath: unknown, folder: string) {
  if (
    typeof filepath !== 'string' ||
    !isAbsolute(filepath) ||
    !recordingFilename.test(basename(filepath))
  ) {
    throw new Error(metadataErrors.file)
  }

  const [path, root, stat] = await Promise.all([
    realpath(filepath),
    realpath(folder),
    lstat(filepath),
  ])

  if (!stat.isFile() || !stat.size || dirname(path) !== root) {
    throw new Error(metadataErrors.file)
  }

  return path
}

function parseReceipt(output: Buffer) {
  const line = output.toString('utf8').trim().split(/\r?\n/).at(-1)
  const receipt: unknown = JSON.parse(line ?? '')

  if (!receipt || typeof receipt !== 'object' || !('filepath' in receipt)) {
    throw new Error(metadataErrors.file)
  }

  const description = 'description' in receipt ? receipt.description : undefined
  const duration = 'duration' in receipt ? receipt.duration : undefined

  return { filepath: receipt.filepath, description, duration }
}

async function verifyReceipt(output: Buffer, folder: string) {
  try {
    const { filepath, description, duration } = parseReceipt(output)
    const path = await verifyRecording(filepath, folder)
    const comment = typeof description === 'string' ? description.trim() : ''
    const hasDuration = typeof duration === 'number' && duration > 0 && Number.isFinite(duration)

    return { path, comment, ...(hasDuration ? { duration } : {}) }
  } catch (cause) {
    throw new Error(metadataErrors.file, { cause })
  }
}

export async function downloadTrack(
  link: string,
  folder: string,
  ...job: MediaJobArgs
): Promise<Downloaded> {
  const { tools, signal, onProgress } = resolveMediaJob(job)
  signal.throwIfAborted()
  onProgress(0)
  const { url, metadata } = await lookupSoundCloud(parseLink(link, true), tools, signal, true)
  const args = downloadArgs(url, folder, tools)
  const output = await runTool(tools.ytDlp, args, signal, {
    onLine: progressReporter(onProgress),
  }).catch((cause: unknown) => {
    signal.throwIfAborted()
    throw new Error(metadataErrors.download, { cause })
  })
  const { comment, ...recording } = await verifyReceipt(output, folder)
  signal.throwIfAborted()
  const { title, artist, cover } = metadata
  onProgress(1)

  return { ...recording, tags: { title, artist, comment }, cover }
}
