import { app, BrowserWindow, ipcMain, dialog, shell } from 'electron'
import { join } from 'path'
import { registerGeometryHandlers } from './handlers/geometryHandlers'
import { registerProjectHandlers } from './handlers/projectHandlers'
import { registerSolverHandlers } from './handlers/solverHandlers'
import { registerFileHandlers } from './handlers/fileHandlers'

let mainWindow: BrowserWindow | null = null
const isDev = !app.isPackaged

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 1600,
    height: 1000,
    minWidth: 1200,
    minHeight: 700,
    show: false,
    backgroundColor: '#12141a',
    titleBarStyle: 'hidden',
    titleBarOverlay: {
      color: '#12141a',
      symbolColor: '#94a3b8',
      height: 36
    },
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false,
      contextIsolation: true,
      nodeIntegration: false
    }
  })

  mainWindow.on('ready-to-show', () => {
    mainWindow!.show()
    if (isDev) {
      mainWindow!.webContents.openDevTools({ mode: 'detach' })
    }
  })

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url)
    return { action: 'deny' }
  })

  if (isDev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

app.whenReady().then(() => {
  if (process.platform === 'win32') {
    app.setAppUserModelId('com.eng-platform')
  }

  // Register IPC handlers
  registerGeometryHandlers(ipcMain)
  registerProjectHandlers(ipcMain)
  registerSolverHandlers(ipcMain)
  registerFileHandlers(ipcMain, dialog)

  createWindow()

  app.on('activate', function () {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

export { mainWindow }
