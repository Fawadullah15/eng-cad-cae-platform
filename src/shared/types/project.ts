import { v4 as uuidv4 } from 'uuid'

export interface ProjectDocument {
  version: '1.0'
  id: string
  name: string
  description?: string
  createdAt: number
  updatedAt: number
  parts: PartDocument[]
  assemblies: AssemblyDocument[]
  activePartId?: string
  settings: ProjectSettings
}

export interface PartDocument {
  id: string
  name: string
  features: FeatureNode[]
  material?: string  // Material ID
  color?: string
}

export interface FeatureNode {
  id: string
  type: string
  name: string
  params: Record<string, unknown>
  suppressed: boolean
  createdAt: number
}

export interface AssemblyDocument {
  id: string
  name: string
  components: AssemblyComponent[]
}

export interface AssemblyComponent {
  id: string
  partId: string
  transform: TransformMatrix
}

export type TransformMatrix = [
  number, number, number, number,
  number, number, number, number,
  number, number, number, number,
  number, number, number, number
]

export interface ProjectSettings {
  units: 'mm' | 'cm' | 'm' | 'in' | 'ft'
  angularUnits: 'deg' | 'rad'
  defaultMaterial?: string
  gridSize: number
  snapEnabled: boolean
}

export function createNewProject(name: string): ProjectDocument {
  const now = Date.now()
  return {
    version: '1.0',
    id: uuidv4(),
    name,
    createdAt: now,
    updatedAt: now,
    parts: [{
      id: uuidv4(),
      name: 'Part1',
      features: []
    }],
    assemblies: [],
    settings: {
      units: 'mm',
      angularUnits: 'deg',
      gridSize: 10,
      snapEnabled: true
    }
  }
}
