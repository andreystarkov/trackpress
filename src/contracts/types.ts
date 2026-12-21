export type Tags = { title: string; artist: string; comment: string }
export type Format = 'mp3' | 'flac'
export type AudioInfo = {
  name: string
  tags: Tags
  duration: number
  codec: string
  mp3Only: boolean
  format: Format
  cover: string | null
}
export type Tools = { ffmpeg: string; ffprobe: string; ytDlp: string }
export type RemoteMetadata = {
  title: string
  artist: string
  cover: string | null
  kind: 'track' | 'album' | 'playlist'
}
export type Track = AudioInfo & { id: string }
export type Language = 'en' | 'ru'
export type Appearance = 'light' | 'dark' | 'system'
export type Output = { id: string; name: string }
export type ExportRequest = {
  id: string
  tags: Tags
  format: Format
  cover: string
}
export type Progress = { fraction: number; job: string }
export type ImportResult = { tracks: Track[]; errors: string[] }
export type Donor = RemoteMetadata & { name: string }
export type Platform = 'mac' | 'windows' | 'linux'
export type DownloadRequest = { id: string; link: string }
export type Desktop = {
  language: Language
  platform: Platform
  chooseTracks: () => Promise<ImportResult>
  drop: (files: File[]) => Promise<ImportResult | string>
  chooseCover: () => Promise<string | null>
  chooseDonors: () => Promise<Donor[]>
  download: (request: DownloadRequest) => Promise<Track>
  cancelDownload: (id: string) => void
  onDownloadProgress: (handle: (progress: Progress) => void) => () => void
  lookup: (link: string) => Promise<RemoteMetadata>
  chooseFolder: () => Promise<boolean>
  exportTrack: (request: ExportRequest) => Promise<Output>
  reveal: (output: string) => Promise<void>
  drag: (outputs: string[]) => void
  remove: (ids: string[]) => Promise<void>
  cancel: () => void
  onProgress: (handle: (progress: Progress) => void) => () => void
  onAdd: (handle: () => void) => () => void
}
