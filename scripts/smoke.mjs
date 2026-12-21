import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { mkdir, mkdtemp, readdir, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { promisify } from 'node:util'

import { _electron as electron } from 'playwright'

const run = promisify(execFile)
const root = await mkdtemp(join(tmpdir(), 'preparator-ui-'))
const profile = join(root, 'profile')
const output = join(root, 'export')
const os = { darwin: 'mac', win32: 'win', linux: 'linux' }[process.platform]
const exe = process.platform === 'win32' ? '.exe' : ''
const tools = join(process.cwd(), 'vendor', `${os}-${process.arch}`)
const wave = join(root, 'Beckhäuser - Meditation.wav')
const mp3 = join(root, 'Kekoriy - Abstracted .72.mp3')
const source = join(root, 'donor.mp3')
const playlist = 'https://soundcloud.com/utrorec/utro-podcast-valentina'
const env = { ...process.env }
const executablePath = process.env.PREPARATOR_EXECUTABLE
const locale = process.env.TEST_LOCALE
const args = [
  ...(executablePath ? [] : ['.']),
  '--disable-backgrounding-occluded-windows',
  `--user-data-dir=${profile}`,
]

if (locale) {
  args.push(`--lang=${locale}`)

  if (process.platform === 'darwin') {
    args.push('-AppleLanguages', `(${locale})`)
  }
}

delete env.ELECTRON_RUN_AS_NODE
delete env.ELECTRON_RENDERER_URL

async function generate() {
  await Promise.all([mkdir(profile), mkdir(output)])
  const args = ['-nostdin', '-v', 'error', '-f', 'lavfi', '-i', 'sine=frequency=440:duration=2']
  const ffmpeg = join(tools, `ffmpeg${exe}`)
  await run(ffmpeg, [...args, wave])
  await run(ffmpeg, [...args, mp3])
  await run(ffmpeg, [
    ...args,
    '-f',
    'lavfi',
    '-i',
    'color=c=0x2840ae:s=320x320:d=0.01',
    '-map',
    '0:a',
    '-map',
    '1:v',
    '-c:v',
    'mjpeg',
    '-disposition:v',
    'attached_pic',
    '-metadata',
    'artist=Guest',
    '-metadata',
    'title=Shared song',
    source,
  ])
}

async function moveSecondTrackToTop(rows) {
  const marker = await rows.evaluateAll(([first, second]) => {
    const { DataTransfer, DragEvent } = first.ownerDocument.defaultView
    const dataTransfer = new DataTransfer()
    const { left, top } = first.getBoundingClientRect()
    const options = {
      bubbles: true,
      cancelable: true,
      dataTransfer,
      clientX: left + 60,
      clientY: top + 6,
    }
    second.dispatchEvent(new DragEvent('dragstart', options))
    first.dispatchEvent(new DragEvent('dragover', options))
    const insertion = first.dataset.insert
    first.dispatchEvent(new DragEvent('drop', options))
    second.dispatchEvent(new DragEvent('dragend', options))

    return insertion
  })
  assert.equal(marker, 'before')
  assert.equal(await rows.first().getAttribute('data-insert'), null)
}

async function test(app) {
  const page = await app.firstWindow()
  page.setDefaultTimeout(15000)
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.locator('main').waitFor()
  const ru = await page.evaluate(() => document.documentElement.lang === 'ru')

  if (locale) {
    assert.equal(ru, locale === 'ru')
  }

  const phrase = (en, translation) => (ru ? translation : en)
  const getButton = (name, parent = page) => parent.getByRole('button', { name, exact: true })
  const press = async (name, parent) => getButton(name, parent).press('Enter')
  const rows = page.getByRole('option')
  const textbox = (label) => page.getByRole('textbox', { name: label, exact: true })
  const title = textbox(phrase('Title', 'Название'))
  const artist = textbox(phrase('Artist', 'Исполнитель'))
  const comment = textbox(phrase('Comment', 'Комментарий'))
  const importField = textbox(
    phrase('SoundCloud or Bandcamp link', 'Ссылка на SoundCloud или Bandcamp'),
  )
  const ready = page.getByRole('button', {
    name: phrase('Drag to Telegram', 'Перетащите в Telegram'),
  })
  const idle = () => page.getByRole('status').waitFor({ state: 'hidden' })
  await app.evaluate(
    ({ dialog, BrowserWindow }, prompts) => {
      dialog.showOpenDialog = async () => {
        const filePaths = prompts.shift()

        if (!filePaths) {
          throw new Error('Unexpected picker')
        }

        return { canceled: false, filePaths }
      }
      const window = BrowserWindow.getAllWindows()[0]
      window.webContents.startDrag = (item) => {
        globalThis.lastDrag = item.files
      }
    },
    [[source], [output], [output], [output]],
  )
  const cdp = await page.context().newCDPSession(page)
  const data = { items: [], files: [wave, mp3], dragOperationsMask: 1 }

  for (const type of ['dragEnter', 'dragOver', 'drop']) {
    await cdp.send('Input.dispatchDragEvent', {
      type,
      x: 540,
      y: 320,
      data,
    })
  }

  await rows.nth(1).waitFor()
  assert.equal(await title.inputValue(), 'Meditation')
  const modifier = process.platform === 'darwin' ? 'Meta' : 'Control'
  await title.fill('First edit')
  await title.press('End')
  await page.keyboard.type(' with more text')
  await rows.first().focus()
  await page.keyboard.press(`${modifier}+z`)
  assert.equal(await title.inputValue(), 'Meditation')
  await page.keyboard.press(`${modifier}+Shift+z`)
  assert.equal(await title.inputValue(), 'First edit with more text')
  await press(phrase('Undo', 'Отменить действие'))
  assert.equal(await title.inputValue(), 'Meditation')
  await rows.first().press(`${modifier}+ArrowDown`)
  assert.match(await rows.nth(1).innerText(), /Meditation/)
  assert.equal(await rows.nth(1).evaluate((row) => row === document.activeElement), true)
  const preview = page.getByRole('region', { name: phrase('In Telegram', 'В Telegram') })
  const previewTracks = preview.locator('[data-preview-track]')
  assert.equal(await previewTracks.count(), 2)
  assert.match(await previewTracks.first().innerText(), /Abstracted/)
  await press(phrase('Preview post', 'Предпросмотр поста'))
  await page.getByRole('dialog').locator('[data-preview-track]').first().click()
  await page.getByRole('dialog').waitFor({ state: 'hidden' })
  assert.equal(await title.inputValue(), 'Abstracted .72')
  await previewTracks.nth(1).click()
  await page.waitForFunction(() => document.activeElement?.getAttribute('name') === 'title')
  assert.equal(await title.inputValue(), 'Meditation')
  await moveSecondTrackToTop(rows)
  await rows.first().filter({ hasText: 'Meditation' }).waitFor()
  assert.match(await rows.first().innerText(), /Meditation/)
  assert.match(await previewTracks.first().innerText(), /Meditation/)
  await comment.fill('Привет\nNotes')
  await rows.nth(1).press('Enter')
  assert.equal(await title.inputValue(), 'Abstracted .72')
  assert.equal(await getButton('FLAC').count(), 0)
  await press(phrase('Select all', 'Выбрать все'))
  assert.equal(
    await title.getAttribute('placeholder'),
    phrase('Different values', 'Разные значения'),
  )
  await press('MP3')
  await press('FLAC')
  const all = phrase('Export all (2)', 'Экспорт всех (2)')
  await press(all)
  await page.getByRole('alert').waitFor()
  await press(phrase('Select all', 'Выбрать все'))
  await press(phrase('Import options', 'Настройки импорта'))
  const dialog = page.getByRole('dialog')
  await press(phrase('Audio files', 'Аудиофайлы'), dialog)
  await press(phrase('Choose source files', 'Выбрать файлы'), dialog)
  await dialog.getByText('donor.mp3', { exact: true }).first().waitFor()
  await dialog.getByRole('checkbox').first().press('Space')
  await press(phrase('Apply', 'Применить'), dialog)
  await dialog.waitFor({ state: 'hidden' })
  assert.equal(await artist.inputValue(), 'Guest')
  assert.equal(await title.inputValue(), '')
  await rows.first().press('Enter')
  assert.equal(await comment.inputValue(), 'Привет\nNotes')
  await press(all)
  await ready.waitFor()
  await page.waitForFunction(() =>
    document.querySelector('footer [draggable=true] strong')?.textContent.endsWith('2'),
  )
  await idle()
  assert.deepEqual((await readdir(output)).sort(), [
    'Guest - Abstracted .72.mp3',
    'Guest - Meditation.flac',
  ])
  await rows.nth(1).press('Enter')
  await press(phrase('Export selection (1)', 'Только выбранные (1)'))
  await page.waitForFunction(() =>
    document.querySelector('footer [draggable=true] strong')?.textContent.endsWith('1'),
  )
  await ready.dispatchEvent('dragstart')
  const latest = await app.evaluate(() => globalThis.lastDrag)
  assert.equal(latest.length, 1)
  assert.match(latest[0], /Abstracted .72.*\.mp3$/)
  await importField.fill('https://example.com/unsupported')
  await importField.press('Enter')
  await page.getByRole('alert').waitFor()
  assert.equal(await title.inputValue(), 'Abstracted .72')

  if (process.env.METADATA_LIVE === '1') {
    await press(phrase('Select all', 'Выбрать все'))
    await importField.fill(playlist)
    await importField.press('Enter')
    await page.getByText('Valentina Kovalenko - Utro podcast', { exact: true }).waitFor()
    assert.equal(await title.inputValue(), 'Utro podcast')
    assert.equal(await artist.inputValue(), 'Valentina Kovalenko')
  }

  await app.evaluate(({ ipcMain }) => {
    ipcMain.removeHandler('intake:download')
    ipcMain.handle(
      'intake:download',
      (_event, { link }) =>
        new Promise((resolve) => {
          if (link.endsWith('second')) {
            resolve({ ok: false, cancelled: false, message: 'Test network error' })

            return
          }

          globalThis.finishDownload = () =>
            resolve({
              ok: true,
              value: {
                id: '85743750-919a-4cf5-81e2-de436ff3edbb',
                name: 'download.mp3',
                tags: { title: 'Downloaded', artist: 'Guest', comment: '' },
                duration: 60,
                codec: 'mp3',
                format: 'mp3',
                mp3Only: true,
                cover: null,
              },
            })
        }),
    )
  })
  await press(phrase('Add from SoundCloud', 'Добавить из SoundCloud'))
  const link = textbox(phrase('Paste a SoundCloud track link', 'Ссылка на трек SoundCloud'))
  await link.fill('https://soundcloud.com/artist/track\nhttps://soundcloud.com/artist/second')
  await link.press('Enter')
  const downloads = page.getByRole('list', { name: phrase('Downloads', 'Загрузки') })
  await downloads.getByText('Test network error').waitFor()
  await press(phrase('Close', 'Закрыть'), downloads)
  await rows.first().press('Enter')
  await press(phrase('Export selection (1)', 'Только выбранные (1)'))
  await page.getByRole('progressbar', { name: 'artist / track' }).waitFor()
  await page.waitForFunction(() =>
    document
      .querySelector('footer [draggable=true]')
      ?.getAttribute('title')
      ?.includes('Meditation'),
  )
  assert.equal((await readdir(output)).length, 4)
  assert.equal(await downloads.isVisible(), true)
  assert.equal(await title.isEnabled(), true)
  await rows.nth(1).press('Enter')
  assert.equal(await rows.nth(1).getAttribute('aria-selected'), 'true')
  await rows.first().click()
  assert.equal(await rows.first().getAttribute('aria-selected'), 'true')
  await press('MP3')
  assert.equal(await getButton('MP3').getAttribute('aria-pressed'), 'true')
  assert.equal(await getButton(all).isEnabled(), true)
  await rows.first().press('Delete')
  await press(phrase('Cancel', 'Отмена'), dialog)
  await dialog.waitFor({ state: 'hidden' })
  await title.fill('Still editing')
  await app.evaluate(() => globalThis.finishDownload())
  await rows.nth(2).waitFor()
  await idle()
  assert.equal(await title.evaluate((input) => document.activeElement === input), true)
  await page.keyboard.type(' here')
  assert.equal(await title.inputValue(), 'Still editing here')
  await rows.nth(2).press('Enter')
  assert.equal(await title.inputValue(), 'Downloaded')
  await rows.first().press('Enter')
  assert.equal(await title.inputValue(), 'Still editing here')

  await press(phrase('Dark', 'Тёмное'))
  assert.equal(await getButton(phrase('Dark', 'Тёмное')).getAttribute('aria-pressed'), 'true')
  await rows.first().press('Enter')
  await press(phrase('Select all', 'Выбрать все'))
  await press(phrase('Remove from queue', 'Убрать из списка'))
  await press(phrase('Remove (3)', 'Убрать (3)'), dialog)
  await getButton(phrase('Choose audio files', 'Выбрать аудиофайлы')).waitFor()
  assert.deepEqual(errors, [])
}

let app

try {
  await generate()
  app = await electron.launch({
    args,
    executablePath,
    env,
    timeout: 90000,
  })
  await test(app)
  console.log(
    'UI workflow passed. Editing, history, reorder, preview, export, queued downloads, focus, theme and removal verified.',
  )
} finally {
  await app?.close()
  await rm(root, { force: true, recursive: true, maxRetries: 3 })
}
