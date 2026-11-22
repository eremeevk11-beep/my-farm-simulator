import { useRef } from 'react'
import { Canvas } from '@react-three/fiber'
import { ContactShadows, OrbitControls, OrthographicCamera } from '@react-three/drei'
import { Compass, MousePointer2, RotateCcw, Sparkles } from 'lucide-react'
import FarmDecor from './scene/FarmDecor.jsx'
import Plot3D from './scene/Plot3D.jsx'

const COLUMNS = 4

const plotPosition = (id) => {
  const column = id % COLUMNS
  const row = Math.floor(id / COLUMNS)
  return [(column - (COLUMNS - 1) / 2) * 2.25, 0, (row - 1) * 2.35]
}

export default function FarmScene({ plots, effects, selectedCrop, onInteract }) {
  const controls = useRef()
  const unlocked = plots.filter((plot) => plot.unlocked).length
  const ready = plots.filter((plot) => plot.ready).length

  return (
    <section className="relative h-[58vh] min-h-[440px] overflow-hidden rounded-3xl border border-white/80 bg-[#dcefe3] shadow-[0_18px_45px_-28px_rgba(64,82,52,0.4)] lg:h-[calc(100vh-190px)] lg:min-h-[520px]">
      <Canvas shadows dpr={[1, 1.75]} gl={{ antialias: true }}>
        <color attach="background" args={['#dcefe3']} />
        <fog attach="fog" args={['#dcefe3', 24, 48]} />

        <OrthographicCamera makeDefault position={[11, 13, 11]} zoom={46} near={0.1} far={100} />
        <ambientLight intensity={0.7} />
        <hemisphereLight args={['#e8f7dd', '#7a5b3c', 0.75]} />
        <directionalLight
          castShadow
          position={[9, 15, 7]}
          intensity={1.75}
          shadow-mapSize={[2048, 2048]}
          shadow-camera-left={-14}
          shadow-camera-right={14}
          shadow-camera-top={14}
          shadow-camera-bottom={-14}
          shadow-bias={-0.0004}
        />

        <FarmDecor />

        {plots.map((plot) => (
          <Plot3D
            key={plot.id}
            plot={plot}
            position={plotPosition(plot.id)}
            effects={effects}
            selectedCrop={selectedCrop}
            onInteract={onInteract}
          />
        ))}

        <ContactShadows
          position={[0, 0.09, 0]}
          opacity={0.32}
          scale={20}
          blur={2.6}
          far={6}
          resolution={512}
          color="#3d5734"
        />

        <OrbitControls
          ref={controls}
          makeDefault
          target={[0, 0.4, 0]}
          enablePan={false}
          enableDamping
          dampingFactor={0.08}
          minZoom={32}
          maxZoom={72}
          minPolarAngle={0.55}
          maxPolarAngle={1.15}
          minAzimuthAngle={-0.9}
          maxAzimuthAngle={0.9}
        />
      </Canvas>

      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-3 sm:p-4">
        <div className="rounded-2xl border border-white/70 bg-white/80 px-3 py-2 shadow-sm backdrop-blur">
          <h2 className="flex items-center gap-1.5 text-sm font-black text-stone-800">
            <Compass className="size-4 text-emerald-600" /> Ферма 3D
          </h2>
          <p className="mt-0.5 text-[11px] font-bold text-stone-500">
            Грядок открыто: {unlocked}/{plots.length}
            {ready > 0 && <span className="ml-2 text-emerald-600">· готово {ready}</span>}
          </p>
        </div>
        <button
          type="button"
          onClick={() => controls.current?.reset()}
          className="pointer-events-auto flex items-center gap-1.5 rounded-2xl border border-white/70 bg-white/85 px-3 py-2 text-[11px] font-black text-stone-600 shadow-sm backdrop-blur transition hover:bg-white hover:text-stone-900"
        >
          <RotateCcw className="size-3.5" /> Камера
        </button>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-2 p-3 sm:p-4">
        <p className="flex items-center gap-1.5 rounded-2xl bg-stone-900/60 px-3 py-2 text-[10px] font-bold text-white backdrop-blur">
          <MousePointer2 className="size-3.5" /> Клик — посадить/собрать · зажать — серия · колесо — зум
        </p>
        <p className="flex items-center gap-1.5 rounded-2xl bg-white/80 px-3 py-2 text-[10px] font-black text-stone-600 backdrop-blur">
          <Sparkles className="size-3.5 text-violet-500" />
          Активное семя: {selectedCrop?.emoji ?? '🌱'} {selectedCrop?.name ?? '—'}
        </p>
      </div>
    </section>
  )
}
