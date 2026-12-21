import { execFile, spawn, type ChildProcess } from 'node:child_process'
import { join } from 'node:path'
import { createInterface } from 'node:readline'

import type { ToolStreamArgs, ToolStreams } from '../types'
import { audioErrors, maxOutputBytes } from './constants'

function resolveStreams(args: ToolStreamArgs): ToolStreams {
  const [streams, input] = args

  if (typeof streams === 'object') {
    return streams
  }

  return { onLine: streams, input }
}

function stopProcess(child: ChildProcess) {
  if (!child.pid || child.exitCode !== null || child.signalCode !== null) {
    return
  }

  if (process.platform === 'win32') {
    const taskkill = join(process.env.SystemRoot ?? 'C:\\Windows', 'System32', 'taskkill.exe')
    execFile(taskkill, ['/PID', String(child.pid), '/T', '/F'], { windowsHide: true }, (error) => {
      if (error) {
        child.kill()
      }
    })

    return
  }

  try {
    process.kill(-child.pid, 'SIGKILL')
  } catch {
    child.kill('SIGKILL')
  }
}

export async function runTool(
  executable: string,
  args: string[],
  signal: AbortSignal,
  ...streams: ToolStreamArgs
): Promise<Buffer> {
  signal.throwIfAborted()
  const { onLine, input } = resolveStreams(streams)

  return new Promise((resolve, reject) => {
    const child = spawn(executable, args, {
      windowsHide: true,
      detached: process.platform !== 'win32',
    })
    const chunks: Buffer[] = []
    let bytes = 0
    let failure: Error | undefined
    const stop = () => stopProcess(child)
    signal.addEventListener('abort', stop, { once: true })
    child.once('error', (cause) => {
      failure = new Error(audioErrors.toolMissing, { cause })
    })
    child.once('close', (code) => {
      signal.removeEventListener('abort', stop)

      if (signal.aborted) {
        const cause: unknown = signal.reason
        reject(cause instanceof Error ? cause : new DOMException('Aborted', 'AbortError'))
      } else if (failure) {
        reject(failure)
      } else if (code !== 0) {
        reject(new Error(audioErrors.toolFailed))
      } else {
        resolve(Buffer.concat(chunks, bytes))
      }
    })
    child.stdout.on('data', (data: Buffer) => {
      if (failure) {
        return
      }

      bytes += data.length

      if (bytes > maxOutputBytes) {
        failure = new Error(audioErrors.tooLarge)
        stop()
      } else {
        chunks.push(data)
      }
    })

    if (onLine) {
      for (const stream of [child.stdout, child.stderr]) {
        createInterface({ input: stream, crlfDelay: Infinity }).on('line', (line) => {
          if (failure || signal.aborted) {
            return
          }

          try {
            onLine(line)
          } catch (error) {
            failure = error instanceof Error ? error : new Error(audioErrors.toolFailed)
            stop()
          }
        })
      }
    } else {
      child.stderr.resume()
    }

    child.stdin.on('error', () => {})
    child.stdin.end(input)
  })
}
