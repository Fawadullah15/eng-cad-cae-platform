export interface FEASetup {
  inputFile: string
  workDir: string
  jobName: string
}

export interface SolverResult {
  success: boolean
  logs: string[]
  frdPath?: string
  error?: string
}

export interface BoundaryCondition {
  id: string
  type: 'fixed' | 'force' | 'pressure' | 'displacement' | 'moment' | 'remote_load' | 'temperature'
  nodeSetName: string
  values: Record<string, number>
  dofs?: number[]  // degrees of freedom (1-6)
}

export interface Material {
  id: string
  name: string
  category: 'metal' | 'polymer' | 'composite' | 'ceramic' | 'other'
  density: number          // kg/m³
  youngsModulus: number    // Pa
  poissonsRatio: number
  yieldStrength?: number   // Pa
  ultimateStrength?: number // Pa
  thermalConductivity?: number  // W/(m·K)
  specificHeat?: number    // J/(kg·K)
  thermalExpansion?: number // 1/K
  color?: string           // for display
}

export interface SimulationJob {
  id: string
  name: string
  type: 'static' | 'modal' | 'thermal' | 'buckling'
  status: 'idle' | 'meshing' | 'solving' | 'postprocessing' | 'done' | 'error'
  progress: number         // 0–100
  material: Material
  boundaryConditions: BoundaryCondition[]
  meshSettings: MeshSettings
  createdAt: number
  completedAt?: number
  resultPath?: string
  error?: string
}

export interface MeshSettings {
  elementSize: number       // meters
  elementType: 'tet4' | 'tet10' | 'hex8' | 'hex20'
  meshQuality: 'coarse' | 'medium' | 'fine' | 'very_fine'
  surfaceRefinement: boolean
}
