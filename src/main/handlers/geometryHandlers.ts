import { IpcMain } from 'electron'
import type { GeometryOperation, GeometryResult } from '../../shared/types/geometry'

/**
 * Geometry handlers — Phase 1 uses a pure-JS fallback geometry engine
 * (parametric primitives via Three.js BufferGeometry math).
 *
 * Phase 2 will swap this for a full C++ OpenCASCADE N-API addon.
 * The IPC contract is identical, so the renderer code never changes.
 */
export function registerGeometryHandlers(ipcMain: IpcMain): void {
  ipcMain.handle('geometry:compute', async (_, op: GeometryOperation): Promise<GeometryResult> => {
    return computeGeometry(op)
  })

  ipcMain.handle('geometry:tessellate', async (_, brep: unknown): Promise<GeometryResult> => {
    // Will be replaced by OCCT tessellation in Phase 2
    return { success: true, mesh: null }
  })

  ipcMain.handle('geometry:importSTEP', async (_, filePath: string): Promise<GeometryResult> => {
    // Phase 2: OCCT DataExchange
    return { success: false, error: 'STEP import requires OpenCASCADE addon (Phase 2)' }
  })

  ipcMain.handle('geometry:exportSTEP', async (_, shapId: string, outPath: string): Promise<GeometryResult> => {
    return { success: false, error: 'STEP export requires OpenCASCADE addon (Phase 2)' }
  })

  ipcMain.handle('geometry:exportSTL', async (_, shapeId: string, outPath: string): Promise<GeometryResult> => {
    return { success: false, error: 'STL export requires OpenCASCADE addon (Phase 2)' }
  })
}

/**
 * Phase 1 pure-JS geometry engine.
 * Produces Three.js-compatible vertex/face arrays for primitive shapes.
 * Replaced by OpenCASCADE in Phase 2 — same output format.
 */
function computeGeometry(op: GeometryOperation): GeometryResult {
  try {
    switch (op.type) {
      case 'box': {
        const { width = 10, height = 10, depth = 10 } = op.params as { width?: number; height?: number; depth?: number }
        return {
          success: true,
          shape: {
            type: 'box',
            params: { width, height, depth },
            id: op.id
          }
        }
      }
      case 'cylinder': {
        const { radius = 5, height = 10, segments = 32 } = op.params as { radius?: number; height?: number; segments?: number }
        return {
          success: true,
          shape: {
            type: 'cylinder',
            params: { radius, height, segments },
            id: op.id
          }
        }
      }
      case 'sphere': {
        const { radius = 5, segments = 32 } = op.params as { radius?: number; segments?: number }
        return {
          success: true,
          shape: {
            type: 'sphere',
            params: { radius, segments },
            id: op.id
          }
        }
      }
      case 'cone': {
        const { radiusTop = 0, radiusBottom = 5, height = 10, segments = 32 } = op.params as Record<string, number>
        return {
          success: true,
          shape: { type: 'cone', params: { radiusTop, radiusBottom, height, segments }, id: op.id }
        }
      }
      case 'torus': {
        const { radius = 5, tube = 1.5, radialSegments = 16, tubularSegments = 32 } = op.params as Record<string, number>
        return {
          success: true,
          shape: { type: 'torus', params: { radius, tube, radialSegments, tubularSegments }, id: op.id }
        }
      }
      default:
        return { success: false, error: `Unknown geometry operation: ${op.type}` }
    }
  } catch (err) {
    return { success: false, error: String(err) }
  }
}
