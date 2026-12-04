import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Object3D } from 'three'
import { makeRng } from '../../utils/random.js'

const TAU = Math.PI * 2
const VALLEY_BUTTERFLIES = ['#ffd166', '#ff9ec7', '#fff1a8', '#ffb37a']
const HIGHLAND_BUTTERFLIES = ['#f2f5ff', '#cfe4ff', '#ffe8f5']

function Fireflies({ count = 26 }) {
  const mesh = useRef()
  const dummy = useMemo(() => new Object3D(), [])
  const flies = useMemo(() => {
    const random = makeRng(91827)
    return Array.from({ length: count }, () => {
      const angle = random() * TAU
      const radius = 4 + random() * 11
      return {
        x: Math.cos(angle) * radius,
        z: Math.sin(angle) * radius,
        y: 0.55 + random() * 2.6,
        phase: random() * TAU,
        speed: 0.35 + random() * 0.75,
        drift: 0.25 + random() * 0.7,
      }
    })
  }, [count])

  useFrame(({ clock }) => {
    if (!mesh.current) return
    const time = clock.elapsedTime
    flies.forEach((fly, index) => {
      const sway = time * fly.speed + fly.phase
      dummy.position.set(
        fly.x + Math.sin(sway) * fly.drift,
        fly.y + Math.sin(sway * 1.7) * 0.22,
        fly.z + Math.cos(sway * 0.8) * fly.drift,
      )
      dummy.scale.setScalar(0.65 + (Math.sin(sway * 2.4) + 1) * 0.35)
      dummy.updateMatrix()
      mesh.current.setMatrixAt(index, dummy.matrix)
    })
    mesh.current.instanceMatrix.needsUpdate = true
  })

  return (
    <instancedMesh
      ref={mesh}
      args={[undefined, undefined, count]}
      raycast={() => null}
      frustumCulled={false}
    >
      <sphereGeometry args={[0.055, 6, 5]} />
      <meshBasicMaterial
        color="#ffe58a"
        transparent
        opacity={0.72}
        depthWrite={false}
        toneMapped={false}
      />
    </instancedMesh>
  )
}

function Butterfly({ offset, radius, height, speed, phase, scale, color }) {
  const group = useRef()
  const left = useRef()
  const right = useRef()

  useFrame(({ clock }) => {
    if (!group.current) return
    const time = clock.elapsedTime
    const angle = phase + time * speed * 0.28
    group.current.position.set(
      offset[0] + Math.cos(angle) * radius,
      height + Math.sin(time * 2.1 + phase) * 0.16,
      offset[1] + Math.sin(angle) * radius,
    )
    group.current.rotation.y = -angle + Math.PI / 2

    const flap = 0.3 + Math.abs(Math.sin(time * 10.5 + phase)) * 0.85
    if (left.current) left.current.rotation.z = flap
    if (right.current) right.current.rotation.z = -flap
  })

  return (
    <group ref={group} scale={scale}>
      <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.018, 0.026, 0.17, 6]} />
        <meshStandardMaterial color="#4a392e" roughness={0.9} />
      </mesh>
      <group ref={left} position={[-0.02, 0, 0]}>
        <mesh position={[-0.13, 0, 0]} scale={[0.17, 0.11, 0.02]} castShadow>
          <sphereGeometry args={[1, 8, 6]} />
          <meshStandardMaterial color={color} roughness={0.55} />
        </mesh>
      </group>
      <group ref={right} position={[0.02, 0, 0]}>
        <mesh position={[0.13, 0, 0]} scale={[0.17, 0.11, 0.02]} castShadow>
          <sphereGeometry args={[1, 8, 6]} />
          <meshStandardMaterial color={color} roughness={0.55} />
        </mesh>
      </group>
    </group>
  )
}

function Butterflies({ highlands }) {
  const palette = highlands ? HIGHLAND_BUTTERFLIES : VALLEY_BUTTERFLIES
  const count = highlands ? 4 : 7

  const butterflies = useMemo(() => {
    const random = makeRng(highlands ? 4077 : 7319)
    return Array.from({ length: count }, (_, index) => ({
      offset: [(random() - 0.5) * 12, (random() - 0.5) * 9 - 1],
      radius: 1.1 + random() * 2.6,
      height: 0.7 + random() * 1.5,
      speed: 0.7 + random() * 0.9,
      phase: random() * TAU,
      scale: 0.75 + random() * 0.45,
      color: palette[index % palette.length],
    }))
  }, [count, highlands, palette])

  return butterflies.map((butterfly, index) => (
    <Butterfly key={index} {...butterfly} />
  ))
}

/** Мелкая живность, которая делает ферму менее статичной. */
export default function AmbientLife({ isNight, highlands }) {
  return isNight ? <Fireflies count={highlands ? 20 : 28} /> : <Butterflies highlands={highlands} />
}
