import { formatDuration } from '../../utils/format.js'
import { Label3D } from './Label3D.jsx'

/** Полоса роста, общая для грядок и посадочных мест деревьев. */
export default function ProgressBar3D({
  progress,
  ready,
  remainingMs,
  position = [0, 1.18, 0],
  width = 1.02,
}) {
  return (
    <group position={position}>
      <mesh>
        <boxGeometry args={[width, 0.09, 0.09]} />
        <meshStandardMaterial color="#e7e5e4" roughness={0.8} />
      </mesh>
      <group position={[-width * 0.47, 0, 0.07]}>
        <mesh
          position={[(width * 0.94 * progress) / 2, 0, 0]}
          scale={[Math.max(0.02, progress), 1, 1]}
        >
          <boxGeometry args={[width * 0.94, 0.11, 0.11]} />
          <meshStandardMaterial
            color={ready ? '#22c55e' : '#f59e0b'}
            emissive={ready ? '#166534' : '#92400e'}
            emissiveIntensity={0.18}
          />
        </mesh>
      </group>
      {!ready && (
        <Label3D
          text={formatDuration(remainingMs)}
          position={[0, 0.28, 0]}
          height={0.2}
          color="#57534e"
          background="rgba(255,255,255,0.85)"
        />
      )}
    </group>
  )
}
