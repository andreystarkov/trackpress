import type { MediaJob, MediaJobArgs } from './types'

export function resolveMediaJob(args: MediaJobArgs): MediaJob {
  if (args.length === 1) {
    return args[0]
  }

  const [tools, signal, onProgress] = args

  return { tools, signal, onProgress }
}
