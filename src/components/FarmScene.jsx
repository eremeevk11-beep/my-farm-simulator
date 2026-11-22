import { useRef } from 'react'
import { Canvas } from '@react-three/fiber'
import { ContactShadows, OrbitControls, OrthographicCamera } from '@react-three/drei'
import { MousePointer2, RotateCcw, Sparkles } from 'lucide-react'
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

  return (
    <section className="absolute inset-0 overflow-hidden bg-[#dcefe3]">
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

      <div className="pointer-events-none absolute bottom-3 left-3 z-10 flex max-w-[calc(100vw-1.5rem)] flex-col items-start gap-2 sm:bottom-4 sm:left-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => controls.current?.reset()}
            className="pointer-events-auto flex items-center gap-1.5 rounded-2xl border border-white/70 bg-white/85 px-2.5 py-2 text-[11px] font-black text-stone-600 shadow-lg backdrop-blur-xl transition hover:bg-white hover:text-stone-900"
          >
            <RotateCcw className="size-3.5" /> Камера
          </button>
          <p className="flex items-center gap-1.5 rounded-2xl bg-stone-900/60 px-2.5 py-2 text-[10px] font-bold text-white backdrop-blur-xl">
            <MousePointer2 className="size-3.5" /> Клик — посадить/собрать · зажать — серия · колесо — зум
          </p>
        </div>
        <p className="flex items-center gap-1.5 rounded-2xl bg-white/80 px-2.5 py-1.5 text-[10px] font-black text-stone-600 shadow-lg backdrop-blur-xl">
          <Sparkles className="size-3.5 text-violet-500" />
          Активное семя: {selectedCrop?.emoji ?? '🌱'} {selectedCrop?.name ?? '—'}
        </p>
      </div>
    </section>
  )
}
