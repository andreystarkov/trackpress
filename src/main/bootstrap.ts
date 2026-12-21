import { join } from 'node:path'

import {
  app,
  BrowserWindow,
  Menu,
  nativeImage,
  nativeTheme,
  type MenuItemConstructorOptions,
} from 'electron'

import { channels } from '../contracts/channels'
import { iconPath, isMac } from './constants'
import { attachWorkspace } from './ipc'
import { isRussian } from './language'

function setupMenu(win: BrowserWindow) {
  const ru = isRussian()
  const template: MenuItemConstructorOptions[] = [
    {
      label: ru ? 'Файл' : 'File',
      submenu: [
        {
          label: ru ? 'Добавить аудиофайлы…' : 'Add Audio Files…',
          accelerator: 'CmdOrCtrl+O',
          click: () => {
            if (!win.isDestroyed()) {
              win.webContents.send(channels.onAdd)
            }
          },
        },
        { type: 'separator' },
        { role: isMac ? 'close' : 'quit' },
      ],
    },
    { role: 'editMenu' },
    {
      label: ru ? 'Вид' : 'View',
      submenu: [
        { role: 'resetZoom' },
        { role: 'zoomIn' },
        { role: 'zoomOut' },
        { type: 'separator' },
        { role: 'togglefullscreen' },
      ],
    },
    { role: 'windowMenu' },
  ]

  if (isMac) {
    template.unshift({ role: 'appMenu' })
  }

  Menu.setApplicationMenu(Menu.buildFromTemplate(template))
}

function openWorkspace() {
  const win = new BrowserWindow({
    title: 'Preparator 2',
    width: 1140,
    height: 808,
    minWidth: 890,
    minHeight: 660,
    backgroundColor: nativeTheme.shouldUseDarkColors ? '#121624' : '#f4f6fa',
    show: false,
    icon: iconPath,
    autoHideMenuBar: true,
    ...(isMac
      ? ({ titleBarStyle: 'hiddenInset', trafficLightPosition: { x: 18, y: 23 } } as const)
      : {}),
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: true,
      contextIsolation: true,
      nodeIntegration: false,
      additionalArguments: isRussian() ? ['--preparator-ru'] : [],
    },
  })
  const dispose = attachWorkspace(win)
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }))
  win.webContents.on('will-frame-navigate', (event) => event.preventDefault())
  win.webContents.on('will-redirect', (event) => event.preventDefault())
  win.webContents.once('render-process-gone', () => {
    if (!win.isDestroyed()) {
      win.close()
    }
  })
  win.webContents.session.setPermissionRequestHandler((_contents, _permission, callback) =>
    callback(false),
  )
  win.webContents.session.setPermissionCheckHandler(() => false)
  win.once('ready-to-show', () => {
    if (!win.isDestroyed()) {
      win.show()
    }
  })
  let closing = false
  win.on('close', (event) => {
    event.preventDefault()

    if (closing) {
      return
    }

    closing = true
    void dispose().finally(() => {
      if (!win.isDestroyed()) {
        win.destroy()
      }
    })
  })
  win.once('closed', () => {
    if (!closing) {
      void dispose()
    }
  })
  setupMenu(win)

  if (!app.isPackaged && process.env.ELECTRON_RENDERER_URL) {
    void win.loadURL(process.env.ELECTRON_RENDERER_URL)
  } else {
    void win.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

app.setName('Preparator 2')
void app.whenReady().then(() => {
  if (!app.isPackaged && isMac) {
    app.dock?.setIcon(nativeImage.createFromPath(iconPath))
  }

  openWorkspace()
  app.on('activate', () => {
    if (!BrowserWindow.getAllWindows().length) {
      openWorkspace()
    }
  })
})
app.on('window-all-closed', () => app.quit())
