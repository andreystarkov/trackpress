import { randomUUID } from 'node:crypto'
import { mkdtemp, realpath, rm, stat } from 'node:fs/promises'
import { basename, extname, isAbsolute, join } from 'node:path'

import { app } from 'electron'

import {
  cleanTag,
  type AudioInfo,
  type ExportRequest,
  type ImportResult,
  type Output,
  type Track,
} from '@contracts'

import { exportAudio, inspectAudio } from './audio'
import { coverPrefix, maxCoverLength } from './audio/constants'
import { maxTagSize, tools } from './constants'
import { describe, message } from './language'
import { downloadTrack } from './metadata'
import { parseLink } from './metadata/links'

type FileRef = { path: string; key: string; folder?: string }
type Source = FileRef & { info: Omit<AudioInfo, 'tags' | 'cover'> }
type Candidate = FileRef & { track: Track }
type Progress = (fraction: number) => void

function validTags(tags: ExportRequest['tags']) {
  if (!tags) {
    return false
  }

  const fields = [tags.title, tags.artist, tags.comment]
  const safe = fields.every(
    (value) => typeof value === 'string' && value.length <= maxTagSize && !value.includes('\0'),
  )

  return safe && Boolean(cleanTag(tags.title)) && Boolean(cleanTag(tags.artist))
}

function validate(source: Source | undefined, request: ExportRequest, folder: string | undefined) {
  if (
    !folder ||
    !source ||
    !['mp3', 'flac'].includes(request.format) ||
    (source.info.mp3Only && request.format !== 'mp3') ||
    typeof request.cover !== 'string' ||
    !request.cover.startsWith(coverPrefix) ||
    request.cover.length > maxCoverLength ||
    !validTags(request.tags)
  ) {
    throw new Error(message('invalid'))
  }

  return { source, folder }
}

export async function localFile(path: string) {
  if (typeof path !== 'string' || !isAbsolute(path) || path.includes('\0')) {
    throw new Error(message('invalid'))
  }

  const resolved = await realpath(path)
  const file = await stat(resolved, { bigint: true })

  if (!file.isFile()) {
    throw new Error(message('invalid'))
  }

  const key = file.ino ? `file:${file.dev}:${file.ino}` : resolved

  return { path: resolved, key }
}

export class Workspace {
  private readonly sources = new Map<string, Source>()
  private readonly queued = new Set<string>()
  private readonly downloading = new Set<string>()
  private readonly outputs = new Map<string, { path: string; source: string }>()
  private readonly temporary = new Set<string>()
  private folder?: string

  setFolder(path: string) {
    this.folder = path
  }

  private add({ track, ...file }: Candidate) {
    const { name, codec, duration, format, mp3Only } = track
    this.sources.set(track.id, {
      ...file,
      info: {
        name,
        codec,
        duration,
        format,
        mp3Only,
      },
    })
    this.queued.add(file.key)
    this.queued.add(file.path)

    return track
  }

  async importFiles(
    paths: string[],
    signal: AbortSignal,
    progress: Progress,
  ): Promise<ImportResult> {
    const pending: Candidate[] = []
    const errors: string[] = []
    const seen = new Set(this.queued)

    for (const [index, path] of paths.entries()) {
      signal.throwIfAborted()

      try {
        const file = await localFile(path)

        if (seen.has(file.key) || seen.has(file.path)) {
          throw new Error(message('duplicate'))
        }

        const info = await inspectAudio(file.path, tools, signal)
        signal.throwIfAborted()
        pending.push({ ...file, track: { ...info, id: randomUUID() } })
        seen.add(file.key)
        seen.add(file.path)
      } catch (error) {
        signal.throwIfAborted()
        errors.push(`${basename(path)} — ${describe(error)}`)
      }

      progress((index + 1) / paths.length)
    }

    signal.throwIfAborted()

    return { tracks: pending.map((candidate) => this.add(candidate)), errors }
  }

  async download(link: string, signal: AbortSignal, progress: Progress) {
    signal.throwIfAborted()
    const url = parseLink(link, true)
    const key = url.origin + url.pathname

    if (this.queued.has(key) || this.downloading.has(key)) {
      throw new Error(message('duplicate'))
    }

    this.downloading.add(key)

    try {
      return await this.downloadFile(link, key, signal, progress)
    } finally {
      this.downloading.delete(key)
    }
  }

  private async downloadFile(link: string, key: string, signal: AbortSignal, progress: Progress) {
    const folder = await mkdtemp(join(app.getPath('temp'), 'preparator-'))
    this.temporary.add(folder)

    try {
      signal.throwIfAborted()
      const data = await downloadTrack(link, folder, { tools, signal, onProgress: progress })
      const info = await inspectAudio(data.path, tools, signal)
      signal.throwIfAborted()

      if (data.duration && info.duration + Math.max(3, data.duration * 0.01) < data.duration) {
        throw new Error(message('partial'))
      }

      const tags = {
        title: data.tags.title || info.tags.title,
        artist: data.tags.artist || info.tags.artist,
        comment: data.tags.comment || info.tags.comment,
      }
      const track = {
        ...info,
        id: randomUUID(),
        tags,
        name: tags.title + extname(data.path),
        cover: data.cover || info.cover,
      }

      return this.add({
        track,
        path: data.path,
        key,
        folder,
      })
    } catch (error) {
      await this.discard(folder)
      throw error
    }
  }

  async export(request: ExportRequest, signal: AbortSignal, progress: Progress): Promise<Output> {
    signal.throwIfAborted()
    const { source, folder } = validate(this.sources.get(request?.id), request, this.folder)

    if (!source.folder && (await localFile(source.path)).key !== source.key) {
      throw new Error(message('missing'))
    }

    signal.throwIfAborted()
    const tags = {
      title: cleanTag(request.tags.title),
      artist: cleanTag(request.tags.artist),
      comment: request.tags.comment.trim(),
    }
    const path = await exportAudio(
      source.path,
      folder,
      {
        ...source.info,
        tags,
        format: request.format,
        cover: request.cover,
      },
      { tools, signal, onProgress: progress },
    )
    const id = randomUUID()
    this.outputs.set(id, { path, source: request.id })

    return { id, name: basename(path) }
  }

  getOutput(id: string) {
    const output = this.outputs.get(id)

    if (!output) {
      throw new Error(message('missing'))
    }

    return output.path
  }

  async remove(ids: string[]) {
    const removed = new Set(ids)

    for (const id of removed) {
      const source = this.sources.get(id)

      if (!source) {
        continue
      }

      this.sources.delete(id)
      this.queued.delete(source.key)
      this.queued.delete(source.path)

      if (source.folder) {
        await this.discard(source.folder)
      }
    }

    for (const [key, value] of this.outputs) {
      if (removed.has(value.source)) {
        this.outputs.delete(key)
      }
    }
  }

  private async discard(folder: string) {
    try {
      await rm(folder, { force: true, recursive: true, maxRetries: 3 })
      this.temporary.delete(folder)
    } catch {
      return
    }
  }

  async dispose() {
    this.sources.clear()
    this.queued.clear()
    this.outputs.clear()
    this.folder = undefined
    await Promise.all([...this.temporary].map((folder) => this.discard(folder)))
  }
}
