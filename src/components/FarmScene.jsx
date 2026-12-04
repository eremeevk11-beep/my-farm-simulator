import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { ContactShadows, OrbitControls, OrthographicCamera, Stars } from '@react-three/drei'
import { Color } from 'three'
import { MousePointer2, PackageCheck, RotateCcw, Sparkles, Sprout } from 'lucide-react'
import AmbientLife from './scene/AmbientLife.jsx'
import FarmDecor from './scene/FarmDecor.jsx'
import WorldBackdrop from './scene/WorldBackdrop.jsx'
import Plot3D from './scene/Plot3D.jsx'
import TreeSlot3D from './scene/TreeSlot3D.jsx'

function useViewport() {
  const [size, setSize] = useState(() => ({
    width: typeof window === 'undefined' ? 1440 : window.innerWidth,
    height: typeof window === 'undefined' ? 900 : window.innerHeight,
  }))

  useEffect(() => {
    const onResize = () => setSize({ width: window.innerWidth, height: window.innerHeight })
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  return size
}

/** Плавно меняет небо, свет и светила при переходе между днём и ночью. */
function Atmosphere({ mapConfig, isNight }) {
  const background = useRef()
  const fog = useRef()
  const ambient = useRef()
  const hemisphere = useRef()
  const sunLight = useRef()
  const sunDisc = useRef()
  const moonDisc = useRef()

  const palette = useMemo(
    () => ({
      day: new Color(mapConfig.skyDay),
      night: new Color(mapConfig.skyNight),
    }),
    [mapConfig.skyDay, mapConfig.skyNight],
  )

  useFrame((_, delta) => {
    const k = 1 - Math.exp(-delta * 1.5)
    if (background.current) background.current.lerp(isNight ? palette.night : palette.day, k)
    if (background.current && fog.current) fog.current.color.copy(background.current)

    const lerp = (current, target) => current + (target - current) * k
    if (ambient.current) ambient.current.intensity = lerp(ambient.current.intensity, isNight ? 0.26 : 0.72)
    if (hemisphere.current) {
      hemisphere.current.intensity = lerp(hemisphere.current.intensity, isNight ? 0.22 : 0.75)
    }
    if (sunLight.current) sunLight.current.intensity = lerp(sunLight.current.intensity, isNight ? 0.3 : 1.75)
    if (sunDisc.current) sunDisc.current.visible = !isNight
    if (moonDisc.current) moonDisc.current.visible = isNight
  })

  return (
    <>
      <color ref={background} attach="background" args={[mapConfig.skyDay]} />
      <fog
        ref={fog}
        attach="fog"
        args={[mapConfig.skyDay, mapConfig.fogNear ?? 55, mapConfig.fogFar ?? 220]}
      />
      <ambientLight ref={ambient} intensity={0.72} />
      <hemisphereLight ref={hemisphere} args={['#e8f7dd', '#7a5b3c', 0.75]} />
      <directionalLight
        ref={sunLight}
        castShadow
        position={[9, 15, 7]}
        intensity={1.75}
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-16}
        shadow-camera-right={16}
        shadow-camera-top={16}
        shadow-camera-bottom={-16}
        shadow-bias={-0.0004}
      />
      <mesh ref={sunDisc} position={[13, 17, -14]}>
        <sphereGeometry args={[1.3, 18, 14]} />
        <meshBasicMaterial color="#fff3bd" toneMapped={false} />
      </mesh>
      <mesh ref={moonDisc} position={[-13, 17, -14]} visible={false}>
        <sphereGeometry args={[1, 18, 14]} />
        <meshBasicMaterial color="#f4f7ff" toneMapped={false} />
      </mesh>
      {isNight && <Stars radius={220} depth={90} count={1400} factor={4} saturation={0} fade speed={0.4} />}
    </>
  )
}

const plotPosition = (id, columns, rows) => {
  const column = id % columns
  const row = Math.floor(id / columns)
  return [(column - (columns - 1) / 2) * 2.25, 0, (row - (rows - 1) / 2) * 2.35]
}

const treePosition = (id, total, z) => [(id - (total - 1) / 2) * 2.85, 0, z]

export default function FarmScene({
  plots,
  treeSlots,
  effects,
  selectedSeed,
  mapConfig,
  dayInfo,
  activeMap,
  onInteract,
  onHarvestAll,
  onPlantAll,
  readyCount = 0,
  plantAllCount = 0,
  interactive = true,
}) {
  const controls = useRef()
  const viewport = useViewport()
  const columns = mapConfig.columns
  const rows = Math.ceil(mapConfig.plotCount / columns)
  const treeZ = -(rows * 2.35) / 2 - 2
  const zoom = Math.max(15, Math.min(44, Math.floor(Math.min(viewport.width / 20, viewport.height / 14))))
  const [zoomInfo, setZoomInfo] = useState({ map: activeMap, base: zoom, value: zoom })
  const night = !dayInfo.isDay

  // При сильном отдалении подсказки внизу перекрывают вид на границы карты.
  const handleControlsChange = () => {
    setZoomInfo({
      map: activeMap,
      base: zoom,
      value: controls.current?.object?.zoom ?? zoom,
    })
  }
  const currentZoom =
    zoomInfo.map === activeMap && zoomInfo.base === zoom ? zoomInfo.value : zoom
  const isZoomedOut = currentZoom <= 24

  return (
    <section className="absolute inset-0 overflow-hidden">
      <div
        className={`absolute inset-0 transition-[filter,transform] duration-300 ${
          interactive ? '' : 'scale-[1.02] blur-[3px]'
        }`}
      >
        <Canvas shadows dpr={[1, 1.75]} gl={{ antialias: true }}>
        {/* При отдалении земля заходит за позицию камеры: ближняя плоскость
            должна её не отсекать, иначе снизу остаётся фон. */}
        <OrthographicCamera
          key={activeMap}
          makeDefault
          position={[11, 13, 11]}
          zoom={zoom}
          near={-150}
          far={250}
        />
        <Atmosphere mapConfig={mapConfig} isNight={night} />
        <WorldBackdrop activeMap={activeMap} isNight={night} />

        <FarmDecor
          mapConfig={mapConfig}
          columns={columns}
          rows={rows}
          isNight={night}
        />
        <AmbientLife isNight={night} highlands={mapConfig.landscape === 'highlands'} />

        {plots.map((plot) => (
          <Plot3D
            key={`${activeMap}-plot-${plot.id}`}
            plot={plot}
            position={plotPosition(plot.id, columns, rows)}
            mapId={activeMap}
            mapConfig={mapConfig}
            effects={effects}
            selectedSeed={selectedSeed}
            onInteract={onInteract}
            interactive={interactive}
          />
        ))}

        {treeSlots.map((slot) => (
          <TreeSlot3D
            key={`${activeMap}-tree-${slot.id}`}
            slot={slot}
            position={treePosition(slot.id, treeSlots.length, treeZ)}
            mapId={activeMap}
            mapConfig={mapConfig}
            effects={effects}
            selectedSeed={selectedSeed}
            onInteract={onInteract}
            interactive={interactive}
          />
        ))}

        <ContactShadows
          position={[0, 0.09, 0]}
          opacity={night ? 0.22 : 0.32}
          scale={24}
          blur={2.6}
          far={6}
          resolution={512}
          color="#3d5734"
        />

        <OrbitControls
          key={`controls-${activeMap}`}
          ref={controls}
          makeDefault
          enabled={interactive}
          onChange={handleControlsChange}
          target={[0, 0.4, -0.8]}
          enablePan={false}
          enableDamping
          dampingFactor={0.08}
          minZoom={14}
          maxZoom={72}
          minPolarAngle={0.55}
          maxPolarAngle={1.15}
          minAzimuthAngle={-0.9}
          maxAzimuthAngle={0.9}
        />
        </Canvas>
      </div>

      {interactive && (
        <div className="pointer-events-none absolute bottom-3 left-3 z-10 flex max-w-[calc(100vw-1.5rem)] flex-col items-start gap-2 sm:bottom-4 sm:left-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onHarvestAll}
            disabled={readyCount === 0}
            title="Собрать весь готовый урожай на этой карте (клавиша H)"
            className="pointer-events-auto flex h-9 items-center gap-1.5 rounded-xl border border-amber-200/80 bg-amber-50/90 px-2.5 text-[11px] font-black text-amber-800 shadow-lg backdrop-blur-xl transition hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:bg-amber-50/90"
          >
            <PackageCheck className="size-3.5" /> Собрать всё
            <kbd className="rounded border border-amber-300/70 bg-white/70 px-1 text-[9px] font-black leading-4 text-amber-700">
              H
            </kbd>
            {readyCount > 0 && (
              <span className="rounded-md bg-amber-500 px-1.5 py-0.5 text-[10px] font-black text-white">
                {readyCount}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={onPlantAll}
            disabled={plantAllCount === 0}
            title="Засадить все свободные места выбранным семенем (клавиша P)"
            className="pointer-events-auto flex h-9 items-center gap-1.5 rounded-xl border border-emerald-200/80 bg-emerald-50/90 px-2.5 text-[11px] font-black text-emerald-800 shadow-lg backdrop-blur-xl transition hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:bg-emerald-50/90"
          >
            <Sprout className="size-3.5" /> Посадить всё
            <kbd className="rounded border border-emerald-300/70 bg-white/70 px-1 text-[9px] font-black leading-4 text-emerald-700">
              P
            </kbd>
            {plantAllCount > 0 && (
              <span className="rounded-md bg-emerald-500 px-1.5 py-0.5 text-[10px] font-black text-white">
                {plantAllCount}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => controls.current?.reset()}
            className="pointer-events-auto flex h-9 items-center gap-1.5 rounded-xl border border-white/70 bg-white/85 px-2.5 text-[11px] font-black text-stone-600 shadow-lg backdrop-blur-xl transition hover:bg-white hover:text-stone-900"
          >
            <RotateCcw className="size-3.5" /> Камера
          </button>

          {!isZoomedOut && (
            <p className="flex h-9 items-center gap-1.5 rounded-xl bg-stone-900/60 px-2.5 text-[10px] font-bold text-white backdrop-blur-xl">
              <MousePointer2 className="size-3.5" /> Клик — посадить/собрать · зажать — серия · H/P — массово · колесо — зум
            </p>
          )}
        </div>
        {!isZoomedOut && (
          <p className="flex items-center gap-1.5 rounded-xl bg-white/80 px-2.5 py-1.5 text-[10px] font-black text-stone-600 shadow-lg backdrop-blur-xl">
            <Sparkles className="size-3.5 text-violet-500" />
            Активное семя: {selectedSeed?.emoji ?? '🌱'} {selectedSeed?.name ?? '—'}
          </p>
        )}
        </div>
      )}
    </section>
  )
}
