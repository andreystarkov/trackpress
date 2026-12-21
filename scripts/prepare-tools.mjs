import { createHash } from 'node:crypto'
import { createReadStream, createWriteStream } from 'node:fs'
import { chmod, mkdir, readFile, rename, rm } from 'node:fs/promises'
import { join } from 'node:path'
import { pipeline } from 'node:stream/promises'

import axios from 'axios'

const ffmpeg = JSON.parse(
  await readFile(new URL('./ffmpeg-checksums.json', import.meta.url), 'utf8'),
)
const releases = {
  mac: ['yt-dlp_macos', '57654854886d0398a798895aadf5173e2749fbb5e249b9f3728022ab376e11fb'],
  win: ['yt-dlp.exe', '622ed48023cac1daa52a3bf3a6ac38f03514de214b5f0fa069389fd0f6d17e5c'],
  'linux-x64': ['yt-dlp_linux', '249ddb058234276bc449b9cd9492aad9f133bda5923c61a9e39983ae114ef17d'],
  'linux-arm64': [
    'yt-dlp_linux_aarch64',
    'fb847a2e4a9ddc8cf5fcfb4bb7f42ba8969ecf72068def0278074f9d300bd13c',
  ],
}
const [platform = process.platform, arch = process.arch] = process.argv.slice(2)
const os = { darwin: 'mac', win32: 'win', linux: 'linux' }[platform]
const suffix = os === 'win' ? '.exe' : ''
const target = `${platform}-${arch}`
const folder = join('vendor', `${os}-${arch}`)
const ffmpegBase = 'https://github.com/eugeneware/ffmpeg-static/releases/download/b6.1.1/'
const ytBase = 'https://github.com/yt-dlp/yt-dlp/releases/download/2026.11.23/'

async function checksum(path) {
  const hash = createHash('sha256')

  for await (const chunk of createReadStream(path)) {
    hash.update(chunk)
  }

  return hash.digest('hex')
}

async function obtain(filename, url, digest, executable = true) {
  if (!digest) {
    throw new Error(`Missing checksum for ${filename}`)
  }

  const dest = join(folder, filename)
  const temp = `${dest}.tmp`

  if ((await checksum(dest).catch(() => null)) !== digest) {
    console.log(`Preparing ${dest}`)

    try {
      const response = await axios.get(url, { responseType: 'stream', timeout: 120000 })
      await pipeline(response.data, createWriteStream(temp))

      if ((await checksum(temp)) !== digest) {
        throw new Error(`Unexpected checksum for ${filename}`)
      }

      await rename(temp, dest)
    } catch (error) {
      throw new Error(`${filename} — ${error.message}`, { cause: error })
    } finally {
      await rm(temp, { force: true })
    }
  }

  if (executable) {
    await chmod(dest, 0o755)
  }
}

if (!ffmpeg[`ffmpeg-${target}`]) {
  throw new Error(`Unsupported tool target ${target}`)
}

const [file, hash] = releases[os] ?? releases[target]
await mkdir(folder, { recursive: true })
await Promise.all([
  ...['ffmpeg', 'ffprobe'].map((name) =>
    obtain(name + suffix, `${ffmpegBase + name}-${target}`, ffmpeg[`${name}-${target}`]),
  ),
  ...['LICENSE', 'README'].map((name) =>
    obtain(`FFmpeg.${name}`, `${ffmpegBase + target}.${name}`, ffmpeg[`${target}.${name}`], false),
  ),
  obtain(`yt-dlp${suffix}`, ytBase + file, hash),
])
console.log(`Verified ${folder}`)
