import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'

const GREEN = '#4f9145'
const DARK_GREEN = '#37743a'

function Stem({ height = 0.9, radius = 0.035, color = GREEN, position = [0, 0, 0] }) {
  return (
    <mesh position={position} castShadow>
      <cylinderGeometry args={[radius * 0.75, radius, height, 6]} />
      <meshStandardMaterial color={color} roughness={0.85} />
    </mesh>
  )
}

function Leaf({ position, rotation = [0, 0, 0], scale = [1, 0.28, 0.55], color = GREEN }) {
  return (
    <mesh position={position} rotation={rotation} scale={scale} castShadow>
      <sphereGeometry args={[0.18, 8, 6]} />
      <meshStandardMaterial color={color} roughness={0.8} />
    </mesh>
  )
}

function Wheat() {
  return (
    <group>
      {[-0.26, -0.13, 0, 0.13, 0.26].map((x, index) => (
        <group key={x} position={[x, 0, index % 2 ? 0.06 : -0.05]} rotation={[0, 0, x * 0.35]}>
          <Stem height={0.85 + index * 0.03} radius={0.022} color="#79a84e" />
          <mesh position={[0, 0.98, 0]} castShadow>
            <coneGeometry args={[0.085, 0.3, 7]} />
            <meshStandardMaterial color="#e8b830" roughness={0.7} />
          </mesh>
          <Leaf position={[0.11, 0.4, 0]} rotation={[0, 0, -0.7]} scale={[0.7, 0.16, 0.3]} color="#8fbb56" />
        </group>
      ))}
    </group>
  )
}

function Carrot({ fruit }) {
  return (
    <group>
      <mesh position={[0, 0.16, 0]} rotation={[Math.PI, 0, 0]} scale={[1, fruit, 1]} castShadow>
        <coneGeometry args={[0.18, 0.48, 10]} />
        <meshStandardMaterial color="#f2762e" roughness={0.75} />
      </mesh>
      {[0, 1, 2, 3, 4].map((index) => {
        const angle = (index / 5) * Math.PI * 2
        return (
          <mesh
            key={index}
            position={[Math.sin(angle) * 0.1, 0.62, Math.cos(angle) * 0.1]}
            rotation={[Math.sin(angle) * 0.5, 0, -Math.cos(angle) * 0.5]}
            castShadow
          >
            <coneGeometry args={[0.06, 0.62, 5]} />
            <meshStandardMaterial color={index % 2 ? GREEN : DARK_GREEN} roughness={0.85} />
          </mesh>
        )
      })}
    </group>
  )
}

function Tomato({ fruit }) {
  return (
    <group>
      <Stem height={1.05} />
      <Leaf position={[0, 0.5, 0]} scale={[2.4, 0.8, 2.2]} color={GREEN} />
      <Leaf position={[0.12, 0.82, 0.08]} scale={[1.8, 0.7, 1.7]} color={DARK_GREEN} />
      <Leaf position={[-0.14, 0.68, -0.08]} scale={[1.7, 0.65, 1.6]} color={GREEN} />
      {fruit > 0 && (
        <>
          {[
            [0.24, 0.55, 0.16],
            [-0.26, 0.42, -0.1],
            [0.05, 0.72, -0.24],
          ].map((position, index) => (
            <mesh key={index} position={position} scale={fruit} castShadow>
              <sphereGeometry args={[0.14, 12, 10]} />
              <meshStandardMaterial color="#e54336" roughness={0.5} />
            </mesh>
          ))}
        </>
      )}
    </group>
  )
}

function Strawberry({ fruit }) {
  return (
    <group>
      <Leaf position={[0, 0.26, 0]} scale={[2.6, 0.85, 2.4]} color={GREEN} />
      <Leaf position={[0.1, 0.44, -0.06]} scale={[1.9, 0.7, 1.8]} color={DARK_GREEN} />
      {fruit > 0 &&
        [
          [0.24, 0.34, 0.18],
          [-0.22, 0.3, 0.1],
          [0.02, 0.36, -0.26],
        ].map((position, index) => (
          <group key={index} position={position} scale={fruit}>
            <mesh castShadow>
              <coneGeometry args={[0.11, 0.2, 10]} />
              <meshStandardMaterial color="#e5324a" roughness={0.5} />
            </mesh>
            <Leaf position={[0, 0.1, 0]} scale={[0.8, 0.3, 0.8]} color={DARK_GREEN} />
          </group>
        ))}
    </group>
  )
}

function Pumpkin({ fruit }) {
  return (
    <group>
      <Stem height={0.35} radius={0.05} color={DARK_GREEN} />
      <Leaf position={[0.2, 0.2, 0.1]} rotation={[0, 0.6, -0.3]} scale={[1.6, 0.25, 0.9]} />
      {fruit > 0 && (
        <group position={[0, 0.28, 0]} scale={fruit}>
          {[0, 1, 2, 3, 4].map((index) => {
            const angle = (index / 5) * Math.PI * 2
            return (
              <mesh
                key={index}
                position={[Math.sin(angle) * 0.15, 0, Math.cos(angle) * 0.15]}
                rotation={[0, angle, 0]}
                scale={[0.55, 0.42, 1]}
                castShadow
              >
                <sphereGeometry args={[0.42, 12, 10]} />
                <meshStandardMaterial color="#ec7b21" roughness={0.75} />
              </mesh>
            )
          })}
        </group>
      )}
    </group>
  )
}

function GoldenWatermelon({ fruit }) {
  return (
    <group>
      <Stem height={0.28} radius={0.05} color={DARK_GREEN} position={[0, 0.3, 0]} />
      <Leaf position={[0.22, 0.42, 0]} rotation={[0, 0.4, -0.35]} scale={[1.6, 0.25, 0.9]} />
      {fruit > 0 && (
        <group position={[0, 0.42, 0]} scale={fruit}>
          <mesh castShadow>
            <sphereGeometry args={[0.52, 18, 14]} />
            <meshStandardMaterial color="#efc23f" roughness={0.35} metalness={0.18} />
          </mesh>
          {[0, 1, 2, 3].map((index) => (
            <mesh key={index} rotation={[0, (index / 4) * Math.PI, 0]}>
              <torusGeometry args={[0.5, 0.022, 6, 22, Math.PI]} />
              <meshStandardMaterial color="#4b8a42" roughness={0.8} />
            </mesh>
          ))}
        </group>
      )}
    </group>
  )
}

/** Процедурная 3D-модель культуры: растёт вместе с прогрессом грядки. */
export default function CropPlant({ cropId, progress, ready, phase = 0 }) {
  const group = useRef()
  const fruit = Math.min(1, Math.max(0, (progress - 0.5) / 0.4))
  const scale = 0.28 + progress * 0.72

  useFrame(({ clock }) => {
    if (!group.current) return
    const t = clock.elapsedTime
    group.current.rotation.z = Math.sin(t * 1.2 + phase) * (ready ? 0.055 : 0.03)
    group.current.rotation.x = Math.cos(t * 0.9 + phase) * 0.02
  })

  const models = {
    wheat: <Wheat />,
    carrot: <Carrot fruit={fruit} />,
    tomato: <Tomato fruit={fruit} />,
    strawberry: <Strawberry fruit={fruit} />,
    pumpkin: <Pumpkin fruit={fruit} />,
    goldenWatermelon: <GoldenWatermelon fruit={fruit} />,
  }

  return (
    <group ref={group} position={[0, 0.34, 0]} scale={scale}>
      {models[cropId] ?? <Wheat />}
    </group>
  )
}
