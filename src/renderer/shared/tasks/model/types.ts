export type Notice = { kind: 'info' | 'success' | 'error'; message: string; details?: string[] }
export type TaskContext = {
  cancelled: () => boolean
  step: (index: number, total: number, detail?: string) => void
  notify: (notice: Notice) => void
}
export type TaskState = {
  job: {
    label: string
    detail: string
    index: number
    total: number
    fraction: number
    stopping: boolean
  } | null
  notice: Notice | null
  notify: (notice: Notice | null) => void
  start: (label: string) => void
  progress: (value: number) => void
  stop: () => void
  end: () => void
  step: TaskContext['step']
}
