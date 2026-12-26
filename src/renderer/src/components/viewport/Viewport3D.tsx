import React, { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { useAppStore } from '../../store/appStore'

export const Viewport3D: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null)
  const sceneRef = useRef<THREE.Scene | null>(null)
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null)
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null)
  const meshMapRef = useRef<Map<string, THREE.Mesh>>(new Map())
  const gridHelperRef = useRef<THREE.GridHelper | null>(null)

  const {
    project,
    mode,
    selectedShapeIds,
    selectShape,
    setHovered
  } = useAppStore()

  // ── Initialize Three.js Scene ──────────────────────────────────────────────
  useEffect(() => {
    if (!containerRef.current) return
    const container = containerRef.current
    const width = container.clientWidth
    const height = container.clientHeight

    // Scene
    const scene = new THREE.Scene()
    scene.background = new THREE.Color(0x12141a)
    sceneRef.current = scene

    // Camera
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000)
    camera.position.set(60, 50, 70)
    camera.lookAt(0, 0, 0)
    cameraRef.current = camera

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false })
    renderer.setSize(width, height)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    container.appendChild(renderer.domElement)
    rendererRef.current = renderer

    // Lights (Studio / CAD lighting)
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.55)
    scene.add(ambientLight)

    const keyLight = new THREE.DirectionalLight(0xffffff, 0.9)
    keyLight.position.set(80, 100, 60)
    keyLight.castShadow = true
    scene.add(keyLight)

    const fillLight = new THREE.DirectionalLight(0x90b0d0, 0.4)
    fillLight.position.set(-80, -40, -60)
    scene.add(fillLight)

    const backLight = new THREE.DirectionalLight(0xffffff, 0.25)
    backLight.position.set(0, 80, -80)
    scene.add(backLight)

    // Engineering Grid
    const grid = new THREE.GridHelper(100, 50, 0x3b82f6, 0x2a2d35)
    grid.position.y = -0.01
    scene.add(grid)
    gridHelperRef.current = grid

    // Coordinate Axes Triad (RGB = XYZ)
    const axes = new THREE.AxesHelper(15)
    scene.add(axes)

    // Mouse Interaction State
    let isDragging = false
    let isPanning = false
    let prevMouseX = 0
    let prevMouseY = 0

    const onMouseDown = (e: MouseEvent) => {
      if (e.button === 0) isDragging = true
      if (e.button === 1 || (e.button === 0 && e.shiftKey)) {
        isDragging = false
        isPanning = true
      }
      prevMouseX = e.clientX
      prevMouseY = e.clientY
    }

    const onMouseMove = (e: MouseEvent) => {
      const deltaX = e.clientX - prevMouseX
      const deltaY = e.clientY - prevMouseY
      prevMouseX = e.clientX
      prevMouseY = e.clientY

      if (isDragging && cameraRef.current) {
        // Orbit
        const rotSpeed = 0.005
        const cam = cameraRef.current
        const r = cam.position.length()
        const theta = Math.atan2(cam.position.x, cam.position.z) - deltaX * rotSpeed
        const phi = Math.max(0.1, Math.min(Math.PI - 0.1, Math.acos(cam.position.y / r) - deltaY * rotSpeed))
        cam.position.x = r * Math.sin(phi) * Math.sin(theta)
        cam.position.y = r * Math.cos(phi)
        cam.position.z = r * Math.sin(phi) * Math.cos(theta)
        cam.lookAt(0, 0, 0)
      } else if (isPanning && cameraRef.current) {
        // Pan
        const panSpeed = 0.08
        const cam = cameraRef.current
        const right = new THREE.Vector3(1, 0, 0).applyQuaternion(cam.quaternion)
        const up = new THREE.Vector3(0, 1, 0).applyQuaternion(cam.quaternion)
        cam.position.addScaledVector(right, -deltaX * panSpeed)
        cam.position.addScaledVector(up, deltaY * panSpeed)
      } else {
        // Raycast for hover
        const rect = container.getBoundingClientRect()
        const mouse = new THREE.Vector2(
          ((e.clientX - rect.left) / rect.width) * 2 - 1,
          -((e.clientY - rect.top) / rect.height) * 2 + 1
        )
        const raycaster = new THREE.Raycaster()
        raycaster.setFromCamera(mouse, cameraRef.current)
        const meshes = Array.from(meshMapRef.current.values())
        const intersects = raycaster.intersectObjects(meshes)
        if (intersects.length > 0) {
          const hitId = intersects[0].object.userData.featureId
          setHovered(hitId)
        } else {
          setHovered(null)
        }
      }
    }

    const onMouseUp = (e: MouseEvent) => {
      // Click selection
      if (!isPanning && Math.abs(e.clientX - prevMouseX) < 3 && Math.abs(e.clientY - prevMouseY) < 3) {
        const rect = container.getBoundingClientRect()
        const mouse = new THREE.Vector2(
          ((e.clientX - rect.left) / rect.width) * 2 - 1,
          -((e.clientY - rect.top) / rect.height) * 2 + 1
        )
        const raycaster = new THREE.Raycaster()
        raycaster.setFromCamera(mouse, cameraRef.current)
        const meshes = Array.from(meshMapRef.current.values())
        const intersects = raycaster.intersectObjects(meshes)
        if (intersects.length > 0) {
          const hitId = intersects[0].object.userData.featureId
          selectShape(hitId, e.ctrlKey || e.metaKey)
        } else {
          selectShape(null)
        }
      }
      isDragging = false
      isPanning = false
    }

    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      if (!cameraRef.current) return
      const zoomFactor = e.deltaY > 0 ? 1.08 : 0.92
      cameraRef.current.position.multiplyScalar(zoomFactor)
    }

    const domElement = renderer.domElement
    domElement.addEventListener('mousedown', onMouseDown)
    window.addEventListener('mousemove', onMouseMove)
    window.addEventListener('mouseup', onMouseUp)
    domElement.addEventListener('wheel', onWheel, { passive: false })

    // Resize Handler
    const onResize = () => {
      if (!container || !renderer || !camera) return
      const w = container.clientWidth
      const h = container.clientHeight
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
    }
    window.addEventListener('resize', onResize)

    // Animation Loop
    let animId: number
    const animate = () => {
      animId = requestAnimationFrame(animate)
      renderer.render(scene, camera)
    }
    animate()

    return () => {
      cancelAnimationFrame(animId)
      window.removeEventListener('resize', onResize)
      domElement.removeEventListener('mousedown', onMouseDown)
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('mouseup', onMouseUp)
      domElement.removeEventListener('wheel', onWheel)
      renderer.dispose()
      if (container.contains(domElement)) {
        container.removeChild(domElement)
      }
    }
  }, [selectShape, setHovered])

  // ── Sync Features to 3D Meshes ──────────────────────────────────────────────
  useEffect(() => {
    const scene = sceneRef.current
    if (!scene) return

    const activePart = project.parts[0]
    const features = activePart?.features || []
    const currentMap = meshMapRef.current

    // Remove old meshes that no longer exist
    const activeIds = new Set(features.map(f => f.id))
    currentMap.forEach((mesh, id) => {
      if (!activeIds.has(id)) {
        scene.remove(mesh)
        mesh.geometry.dispose()
        ;(mesh.material as THREE.Material).dispose()
        currentMap.delete(id)
      }
    })

    // Add or update meshes
    features.forEach((feature, idx) => {
      if (feature.suppressed) {
        const existing = currentMap.get(feature.id)
        if (existing) existing.visible = false
        return
      }

      let mesh = currentMap.get(feature.id)
      const isSelected = selectedShapeIds.includes(feature.id)

      if (!mesh) {
        let geom: THREE.BufferGeometry
        const p = feature.params as Record<string, number>

        switch (feature.type) {
          case 'box':
            geom = new THREE.BoxGeometry(p.width || 20, p.height || 20, p.depth || 20)
            break
          case 'cylinder':
            geom = new THREE.CylinderGeometry(p.radius || 10, p.radius || 10, p.height || 25, 32)
            break
          case 'sphere':
            geom = new THREE.SphereGeometry(p.radius || 12, 32, 24)
            break
          case 'cone':
            geom = new THREE.ConeGeometry(p.radiusBottom || 10, p.height || 25, 32)
            break
          case 'torus':
            geom = new THREE.TorusGeometry(p.radius || 15, p.tube || 4, 16, 48)
            break
          default:
            geom = new THREE.BoxGeometry(10, 10, 10)
        }

        const material = new THREE.MeshStandardMaterial({
          color: isSelected ? 0x3b82f6 : 0x94a3b8,
          metalness: 0.35,
          roughness: 0.45,
          wireframe: mode === 'fea'
        })

        mesh = new THREE.Mesh(geom, material)
        mesh.castShadow = true
        mesh.receiveShadow = true
        mesh.userData = { featureId: feature.id }
        mesh.position.set((idx * 25) - ((features.length - 1) * 12.5), 10, 0)

        // Add wireframe edge helper for clean CAD edge display
        const edges = new THREE.EdgesGeometry(geom)
        const line = new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color: 0x1e293b }))
        mesh.add(line)

        scene.add(mesh)
        currentMap.set(feature.id, mesh)
      } else {
        mesh.visible = true
        const mat = mesh.material as THREE.MeshStandardMaterial
        mat.color.setHex(isSelected ? 0x3b82f6 : 0x94a3b8)
        mat.wireframe = mode === 'fea'
      }
    })
  }, [project.parts, selectedShapeIds, mode])

  // View reset helpers
  const setView = (type: 'iso' | 'top' | 'front' | 'right') => {
    if (!cameraRef.current) return
    const cam = cameraRef.current
    switch (type) {
      case 'iso':
        cam.position.set(60, 50, 70)
        break
      case 'top':
        cam.position.set(0, 100, 0)
        break
      case 'front':
        cam.position.set(0, 0, 100)
        break
      case 'right':
        cam.position.set(100, 0, 0)
        break
    }
    cam.lookAt(0, 0, 0)
  }

  return (
    <div className="relative w-full h-full overflow-hidden bg-surface-300">
      <div ref={containerRef} className="w-full h-full" />

      {/* Viewport Overlay Controls (SolidWorks / Fusion 360 style ViewCube / orientation buttons) */}
      <div className="absolute top-3 right-3 flex items-center gap-1 bg-surface-200/90 backdrop-blur-sm border border-border px-2 py-1 rounded shadow-panel z-10">
        <button onClick={() => setView('iso')} className="px-2 py-0.5 text-2xs font-semibold text-slate-300 hover:text-white hover:bg-white/10 rounded">ISO</button>
        <button onClick={() => setView('top')} className="px-2 py-0.5 text-2xs font-semibold text-slate-300 hover:text-white hover:bg-white/10 rounded">TOP</button>
        <button onClick={() => setView('front')} className="px-2 py-0.5 text-2xs font-semibold text-slate-300 hover:text-white hover:bg-white/10 rounded">FRONT</button>
        <button onClick={() => setView('right')} className="px-2 py-0.5 text-2xs font-semibold text-slate-300 hover:text-white hover:bg-white/10 rounded">RIGHT</button>
      </div>

      {/* Axis indicator at bottom left */}
      <div className="absolute bottom-3 left-3 bg-surface-400/80 backdrop-blur-sm border border-border px-2.5 py-1 rounded text-2xs text-slate-400 flex items-center gap-2 pointer-events-none">
        <span className="text-red-400 font-bold">X</span>
        <span className="text-green-400 font-bold">Y</span>
        <span className="text-blue-400 font-bold">Z</span>
        <span className="text-slate-500 font-mono">| {mode.toUpperCase()} MODE</span>
      </div>
    </div>
  )
}
