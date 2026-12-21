import type { Tools } from '@contracts'

export type MediaJob = {
  tools: Tools
  signal: AbortSignal
  onProgress: (fraction: number) => void
}

export type MediaJobArgs =
  [job: MediaJob] | [tools: Tools, signal: AbortSignal, onProgress: MediaJob['onProgress']]

export type ToolStreams = {
  onLine?: (line: string) => void
  input?: Buffer
}

export type ToolStreamArgs =
  [streams?: ToolStreams] | [onLine?: ToolStreams['onLine'], input?: Buffer]
