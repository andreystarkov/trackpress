export const soundCloudArtistTitle = /^(.+?)\s+[-–—]\s+(.+)$/u
export const soundCloudVersionSuffix =
  /^(?:radio edit|extended mix|original mix|instrumental|live|remix|remastered(?: \d{4})?)$/iu

export const metadataErrors = {
  link: 'Paste one SoundCloud or Bandcamp link.',
  soundCloud: 'Paste a link to a SoundCloud track or playlist.',
  track: 'Use a link to an individual SoundCloud track.',
  shortLink: 'Could not open this share link. Paste the full SoundCloud track URL.',
  soundCloudPage: 'Could not read the SoundCloud track. Check the link and try again.',
  playlistCover: 'The playlist has no available cover. Paste a track link to get tags.',
  bandcamp: 'Paste a link to a Bandcamp track or album.',
  bandcampPage: 'Could not read the Bandcamp page. Check the link and try again.',
  download:
    'Could not download the full SoundCloud track. Check that the link plays in your browser.',
  file: 'The downloaded audio file could not be located.',
} as const

export const metadataErrorsRu: Record<
  (typeof metadataErrors)[keyof typeof metadataErrors],
  string
> = {
  [metadataErrors.link]: 'Вставьте одну ссылку на SoundCloud или Bandcamp.',
  [metadataErrors.soundCloud]: 'Вставьте ссылку на трек или плейлист SoundCloud.',
  [metadataErrors.track]: 'Укажите ссылку на отдельный трек SoundCloud.',
  [metadataErrors.shortLink]:
    'Не удалось открыть короткую ссылку. Вставьте полную ссылку на трек SoundCloud.',
  [metadataErrors.soundCloudPage]:
    'Не удалось получить данные SoundCloud. Проверьте ссылку и повторите попытку.',
  [metadataErrors.playlistCover]:
    'Обложка плейлиста недоступна. Для загрузки тегов вставьте ссылку на трек.',
  [metadataErrors.bandcamp]: 'Вставьте ссылку на трек или альбом Bandcamp.',
  [metadataErrors.bandcampPage]:
    'Не удалось прочитать страницу Bandcamp. Проверьте ссылку и повторите попытку.',
  [metadataErrors.download]:
    'Не удалось скачать трек SoundCloud целиком. Проверьте, воспроизводится ли он в браузере.',
  [metadataErrors.file]: 'Не удалось найти загруженный аудиофайл.',
}

export const soundCloudHosts = new Set(['soundcloud.com', 'm.soundcloud.com', 'www.soundcloud.com'])
export const shareHosts = new Set(['on.soundcloud.com', 'snd.sc'])
export const soundCloudTabs = new Set(['likes', 'reposts', 'comments', 'recommended'])
export const soundCloudApiHosts = new Set(['api.soundcloud.com', 'api-v2.soundcloud.com'])
export const maxLinkLength = 8192
export const maxRedirects = 5
export const redirectCodes = new Set([301, 302, 303, 307, 308])
export const requestTimeout = 15_000
export const totalTimeout = 30_000
export const soundCloudEndpoint = 'https://soundcloud.com/oembed'
export const soundCloudImageHost = '.sndcdn.com'
export const bandcampImageHost = '.bcbits.com'
export const maxResponseBytes = {
  soundCloud: 512 * 1024,
  bandcamp: 6 * 1024 * 1024,
  share: 512 * 1024,
  soundCloudCover: 8 * 1024 * 1024,
  bandcampCover: 8 * 1024 * 1024,
}

export const downloaderFlags = [
  '--ignore-config',
  '--no-plugin-dirs',
  '--no-cache-dir',
  '--no-update',
  '--no-playlist',
  '--quiet',
  '--no-colors',
  '--socket-timeout',
  '20',
  '--retries',
  '2',
]
export const progressPrefix = 'preparator-download:'
export const recordingFilename = /^audio\.[a-z0-9]+$/i
export const audioFormat = 'download/bestaudio[format_id!*=preview]/best[format_id!*=preview]'
export const bandcampScripts =
  /<script\b[^>]*\btype\s*=\s*['"]application\/ld\+json['"][^>]*>([\s\S]*?)<\/script\s*>/gi
