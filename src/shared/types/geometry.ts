// Shared types used by both main and renderer processes

export interface GeometryOperation {
  id: string
  type: 'box' | 'cylinder' | 'sphere' | 'cone' | 'torus' | 'extrude' | 'revolve' | 'fillet' | 'boolean_union' | 'boolean_subtract' | 'boolean_intersect'
  params: Record<string, unknown>
}

export interface ShapeDescriptor {
  id: string
  type: string
  params: Record<string, unknown>
}

export interface GeometryResult {
  success: boolean
  shape?: ShapeDescriptor
  mesh?: {
    vertices: Float32Array
    normals: Float32Array
    indices: Uint32Array
  } | null
  error?: string
}
