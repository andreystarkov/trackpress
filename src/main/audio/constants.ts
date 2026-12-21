export const maxOutputBytes = 24 * 1024 * 1024
export const maxNameBytes = 200
export const coverSize = 320
export const coverPrefix = 'data:image/jpeg;base64,'
export const maxCoverLength = 1024 * 1024
export const coverFilter = `crop='min(iw,ih)':'min(iw,ih)',scale=${coverSize}:${coverSize}:flags=lanczos,setsar=1`
export const ffmpegArgs = ['-hide_banner', '-loglevel', 'error', '-nostdin', '-n']
export const localInputArgs = ['-protocol_whitelist', 'file', '-i']
export const coverInputArgs = [
  '-protocol_whitelist',
  'pipe',
  '-f',
  'image2pipe',
  '-c:v',
  'mjpeg',
  '-i',
  'pipe:0',
]
export const coverOutputArgs = [
  '-map',
  '1:v:0',
  '-c:v',
  'copy',
  '-disposition:v:0',
  'attached_pic',
  '-metadata:s:v:0',
  'title=Cover (front)',
  '-metadata:s:v:0',
  'comment=Cover (front)',
]
export const mp3Args = ['-c:a', 'libmp3lame', '-b:a', '320k', '-ar', '44100', '-ac', '2']
export const flacArgs = ['-c:a', 'flac', '-compression_level', '5']
export const id3Args = ['-id3v2_version', '3', '-write_id3v1', '0']
export const reservedName = /^(?:con|prn|aux|nul|com[0-9¹²³]|lpt[0-9¹²³])(?:\s*\.|$)/i
export const lossyCodecs = new Set(['mp3', 'aac', 'opus', 'vorbis'])
export const noHardLinks = new Set(['EPERM', 'EXDEV', 'ENOSYS', 'ENOTSUP', 'EOPNOTSUPP'])

export const audioErrors = {
  toolMissing: 'A required media tool could not be started.',
  toolFailed: 'The media tool could not complete the operation.',
  tooLarge: 'The media tool returned too much data.',
  invalidAudio: 'Could not read the audio track.',
  invalidCover: 'Could not read the cover image.',
  incomplete: 'Add a title, an artist and a cover before exporting.',
  mp3Only: 'MP3 tracks can only be exported as MP3.',
  exportFailed: 'Could not export this track. Check the source file and the destination folder.',
  verificationFailed: 'The exported audio, tags or cover could not be verified.',
}

export const audioErrorTranslations: Record<string, string> = {
  [audioErrors.toolMissing]: 'Не удалось запустить программу обработки медиа.',
  [audioErrors.toolFailed]: 'Не удалось завершить обработку медиа.',
  [audioErrors.tooLarge]: 'Программа обработки медиа вернула слишком много данных.',
  [audioErrors.invalidAudio]: 'Не удалось прочитать аудиодорожку.',
  [audioErrors.invalidCover]: 'Не удалось прочитать обложку.',
  [audioErrors.incomplete]: 'Перед экспортом добавьте название, исполнителя и обложку.',
  [audioErrors.mp3Only]: 'Треки MP3 можно экспортировать только в MP3.',
  [audioErrors.exportFailed]:
    'Не удалось экспортировать трек. Проверьте исходный файл и папку назначения.',
  [audioErrors.verificationFailed]: 'Не удалось проверить аудио, теги или обложку после экспорта.',
}
