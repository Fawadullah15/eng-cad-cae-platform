import React from 'react'
import { RibbonToolbar } from './components/toolbar/RibbonToolbar'
import { FeatureTree } from './components/panels/FeatureTree'
import { Viewport3D } from './components/viewport/Viewport3D'
import { PropertiesPanel } from './components/panels/PropertiesPanel'
import { BottomPanel } from './components/panels/BottomPanel'
import { AiAssistantPanel } from './components/panels/AiAssistantPanel'
import { useAppStore } from './store/appStore'

export const App: React.FC = () => {
  const { showPropertiesPanel, showFeatureTree } = useAppStore()

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-surface-300 font-sans text-slate-200">
      {/* Top Application Ribbon */}
      <RibbonToolbar />

      {/* Main Workbench Workspace */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Left: Feature Tree / FeatureManager */}
        {showFeatureTree && <FeatureTree />}

        {/* Center: 3D Viewport + Bottom Panel */}
        <div className="flex-1 flex flex-col h-full overflow-hidden relative">
          <div className="flex-1 relative">
            <Viewport3D />
          </div>
          <BottomPanel />
        </div>

        {/* Right: Properties Inspector */}
        {showPropertiesPanel && <PropertiesPanel />}

        {/* Right Drawer: Leo AI Assistant */}
        <AiAssistantPanel />
      </div>

      {/* Engineering Status Footer */}
      <div className="h-6 bg-surface-400 border-t border-border px-3 flex items-center justify-between text-2xs text-slate-500 font-mono select-none">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>
            KERNEL: READY
          </span>
          <span>UNITS: MMGS (mm, g, s)</span>
        </div>
        <div className="flex items-center gap-4">
          <span>X: 0.00 | Y: 0.00 | Z: 0.00</span>
          <span>FPS: 60</span>
        </div>
      </div>
    </div>
  )
}

export default App
