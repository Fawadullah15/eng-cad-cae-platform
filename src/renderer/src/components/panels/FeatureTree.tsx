import React from 'react'
import {
  Layers,
  Box,
  Eye,
  EyeOff,
  Trash2,
  Activity,
  Sliders,
  ChevronRight,
  ChevronDown
} from 'lucide-react'
import { useAppStore } from '../../store/appStore'

export const FeatureTree: React.FC = () => {
  const {
    project,
    mode,
    selectedShapeIds,
    selectShape,
    removeFeature,
    updateFeature,
    simulationJobs,
    activeJobId,
    setActiveJob
  } = useAppStore()

  const activePart = project.parts[0]
  const features = activePart?.features || []

  return (
    <div className="w-64 h-full bg-surface-200 border-r border-border flex flex-col select-none">
      <div className="panel-header flex items-center justify-between">
        <span className="flex items-center gap-1.5">
          <Layers className="w-3.5 h-3.5 text-accent-blue" />
          {mode === 'fea' ? 'Simulation Tree' : 'Feature Tree'}
        </span>
        <span className="text-2xs text-slate-500 font-normal">
          {features.length} features
        </span>
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {/* Part Root Node */}
        <div className="flex items-center gap-1.5 px-2 py-1 text-xs font-semibold text-slate-300 bg-surface-300/60 rounded">
          <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          <Box className="w-3.5 h-3.5 text-blue-400" />
          <span>{activePart?.name || 'Part1'}</span>
        </div>

        {/* Feature List */}
        <div className="pl-4 space-y-0.5">
          {features.length === 0 ? (
            <div className="text-2xs text-slate-500 italic py-2 px-2">
              No features yet. Add a Box, Cylinder, or shape from the toolbar above.
            </div>
          ) : (
            features.map((feat) => {
              const isSelected = selectedShapeIds.includes(feat.id)
              return (
                <div
                  key={feat.id}
                  onClick={() => selectShape(feat.id)}
                  className={`group flex items-center justify-between px-2 py-1 rounded text-xs cursor-pointer transition-colors ${
                    isSelected
                      ? 'bg-accent-blue/20 text-accent-blue font-medium'
                      : 'text-slate-300 hover:bg-white/5'
                  }`}
                >
                  <div className="flex items-center gap-2 truncate">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-500/80"></span>
                    <span className={`truncate ${feat.suppressed ? 'line-through text-slate-500' : ''}`}>
                      {feat.name}
                    </span>
                  </div>

                  {/* Actions: Suppress / Delete */}
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        updateFeature(feat.id, { suppressed: !feat.suppressed })
                      }}
                      title={feat.suppressed ? 'Unsuppress feature' : 'Suppress feature'}
                      className="p-0.5 text-slate-400 hover:text-white"
                    >
                      {feat.suppressed ? <EyeOff className="w-3 h-3 text-red-400" /> : <Eye className="w-3 h-3" />}
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        removeFeature(feat.id)
                      }}
                      title="Delete feature"
                      className="p-0.5 text-slate-400 hover:text-red-400"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              )
            })
          )}
        </div>

        {/* FEA Jobs Section (if in FEA mode or jobs exist) */}
        {simulationJobs.length > 0 && (
          <div className="pt-3 border-t border-border mt-3">
            <div className="flex items-center gap-1.5 px-2 py-1 text-xs font-semibold text-slate-400">
              <Activity className="w-3.5 h-3.5 text-green-400" />
              <span>FEA Studies</span>
            </div>

            <div className="pl-3 space-y-1 mt-1">
              {simulationJobs.map((job) => {
                const isActive = job.id === activeJobId
                return (
                  <div
                    key={job.id}
                    onClick={() => setActiveJob(job.id)}
                    className={`flex items-center justify-between px-2 py-1 rounded text-xs cursor-pointer ${
                      isActive ? 'bg-green-600/20 text-green-400 font-medium' : 'text-slate-300 hover:bg-white/5'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 truncate">
                      <span className={`status-dot ${job.status === 'done' ? 'ok' : job.status === 'solving' ? 'warn animate-pulse' : 'idle'}`}></span>
                      <span className="truncate">{job.name}</span>
                    </div>
                    <span className="text-2xs text-slate-500 uppercase">{job.status}</span>
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
