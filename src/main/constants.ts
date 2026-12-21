import { existsSync } from 'node:fs'
import { join } from 'node:path'

import { app } from 'electron'

import { audioExtensions, coverExtensions, type Tools } from '@contracts'

import { audioErrorTranslations } from './audio/constants'
import { metadataErrorsRu } from './metadata/constants'

export const isMac = process.platform === 'darwin'
const otherPlatform = process.platform === 'win32' ? 'win' : 'linux'
export const osName = isMac ? 'mac' : otherPlatform
export const suffix = process.platform === 'win32' ? '.exe' : ''
export const bin = app.isPackaged
  ? join(process.resourcesPath, 'bin')
  : join(app.getAppPath(), 'vendor', `${osName}-${process.arch}`)
export const iconPath = app.isPackaged
  ? join(process.resourcesPath, 'icon.png')
  : join(app.getAppPath(), 'build/icons/icon.png')

function tool(name: string) {
  const executable = name + suffix
  const local = join(bin, executable)

  return app.isPackaged || existsSync(local) ? local : executable
}

export const tools: Tools = {
  ffmpeg: tool('ffmpeg'),
  ffprobe: tool('ffprobe'),
  ytDlp: tool('yt-dlp'),
}
export const audioFilters = [
  { name: 'Audio', extensions: audioExtensions },
  { name: '*', extensions: ['*'] },
]
export const coverFilters = [{ name: 'Cover', extensions: coverExtensions }]
export const maxTagSize = 65536
export const mainErrors = {
  invalid: ['Check the selected files and tags.', 'Проверьте выбранные файлы и теги.'],
  busy: ['Another task is running.', 'Дождитесь окончания операции.'],
  cancelled: ['Operation cancelled.', 'Операция отменена.'],
  partial: [
    'Only a preview was available. Add the original audio file.',
    'Доступен только фрагмент. Добавьте исходный аудиофайл.',
  ],
  missing: ['The file is no longer available.', 'Файл больше не доступен.'],
  failed: ['Could not finish the operation.', 'Не удалось завершить операцию.'],
  duplicate: ['Already in the queue.', 'Уже в списке.'],
  denied: [
    'Check permissions for the file or folder.',
    'Проверьте права доступа к файлу или папке.',
  ],
  diskFull: ['There is not enough space on the disk.', 'Недостаточно места на диске.'],
} as const

export const publicMessages = [
  ...Object.values(mainErrors),
  ...Object.entries(audioErrorTranslations),
  ...Object.entries(metadataErrorsRu),
]
export const systemErrors = new Map<string, keyof typeof mainErrors>([
  ['ENOENT', 'missing'],
  ['ENOTDIR', 'missing'],
  ['EACCES', 'denied'],
  ['EPERM', 'denied'],
  ['EROFS', 'denied'],
  ['ENOSPC', 'diskFull'],
  ['EDQUOT', 'diskFull'],
])
