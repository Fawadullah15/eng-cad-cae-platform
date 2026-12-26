import { IpcMain, dialog as electronDialog } from 'electron'
import { readFile, writeFile } from 'fs/promises'
import { existsSync } from 'fs'

export function registerFileHandlers(ipcMain: IpcMain, dialog: typeof electronDialog): void {
  ipcMain.handle('file:openDialog', async (_, filters?: Electron.FileFilter[]) => {
    const result = await dialog.showOpenDialog({
      properties: ['openFile'],
      filters: filters ?? [
        { name: 'Engineering Files', extensions: ['step', 'stp', 'iges', 'igs', 'stl', 'obj', 'ecad'] },
        { name: 'STEP Files', extensions: ['step', 'stp'] },
        { name: 'IGES Files', extensions: ['iges', 'igs'] },
        { name: 'STL Files', extensions: ['stl'] },
        { name: 'All Files', extensions: ['*'] }
      ]
    })
    if (result.canceled) return null
    return result.filePaths[0]
  })

  ipcMain.handle('file:saveDialog', async (_, defaultName?: string, filters?: Electron.FileFilter[]) => {
    const result = await dialog.showSaveDialog({
      defaultPath: defaultName,
      filters: filters ?? [
        { name: 'Engineering Platform Project', extensions: ['ecad'] },
        { name: 'STEP Files', extensions: ['step'] },
        { name: 'STL Files', extensions: ['stl'] }
      ]
    })
    if (result.canceled) return null
    return result.filePath
  })

  ipcMain.handle('file:read', async (_, filePath: string): Promise<string> => {
    if (!existsSync(filePath)) throw new Error(`File not found: ${filePath}`)
    return readFile(filePath, 'utf-8')
  })

  ipcMain.handle('file:readBinary', async (_, filePath: string): Promise<Uint8Array> => {
    if (!existsSync(filePath)) throw new Error(`File not found: ${filePath}`)
    const buf = await readFile(filePath)
    return new Uint8Array(buf)
  })

  ipcMain.handle('file:write', async (_, filePath: string, content: string): Promise<void> => {
    await writeFile(filePath, content, 'utf-8')
  })

  ipcMain.handle('file:exists', (_, filePath: string): boolean => {
    return existsSync(filePath)
  })
}
