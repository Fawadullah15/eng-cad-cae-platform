import { IpcMain } from 'electron'
import { spawn } from 'child_process'
import { join } from 'path'
import { tmpdir } from 'os'
import { writeFile, mkdir } from 'fs/promises'
import { existsSync } from 'fs'
import type { FEASetup, SolverResult } from '../../shared/types/simulation'

export function registerSolverHandlers(ipcMain: IpcMain): void {
  /**
   * Run a CalculiX FEA job.
   * Expects a pre-written .inp file at inpPath.
   */
  ipcMain.handle('solver:runFEA', async (event, inpPath: string): Promise<SolverResult> => {
    return new Promise((resolve, reject) => {
      const workDir = dirname(inpPath)
      const baseName = inpPath.replace(/\.inp$/i, '')

      // Try to find ccx binary in common locations
      const ccxCandidates = [
        'ccx',
        'ccx_2.21',
        'C:\\CalculiX\\bin\\ccx.exe',
        'C:\\Program Files\\CalculiX\\ccx.exe',
        '/usr/local/bin/ccx',
        '/usr/bin/ccx'
      ]
      const ccxBin = ccxCandidates[0] // Will be refined with which/where in Phase 4

      const proc = spawn(ccxBin, ['-i', baseName], {
        cwd: workDir,
        shell: true
      })

      const logs: string[] = []
      let errorOutput = ''

      proc.stdout.on('data', (data: Buffer) => {
        const line = data.toString()
        logs.push(line)
        event.sender.send('solver:log', { type: 'stdout', line })
      })

      proc.stderr.on('data', (data: Buffer) => {
        errorOutput += data.toString()
        event.sender.send('solver:log', { type: 'stderr', line: data.toString() })
      })

      proc.on('close', (code) => {
        if (code === 0) {
          resolve({ success: true, logs, frdPath: `${baseName}.frd` })
        } else {
          resolve({
            success: false,
            logs,
            error: `CalculiX exited with code ${code}. ${errorOutput}`
          })
        }
      })

      proc.on('error', (err) => {
        resolve({
          success: false,
          logs,
          error: `Failed to start CalculiX: ${err.message}. Please install CalculiX and ensure 'ccx' is on your PATH.`
        })
      })
    })
  })

  ipcMain.handle('solver:cancel', async () => {
    // Will store process ref for cancellation in Phase 4
    return { cancelled: true }
  })

  ipcMain.handle('solver:checkAvailability', async (): Promise<Record<string, boolean>> => {
    const check = (bin: string): Promise<boolean> =>
      new Promise((res) => {
        const p = spawn(process.platform === 'win32' ? 'where' : 'which', [bin], { shell: true })
        p.on('close', (code) => res(code === 0))
        p.on('error', () => res(false))
      })

    const [ccx, gmsh, openfoam] = await Promise.all([
      check('ccx'),
      check('gmsh'),
      check('simpleFoam')
    ])

    return { calculix: ccx, gmsh, openfoam }
  })
}

function dirname(p: string): string {
  return join(p, '..')
}
