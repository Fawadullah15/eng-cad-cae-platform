import { contextBridge, ipcRenderer } from 'electron'

// Expose a typed, secure API surface to the renderer
contextBridge.exposeInMainWorld('api', {
  // --- File Operations ---
  file: {
    openDialog: (filters?: Electron.FileFilter[]) =>
      ipcRenderer.invoke('file:openDialog', filters),
    saveDialog: (defaultName?: string, filters?: Electron.FileFilter[]) =>
      ipcRenderer.invoke('file:saveDialog', defaultName, filters),
    read: (path: string) => ipcRenderer.invoke('file:read', path),
    readBinary: (path: string) => ipcRenderer.invoke('file:readBinary', path),
    write: (path: string, content: string) => ipcRenderer.invoke('file:write', path, content),
    exists: (path: string) => ipcRenderer.invoke('file:exists', path),
  },

  // --- Project ---
  project: {
    save: (path: string, project: unknown) => ipcRenderer.invoke('project:save', path, project),
    load: (path: string) => ipcRenderer.invoke('project:load', path),
    getRecent: () => ipcRenderer.invoke('project:getRecent'),
  },

  // --- Geometry Engine ---
  geometry: {
    compute: (op: unknown) => ipcRenderer.invoke('geometry:compute', op),
    tessellate: (brep: unknown) => ipcRenderer.invoke('geometry:tessellate', brep),
    importSTEP: (path: string) => ipcRenderer.invoke('geometry:importSTEP', path),
    exportSTEP: (shapeId: string, outPath: string) => ipcRenderer.invoke('geometry:exportSTEP', shapeId, outPath),
    exportSTL: (shapeId: string, outPath: string) => ipcRenderer.invoke('geometry:exportSTL', shapeId, outPath),
  },

  // --- FEA Solver ---
  solver: {
    runFEA: (inpPath: string) => ipcRenderer.invoke('solver:runFEA', inpPath),
    cancel: () => ipcRenderer.invoke('solver:cancel'),
    checkAvailability: () => ipcRenderer.invoke('solver:checkAvailability'),
    onLog: (cb: (data: { type: string; line: string }) => void) => {
      const handler = (_: Electron.IpcRendererEvent, data: { type: string; line: string }) => cb(data)
      ipcRenderer.on('solver:log', handler)
      return () => ipcRenderer.removeListener('solver:log', handler)
    }
  },

  // --- App ---
  app: {
    getVersion: () => ipcRenderer.invoke('app:version'),
    minimize: () => ipcRenderer.invoke('app:minimize'),
    maximize: () => ipcRenderer.invoke('app:maximize'),
    close: () => ipcRenderer.invoke('app:close'),
  }
})
