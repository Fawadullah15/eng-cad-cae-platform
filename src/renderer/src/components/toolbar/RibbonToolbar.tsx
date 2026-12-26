import React from 'react'
import {
  Box,
  Circle,
  Cylinder,
  Sparkles,
  Play,
  Save,
  FolderOpen,
  FilePlus,
  Layers,
  Activity,
  Cpu,
  FileText,
  Maximize2,
  Sliders,
  Database
} from 'lucide-react'
import { useAppStore, WorkspaceMode } from '../../store/appStore'
import { STANDARD_MATERIALS } from '@shared/materials/materialDb'

export const RibbonToolbar: React.FC = () => {
  const {
    mode,
    setMode,
    addFeature,
    newProject,
    project,
    toggleAiPanel,
    togglePropertiesPanel,
    showAiPanel,
    setBottomPanelTab,
    addSimulationJob
  } = useAppStore()

  // Handler to add primitive shape features
  const handleAddPrimitive = (type: 'box' | 'cylinder' | 'sphere' | 'cone' | 'torus') => {
    const defaults = {
      box: { width: 30, height: 20, depth: 40 },
      cylinder: { radius: 15, height: 35 },
      sphere: { radius: 18 },
      cone: { radiusBottom: 16, height: 30 },
      torus: { radius: 20, tube: 5 }
    }

    addFeature({
      type,
      name: `${type.charAt(0).toUpperCase() + type.slice(1)}_${Date.now().toString().slice(-4)}`,
      params: defaults[type],
      suppressed: false
    })
  }

  // Quick FEA Job creation
  const handleRunSimulation = () => {
    addSimulationJob({
      name: `Structural_Analysis_${Date.now().toString().slice(-4)}`,
      type: 'static',
      status: 'idle',
      progress: 0,
      material: STANDARD_MATERIALS[0], // Structural Steel default
      boundaryConditions: [
        {
          id: 'bc_fixed_base',
          type: 'fixed',
          nodeSetName: 'BASE_NODES',
          values: { ux: 0, uy: 0, uz: 0 },
          dofs: [1, 2, 3]
        },
        {
          id: 'bc_load_top',
          type: 'force',
          nodeSetName: 'TOP_FACE',
          values: { fy: -25000 }, // 25 kN downward
          dofs: [2]
        }
      ],
      meshSettings: {
        elementSize: 2.0,
        elementType: 'tet10',
        meshQuality: 'fine',
        surfaceRefinement: true
      }
    })
  }

  return (
    <div className="flex flex-col bg-surface-200 border-b border-border select-none">
      {/* Top Application Bar: Tabs / Modes */}
      <div className="flex items-center justify-between px-3 py-1 border-b border-border bg-surface-300">
        <div className="flex items-center gap-1">
          <span className="font-bold tracking-wider text-accent-blue text-xs mr-3 flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-accent-blue inline-block"></span>
            ENG-PLATFORM
          </span>

          {/* Mode Switchers */}
          <button
            onClick={() => setMode('cad')}
            className={`toolbar-btn ${mode === 'cad' ? 'active font-bold' : ''}`}
          >
            <Layers className="w-3.5 h-3.5" />
            3D CAD
          </button>
          <button
            onClick={() => setMode('fea')}
            className={`toolbar-btn ${mode === 'fea' ? 'active font-bold' : ''}`}
          >
            <Activity className="w-3.5 h-3.5" />
            FEA SIMULATION
          </button>
          <button
            onClick={() => setMode('cfd')}
            className={`toolbar-btn ${mode === 'cfd' ? 'active font-bold' : ''}`}
          >
            <Sliders className="w-3.5 h-3.5" />
            CFD FLOW
          </button>
          <button
            onClick={() => setMode('cam')}
            className={`toolbar-btn ${mode === 'cam' ? 'active font-bold' : ''}`}
          >
            <Cpu className="w-3.5 h-3.5" />
            CAM MACHINING
          </button>
          <button
            onClick={() => setMode('drawing')}
            className={`toolbar-btn ${mode === 'drawing' ? 'active font-bold' : ''}`}
          >
            <FileText className="w-3.5 h-3.5" />
            2D DRAWING
          </button>
        </div>

        {/* Right Top Bar: Project Name & AI Assistant Toggle */}
        <div className="flex items-center gap-2">
          <span className="text-2xs text-slate-400 font-mono">
            {project.name}
          </span>
          <button
            onClick={toggleAiPanel}
            className={`flex items-center gap-1 px-2.5 py-1 rounded text-xs font-semibold transition-all ${
              showAiPanel
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md'
                : 'bg-surface-100 hover:bg-surface-50 text-slate-300 hover:text-white border border-border'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-yellow-400 animate-pulse" />
            LEO AI
          </button>
        </div>
      </div>

      {/* Main Ribbon Tool Shelf */}
      <div className="flex items-center gap-4 px-3 py-1.5 overflow-x-auto">
        {/* Project Section */}
        <div className="flex items-center gap-1 pr-3 border-r border-border">
          <button
            onClick={() => newProject()}
            title="New Project"
            className="toolbar-btn flex-col items-center py-1 px-2"
          >
            <FilePlus className="w-4 h-4 text-slate-400" />
            <span className="text-2xs">New</span>
          </button>
          <button
            title="Open Project / Import STEP"
            className="toolbar-btn flex-col items-center py-1 px-2"
          >
            <FolderOpen className="w-4 h-4 text-slate-400" />
            <span className="text-2xs">Open</span>
          </button>
          <button
            title="Save Project"
            className="toolbar-btn flex-col items-center py-1 px-2"
          >
            <Save className="w-4 h-4 text-slate-400" />
            <span className="text-2xs">Save</span>
          </button>
        </div>

        {/* CAD Mode Specific Tools */}
        {mode === 'cad' && (
          <div className="flex items-center gap-1 pr-3 border-r border-border">
            <span className="text-2xs text-slate-500 uppercase tracking-widest font-semibold mr-1">
              Solid:
            </span>
            <button
              onClick={() => handleAddPrimitive('box')}
              className="toolbar-btn flex-col items-center py-1 px-2.5"
            >
              <Box className="w-4 h-4 text-blue-400" />
              <span className="text-2xs">Box</span>
            </button>
            <button
              onClick={() => handleAddPrimitive('cylinder')}
              className="toolbar-btn flex-col items-center py-1 px-2.5"
            >
              <Cylinder className="w-4 h-4 text-cyan-400" />
              <span className="text-2xs">Cylinder</span>
            </button>
            <button
              onClick={() => handleAddPrimitive('sphere')}
              className="toolbar-btn flex-col items-center py-1 px-2.5"
            >
              <Circle className="w-4 h-4 text-emerald-400" />
              <span className="text-2xs">Sphere</span>
            </button>
            <button
              onClick={() => handleAddPrimitive('torus')}
              className="toolbar-btn flex-col items-center py-1 px-2.5"
            >
              <Maximize2 className="w-4 h-4 text-purple-400" />
              <span className="text-2xs">Torus</span>
            </button>
          </div>
        )}

        {/* FEA Mode Specific Tools */}
        {mode === 'fea' && (
          <div className="flex items-center gap-2 pr-3 border-r border-border">
            <button
              onClick={handleRunSimulation}
              className="flex items-center gap-1.5 px-3 py-1 bg-green-600 hover:bg-green-500 text-white font-semibold rounded text-xs transition-colors shadow-sm"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              Solve FEA (CalculiX)
            </button>
            <button
              onClick={() => setBottomPanelTab('materials')}
              className="toolbar-btn flex-col items-center py-1 px-2"
            >
              <Database className="w-4 h-4 text-slate-300" />
              <span className="text-2xs">Materials</span>
            </button>
          </div>
        )}

        {/* Universal Panels Toggle */}
        <div className="ml-auto flex items-center gap-1">
          <button
            onClick={() => setBottomPanelTab('console')}
            className="toolbar-btn text-2xs"
          >
            Output Console
          </button>
          <button
            onClick={togglePropertiesPanel}
            className="toolbar-btn text-2xs"
          >
            Properties
          </button>
        </div>
      </div>
    </div>
  )
}
