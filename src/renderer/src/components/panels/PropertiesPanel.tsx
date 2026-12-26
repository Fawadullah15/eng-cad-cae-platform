import React from 'react'
import { Sliders, Check } from 'lucide-react'
import { useAppStore } from '../../store/appStore'
import { STANDARD_MATERIALS } from '@shared/materials/materialDb'

export const PropertiesPanel: React.FC = () => {
  const {
    project,
    selectedShapeIds,
    updateFeature,
    simulationJobs,
    activeJobId,
    updateJobStatus
  } = useAppStore()

  const activePart = project.parts[0]
  const selectedFeature = activePart?.features.find(f => selectedShapeIds.includes(f.id))
  const activeJob = simulationJobs.find(j => j.id === activeJobId)

  if (!selectedFeature && !activeJob) {
    return (
      <div className="w-72 h-full bg-surface-200 border-l border-border flex flex-col select-none p-4 text-center justify-center text-slate-500 text-xs">
        <Sliders className="w-8 h-8 mx-auto mb-2 opacity-30 text-slate-400" />
        Select a 3D feature from the tree or viewport to inspect and modify dimensions.
      </div>
    )
  }

  const handleParamChange = (key: string, value: number) => {
    if (!selectedFeature) return
    const updatedParams = { ...(selectedFeature.params as Record<string, unknown>), [key]: value }
    updateFeature(selectedFeature.id, { params: updatedParams })
  }

  return (
    <div className="w-72 h-full bg-surface-200 border-l border-border flex flex-col select-none overflow-y-auto">
      <div className="panel-header flex items-center justify-between">
        <span className="flex items-center gap-1.5">
          <Sliders className="w-3.5 h-3.5 text-accent-blue" />
          Properties
        </span>
        <span className="text-2xs text-slate-500 font-mono">
          {selectedFeature?.type.toUpperCase()}
        </span>
      </div>

      <div className="p-3 space-y-4 text-xs">
        {/* Feature Identity */}
        {selectedFeature && (
          <div>
            <label className="text-2xs uppercase tracking-wider text-slate-400 font-semibold block mb-1">
              Feature Name
            </label>
            <input
              type="text"
              value={selectedFeature.name}
              onChange={(e) => updateFeature(selectedFeature.id, { name: e.target.value })}
              className="input-field w-full"
            />
          </div>
        )}

        {/* Feature Dimensions (Parametric Inputs) */}
        {selectedFeature && (
          <div className="space-y-2.5">
            <label className="text-2xs uppercase tracking-wider text-slate-400 font-semibold block">
              Dimensions ({project.settings.units})
            </label>

            {Object.entries(selectedFeature.params as Record<string, number>).map(([key, val]) => (
              <div key={key} className="flex items-center justify-between gap-2">
                <span className="capitalize text-slate-400 font-mono text-2xs">{key}:</span>
                <input
                  type="number"
                  step="1"
                  value={val}
                  onChange={(e) => handleParamChange(key, parseFloat(e.target.value) || 0)}
                  className="input-field w-24 text-right"
                />
              </div>
            ))}
          </div>
        )}

        {/* Material Selection (for FEA simulation) */}
        {activeJob && (
          <div className="pt-3 border-t border-border space-y-2">
            <label className="text-2xs uppercase tracking-wider text-green-400 font-semibold block">
              FEA Material Assignment
            </label>
            <select
              value={activeJob.material.id}
              onChange={(e) => {
                const found = STANDARD_MATERIALS.find(m => m.id === e.target.value)
                if (found) updateJobStatus(activeJob.id, { material: found })
              }}
              className="input-field w-full cursor-pointer bg-surface-300"
            >
              {STANDARD_MATERIALS.map(m => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>

            <div className="bg-surface-300/80 p-2 rounded space-y-1 font-mono text-2xs text-slate-400">
              <div>E: {(activeJob.material.youngsModulus / 1e9).toFixed(1)} GPa</div>
              <div>ν: {activeJob.material.poissonsRatio}</div>
              <div>Yield: {(activeJob.material.yieldStrength ? activeJob.material.yieldStrength / 1e6 : 0).toFixed(0)} MPa</div>
              <div>Density: {activeJob.material.density} kg/m³</div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
