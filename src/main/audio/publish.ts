import { constants, copyFile, link } from 'node:fs/promises'
import { resolve } from 'node:path'

import type { AudioInfo, Tags } from '../../contracts'
import { maxNameBytes, noHardLinks, reservedName } from './constants'

export function outputStem(tags: Tags) {
  const name = `${tags.artist} - ${tags.title}`
    .normalize('NFC')
    .replace(/[\\/:*?"<>|]/g, '_')
    .replace(/^[. ]+/, '')
  let stem = ''

  for (const char of name) {
    const safeChar = char.charCodeAt(0) < 32 ? '_' : char

    if (Buffer.byteLength(stem + safeChar) > maxNameBytes) {
      break
    }

    stem += safeChar
  }

  stem = stem.replace(/[. ]+$/, '')

  if (reservedName.test(stem)) {
    return `_${stem}`
  }

  return stem || 'Track'
}

async function publishNewFile(source: string, destination: string) {
  try {
    await link(source, destination)
  } catch (error) {
    if (!noHardLinks.has((error as NodeJS.ErrnoException).code ?? '')) {
      throw error
    }

    await copyFile(source, destination, constants.COPYFILE_EXCL)
  }
}

export async function publishTrack(
  staged: string,
  folder: string,
  { tags, format }: Pick<AudioInfo, 'tags' | 'format'>,
  signal: AbortSignal,
) {
  const stem = outputStem(tags)

  for (let index = 1; ; index++) {
    signal.throwIfAborted()
    const suffix = index === 1 ? '' : ` (${index})`
    const output = resolve(folder, `${stem}${suffix}.${format}`)

    try {
      await publishNewFile(staged, output)

      return output
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'EEXIST') {
        throw error
      }
    }
  }
}
