import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { mkdir, mkdtemp, readFile, realpath, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { basename, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'

import { _electron as electron } from 'playwright'

const [target, entry] = process.argv.slice(2)
assert(target, 'Pass the packaged executable, macOS .app bundle, or . for the local build')
const local = entry === '.' || target === '.'
const project = fileURLToPath(new URL('../', import.meta.url))
const run = promisify(execFile)
const formats = ['flac', 'mp3']
const tags = { artist: 'Тест', title: 'Morning', comment: 'Preparator 2' }
const jpeg = /^data:image\/jpeg;base64,.+/

function executablePath() {
  if (target === '.') {
    return undefined
  }

  const path = resolve(target)

  return path.endsWith('.app') ? join(path, 'Contents', 'MacOS', basename(path, '.app')) : path
}

async function fixtures(application, temporary, profile) {
  const runtime = await application.evaluate(({ app }) => ({
    packaged: app.isPackaged,
    resources: process.resourcesPath,
    arch: process.arch,
    profile: app.getPath('userData'),
  }))
  assert.equal(runtime.packaged, !local)
  assert.equal(await realpath(runtime.profile), await realpath(profile))
  const os = { darwin: 'mac', win32: 'win', linux: 'linux' }[process.platform]
  const bin = local
    ? join(project, 'vendor', `${os}-${runtime.arch}`)
    : join(runtime.resources, 'bin')
  const ffmpeg = join(bin, process.platform === 'win32' ? 'ffmpeg.exe' : 'ffmpeg')
  const generate = (input, options) =>
    run(ffmpeg, ['-nostdin', '-v', 'error', '-f', 'lavfi', '-i', input, ...options], {
      timeout: 10_000,
      windowsHide: true,
    })
  const audio = join(temporary, 'source.wav')
  const image = join(temporary, 'cover.png')
  const folder = join(temporary, 'Export files')
  await mkdir(folder)
  await generate('sine=frequency=440:duration=1', ['-c:a', 'pcm_s16le', audio])
  await generate('color=c=0x4561DF:s=640x480:d=0.1', ['-frames:v', '1', '-threads', '1', image])

  return { audio, image, folder }
}

async function importTracks(page, count) {
  const { tracks, errors } = await page.evaluate(() => window.preparator.chooseTracks())
  assert.deepEqual(errors, [])
  assert.equal(tracks.length, count)

  return tracks
}

async function check(application, temporary, profile) {
  const page = await application.firstWindow({ timeout: 15_000 })
  await page.waitForFunction(
    () => typeof window.preparator?.chooseTracks === 'function',
    undefined,
    {
      timeout: 10_000,
    },
  )
  const { audio, image, folder } = await fixtures(application, temporary, profile)
  const original = await readFile(audio)
  const names = formats.map((format) => `${tags.artist} - ${tags.title}.${format}`)
  const responses = [[audio], [image], [folder], names.map((name) => join(folder, name))]
  await application.evaluate(({ dialog }, choices) => {
    dialog.showOpenDialog = async () => {
      const filePaths = choices.shift()

      if (!filePaths) {
        throw new Error('Unexpected native file dialog')
      }

      return { canceled: false, filePaths }
    }
  }, responses)

  const [source] = await importTracks(page, 1)
  assert.equal(source.codec, 'pcm_s16le')
  assert.equal(source.cover, null)
  const cover = await page.evaluate(() => window.preparator.chooseCover())
  assert.match(cover, jpeg)
  assert.equal(await page.evaluate(() => window.preparator.chooseFolder()), true)

  const exportTrack = (id, format) =>
    page.evaluate((request) => window.preparator.exportTrack(request), {
      id,
      format,
      cover,
      tags: { ...tags, title: `${tags.title}.flac`, artist: `${tags.artist}.mp3` },
    })

  for (const [index, format] of formats.entries()) {
    const output = await exportTrack(source.id, format)
    assert.equal(output.name, names[index])
  }

  const tracks = await importTracks(page, formats.length)

  for (const [index, track] of tracks.entries()) {
    assert.equal(track.codec, formats[index])
    assert.equal(track.mp3Only, track.codec === 'mp3')
    assert.deepEqual(track.tags, tags)
    assert.match(track.cover, jpeg)
    assert(Math.abs(track.duration - 1) < 0.1)
  }

  await assert.rejects(exportTrack(tracks.find((track) => track.mp3Only).id, 'flac'))
  await page.evaluate(
    (ids) => window.preparator.remove(ids),
    [source.id, ...tracks.map((track) => track.id)],
  )
  assert(original.equals(await readFile(audio)), 'The source WAV was modified')
}

const temporary = await mkdtemp(join(tmpdir(), 'preparator-check-'))
const profile = join(temporary, 'profile')
const env = { ...process.env }
delete env.ELECTRON_RUN_AS_NODE
delete env.ELECTRON_RENDERER_URL

async function closeApplication(application) {
  if (!application) {
    return
  }

  try {
    await application.close()
  } catch (error) {
    const child = application.process()

    if (child.exitCode === null && child.signalCode === null) {
      child.kill('SIGKILL')
    }

    throw error
  }
}

let application
let watchdog

try {
  await mkdir(profile)
  application = await electron.launch({
    executablePath: executablePath(),
    cwd: project,
    args: [...(local ? ['.'] : []), `--user-data-dir=${profile}`],
    timeout: 90_000,
    env,
  })
  watchdog = setTimeout(() => application.process().kill('SIGKILL'), 45_000)
  await check(application, temporary, profile)
} finally {
  try {
    await closeApplication(application)
  } finally {
    clearTimeout(watchdog)
    await rm(temporary, { recursive: true, force: true, maxRetries: 5 })
  }
}

console.log(
  'WAV → FLAC and MP3 verified with tags, embedded front covers and original audio preserved.',
)
