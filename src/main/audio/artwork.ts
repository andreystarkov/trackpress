import { resolve } from 'node:path'

import type { Tools } from '../../contracts'
import { audioErrors, coverFilter, coverPrefix, ffmpegArgs, localInputArgs } from './constants'
import { runTool } from './process'

export async function prepareCover(
  source: string | Buffer,
  tools: Tools,
  signal: AbortSignal,
  streamIndex?: number,
): Promise<string> {
  const input =
    typeof source === 'string'
      ? [...localInputArgs, resolve(source)]
      : ['-protocol_whitelist', 'pipe', '-i', 'pipe:0']
  const args = [
    ...ffmpegArgs,
    '-threads',
    '1',
    ...input,
    '-map',
    `0:${streamIndex ?? 'v:0'}`,
    '-frames:v',
    '1',
    '-vf',
    coverFilter,
    '-c:v',
    'mjpeg',
    '-q:v',
    '2',
    '-pix_fmt',
    'yuvj420p',
    '-threads',
    '1',
    '-f',
    'image2pipe',
    'pipe:1',
  ]

  try {
    const bytes = await runTool(tools.ffmpeg, args, signal, {
      input: Buffer.isBuffer(source) ? source : undefined,
    })

    if (!bytes.length) {
      throw new Error(audioErrors.invalidCover)
    }

    return coverPrefix + bytes.toString('base64')
  } catch (cause) {
    signal.throwIfAborted()

    if (cause instanceof Error && cause.message === audioErrors.toolMissing) {
      throw cause
    }

    throw new Error(audioErrors.invalidCover, { cause })
  }
}
