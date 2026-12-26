import { create } from 'zustand'
import { immer } from 'zustand/middleware/immer'
import { v4 as uuidv4 } from 'uuid'
import type { ProjectDocument, FeatureNode } from '@shared/types/project'
import type { SimulationJob, Material } from '@shared/types/simulation'
import { createNewProject } from '@shared/types/project'

// ─── Viewport State ───────────────────────────────────────────────────────────
export type WorkspaceMode = 'cad' | 'fea' | 'cfd' | 'cam' | 'drawing'
export type ToolMode = 'select' | 'box' | 'cylinder' | 'sphere' | 'cone' | 'torus' | 'sketch' | 'extrude' | 'measure'

// ─── App Store ────────────────────────────────────────────────────────────────
interface AppState {
  // Workspace
  mode: WorkspaceMode
  tool: ToolMode
  selectedShapeIds: string[]
  hoveredShapeId: string | null

  // Project
  project: ProjectDocument
  projectPath: string | null
  isDirty: boolean

  // Simulation
  simulationJobs: SimulationJob[]
  activeJobId: string | null

  // AI Assistant
  aiMessages: AiMessage[]
  aiLoading: boolean

  // UI
  showAiPanel: boolean
  showPropertiesPanel: boolean
  showFeatureTree: boolean
  showBottomPanel: boolean
  bottomPanelTab: 'console' | 'simulation' | 'materials'

  // Actions
  setMode: (mode: WorkspaceMode) => void
  setTool: (tool: ToolMode) => void
  selectShape: (id: string | null, multi?: boolean) => void
  setHovered: (id: string | null) => void

  addFeature: (feature: Omit<FeatureNode, 'id' | 'createdAt'>) => void
  removeFeature: (id: string) => void
  updateFeature: (id: string, params: Partial<FeatureNode>) => void

  setProject: (project: ProjectDocument) => void
  setProjectPath: (path: string | null) => void
  markClean: () => void
  newProject: (name?: string) => void

  addSimulationJob: (job: Omit<SimulationJob, 'id' | 'createdAt'>) => string
  updateJobStatus: (id: string, status: Partial<SimulationJob>) => void
  setActiveJob: (id: string | null) => void

  addAiMessage: (msg: Omit<AiMessage, 'id' | 'timestamp'>) => void
  setAiLoading: (loading: boolean) => void
  clearAiMessages: () => void

  toggleAiPanel: () => void
  togglePropertiesPanel: () => void
  setBottomPanelTab: (tab: 'console' | 'simulation' | 'materials') => void
}

export interface AiMessage {
  id: string
  role: 'user' | 'assistant' | 'system'
  content: string
  timestamp: number
}

export const useAppStore = create<AppState>()(
  immer((set, get) => ({
    // ── Initial State ───────────────────────────────────────────────────────
    mode: 'cad',
    tool: 'select',
    selectedShapeIds: [],
    hoveredShapeId: null,

    project: createNewProject('Untitled Project'),
    projectPath: null,
    isDirty: false,

    simulationJobs: [],
    activeJobId: null,

    aiMessages: [],
    aiLoading: false,

    showAiPanel: false,
    showPropertiesPanel: true,
    showFeatureTree: true,
    showBottomPanel: false,
    bottomPanelTab: 'console',

    // ── Workspace Actions ───────────────────────────────────────────────────
    setMode: (mode) => set((s) => { s.mode = mode }),
    setTool: (tool) => set((s) => { s.tool = tool }),
    selectShape: (id, multi = false) => set((s) => {
      if (id === null) { s.selectedShapeIds = []; return }
      if (multi) {
        const idx = s.selectedShapeIds.indexOf(id)
        if (idx === -1) s.selectedShapeIds.push(id)
        else s.selectedShapeIds.splice(idx, 1)
      } else {
        s.selectedShapeIds = [id]
      }
    }),
    setHovered: (id) => set((s) => { s.hoveredShapeId = id }),

    // ── Feature Actions ─────────────────────────────────────────────────────
    addFeature: (feature) => set((s) => {
      const activePart = s.project.parts.find(p => p.id === s.project.activePartId) ?? s.project.parts[0]
      if (!activePart) return
      activePart.features.push({ ...feature, id: uuidv4(), createdAt: Date.now() })
      s.isDirty = true
    }),
    removeFeature: (id) => set((s) => {
      const activePart = s.project.parts[0]
      if (!activePart) return
      activePart.features = activePart.features.filter(f => f.id !== id)
      s.isDirty = true
    }),
    updateFeature: (id, params) => set((s) => {
      const activePart = s.project.parts[0]
      const feat = activePart?.features.find(f => f.id === id)
      if (feat) Object.assign(feat, params)
      s.isDirty = true
    }),

    // ── Project Actions ─────────────────────────────────────────────────────
    setProject: (project) => set((s) => { s.project = project; s.isDirty = false }),
    setProjectPath: (path) => set((s) => { s.projectPath = path }),
    markClean: () => set((s) => { s.isDirty = false }),
    newProject: (name = 'Untitled Project') => set((s) => {
      s.project = createNewProject(name)
      s.projectPath = null
      s.isDirty = false
      s.selectedShapeIds = []
      s.simulationJobs = []
      s.activeJobId = null
    }),

    // ── Simulation Actions ──────────────────────────────────────────────────
    addSimulationJob: (job) => {
      const id = uuidv4()
      set((s) => {
        s.simulationJobs.push({ ...job, id, createdAt: Date.now() })
        s.activeJobId = id
        s.showBottomPanel = true
        s.bottomPanelTab = 'simulation'
      })
      return id
    },
    updateJobStatus: (id, updates) => set((s) => {
      const job = s.simulationJobs.find(j => j.id === id)
      if (job) Object.assign(job, updates)
    }),
    setActiveJob: (id) => set((s) => { s.activeJobId = id }),

    // ── AI Actions ──────────────────────────────────────────────────────────
    addAiMessage: (msg) => set((s) => {
      s.aiMessages.push({ ...msg, id: uuidv4(), timestamp: Date.now() })
    }),
    setAiLoading: (loading) => set((s) => { s.aiLoading = loading }),
    clearAiMessages: () => set((s) => { s.aiMessages = [] }),

    // ── UI Actions ──────────────────────────────────────────────────────────
    toggleAiPanel: () => set((s) => { s.showAiPanel = !s.showAiPanel }),
    togglePropertiesPanel: () => set((s) => { s.showPropertiesPanel = !s.showPropertiesPanel }),
    setBottomPanelTab: (tab) => set((s) => { s.bottomPanelTab = tab; s.showBottomPanel = true }),
  }))
)
