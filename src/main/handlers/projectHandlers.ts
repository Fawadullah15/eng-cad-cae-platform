import { IpcMain } from 'electron'
import { readFile, writeFile, mkdir } from 'fs/promises'
import { existsSync } from 'fs'
import { join, dirname } from 'path'
import type { ProjectDocument } from '../../shared/types/project'

export function registerProjectHandlers(ipcMain: IpcMain): void {
  ipcMain.handle('project:save', async (_, filePath: string, project: ProjectDocument): Promise<void> => {
    const dir = dirname(filePath)
    if (!existsSync(dir)) await mkdir(dir, { recursive: true })
    await writeFile(filePath, JSON.stringify(project, null, 2), 'utf-8')
  })

  ipcMain.handle('project:load', async (_, filePath: string): Promise<ProjectDocument> => {
    if (!existsSync(filePath)) throw new Error(`Project not found: ${filePath}`)
    const raw = await readFile(filePath, 'utf-8')
    return JSON.parse(raw) as ProjectDocument
  })

  ipcMain.handle('project:getRecent', async (): Promise<string[]> => {
    // Placeholder — will use electron-store in Phase 2
    return []
  })
}
