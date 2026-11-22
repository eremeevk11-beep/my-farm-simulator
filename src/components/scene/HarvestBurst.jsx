import { useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'

const DIRECTIONS = Array.from({ length: 7 }, (_, index) => {
  const angle = (index / 7) * Math.PI * 2
  return [Math.cos(angle), Math.sin(angle)]
})

/** Небольшой взрыв монет над грядкой после сбора урожая. */
export default function HarvestBurst({ trigger }) {
  const group = useRef()
  const bornAt = useRef(0)

  useEffect(() => {
    bornAt.current = performance.now()
  }, [trigger])

  useFrame(() => {
    if (!group.current || !trigger) return
    const t = Math.min(1, (performance.now() - bornAt.current) / 900)
    group.current.children.forEach((coin, index) => {
      const [dx, dz] = DIRECTIONS[index]
      coin.position.set(dx * t * 0.55, t * 1.1 - t * t * 0.75, dz * t * 0.55)
      coin.rotation.y += 0.14
      coin.rotation.z = t * Math.PI * 1.5
      coin.scale.setScalar(Math.max(0.01, 1 - t))
    })
  })

  if (!trigger) return null

  return (
    <group ref={group} position={[0, 0.42, 0]}>
      {DIRECTIONS.map((_, index) => (
        <mesh key={index}>
          <cylinderGeometry args={[0.11, 0.11, 0.025, 12]} />
          <meshStandardMaterial
            color="#f6c445"
            emissive="#a16207"
            emissiveIntensity={0.35}
            metalness={0.55}
            roughness={0.3}
          />
        </mesh>
      ))}
    </group>
  )
}
