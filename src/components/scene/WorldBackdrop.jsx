import { memo, useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Color, Object3D } from 'three'
import { hashString, makeRng } from '../../utils/random.js'

const TAU = Math.PI * 2
const DAY_FOG = new Color('#f1f8ef')
const NIGHT_FOG = new Color('#8094b2')

/** Общий контейнер для дальних объектов: они не должны перехватывать клики по грядкам. */
function Instances({ items, children, material }) {
  const ref = useRef()

  useLayoutEffect(() => {
    if (!ref.current) return
    const dummy = new Object3D()
    items.forEach((item, index) => {
      dummy.position.set(...item.position)
      dummy.rotation.set(...(item.rotation ?? [0, 0, 0]))
      dummy.scale.set(...item.scale)
      dummy.updateMatrix()
      ref.current.setMatrixAt(index, dummy.matrix)
    })
    ref.current.instanceMatrix.needsUpdate = true
  }, [items])

  return (
    <instancedMesh
      ref={ref}
      args={[undefined, undefined, items.length]}
      raycast={() => null}
      frustumCulled={false}
    >
      {children}
      {material}
    </instancedMesh>
  )
}

/**
 * Раскладка мира за пределами ограды. Seed берётся из id карты: карты получают
 * разное количество объектов и разные углы, но картинка не «прыгает» при перезагрузке.
 */
function buildLayout(activeMap, highlands) {
  const random = makeRng(hashString(`${activeMap}-backdrop-v2`))
  const mountainAngle = random() * TAU
  const cityAngle = (mountainAngle + Math.PI * (0.7 + random() * 0.9)) % TAU

  const mountainsFar = []
  const mountainsNear = []
  const snowCaps = []
  const farCount = (highlands ? 32 : 22) + Math.floor(random() * 10)
  const nearCount = (highlands ? 20 : 14) + Math.floor(random() * 8)

  for (let index = 0; index < farCount; index += 1) {
    const angle = mountainAngle + (random() - 0.5) * Math.PI * 1.95
    const radius = 60 + random() * 35
    const height = 12 + random() * (highlands ? 16 : 12)
    const base = 6 + random() * 7
    const rotation = random() * TAU
    const x = Math.cos(angle) * radius
    const z = Math.sin(angle) * radius
    mountainsFar.push({
      position: [x, height / 2 - 1, z],
      rotation: [0, rotation, 0],
      scale: [base, height, base],
    })
    if (highlands) {
      const capHeight = height * 0.3
      snowCaps.push({
        position: [x, height - 1 - capHeight / 2, z],
        rotation: [0, rotation, 0],
        scale: [base * 0.4, capHeight, base * 0.4],
      })
    }
  }

  for (let index = 0; index < nearCount; index += 1) {
    const angle = mountainAngle + (random() - 0.5) * Math.PI * 1.6
    const radius = 36 + random() * 24
    const height = 6 + random() * (highlands ? 10 : 7)
    const base = 3.5 + random() * 5
    const rotation = random() * TAU
    const x = Math.cos(angle) * radius
    const z = Math.sin(angle) * radius
    mountainsNear.push({
      position: [x, height / 2 - 1, z],
      rotation: [0, rotation, 0],
      scale: [base, height, base],
    })
    if (highlands && height > 10) {
      const capHeight = height * 0.26
      snowCaps.push({
        position: [x, height - 1 - capHeight / 2, z],
        rotation: [0, rotation, 0],
        scale: [base * 0.38, capHeight, base * 0.38],
      })
    }
  }

  const buildings = []
  const windows = []
  const clusters = 2 + Math.floor(random() * 2)
  for (let cluster = 0; cluster < clusters; cluster += 1) {
    const center = (cityAngle + (cluster * TAU) / clusters + (random() - 0.5) * 0.5) % TAU
    const count = 12 + Math.floor(random() * 14)
    for (let index = 0; index < count; index += 1) {
      const angle = center + (random() - 0.5) * 0.85
      const radius = 58 + random() * 28
      const width = 2 + random() * 4
      const depth = 2 + random() * 3
      const height = 4 + random() * 13
      const x = Math.cos(angle) * radius
      const z = Math.sin(angle) * radius
      const baseY = -0.5
      buildings.push({
        position: [x, baseY + height / 2, z],
        rotation: [0, (random() - 0.5) * 0.35, 0],
        scale: [width, height, depth],
      })

      // Окна на стороне, обращённой к ферме.
      const dirX = -Math.cos(angle)
      const dirZ = -Math.sin(angle)
      const faceRotation = Math.atan2(dirX, dirZ)
      for (let floor = 0; floor < 3; floor += 1) {
        const shift = (random() - 0.5) * width * 0.45
        windows.push({
          position: [
            x + dirX * (depth / 2 + 0.06) + Math.cos(angle) * shift,
            baseY + height * (0.35 + floor * 0.2),
            z + dirZ * (depth / 2 + 0.06) + Math.sin(angle) * shift,
          ],
          rotation: [0, faceRotation, 0],
          scale: [0.24, 0.3, 0.06],
        })
      }
    }
  }

  const clouds = []
  const cloudCount = (highlands ? 9 : 12) + Math.floor(random() * 8)
  for (let index = 0; index < cloudCount; index += 1) {
    const angle = random() * TAU
    const radius = 42 + random() * 55
    const x = Math.cos(angle) * radius
    const y = (highlands ? 11 : 14) + random() * (highlands ? 13 : 18)
    const z = Math.sin(angle) * radius
    const width = 4 + random() * 7
    clouds.push(
      { position: [x - width * 0.38, y, z], scale: [width * 0.55, 1.4, 2.4 + random()] },
      { position: [x, y + 0.7, z], scale: [width * 0.7, 1.9, 3 + random()] },
      { position: [x + width * 0.4, y - 0.2, z], scale: [width * 0.5, 1.3, 2.2 + random()] },
    )
  }

  const fogBanks = []
  const fogCount = (highlands ? 12 : 7) + Math.floor(random() * 5)
  for (let index = 0; index < fogCount; index += 1) {
    const angle = random() * TAU
    const radius = (highlands ? 24 : 30) + random() * 45
    fogBanks.push({
      position: [Math.cos(angle) * radius, 0.5 + random() * 1.8, Math.sin(angle) * radius],
      rotation: [-Math.PI / 2, 0, random() * TAU],
      scale: [14 + random() * 20, 7 + random() * 12, 1],
    })
  }

  return { mountainsFar, mountainsNear, snowCaps, buildings, windows, clouds, fogBanks }
}

/** Дальний мир вокруг фермы: горы, туман, облака и силуэт мегаполиса. */
function WorldBackdrop({ activeMap, isNight }) {
  const highlands = activeMap === 'highlands'
  const layout = useMemo(() => buildLayout(activeMap, highlands), [activeMap, highlands])
  const windowMaterial = useRef()
  const fogMaterial = useRef()
  const drift = useRef()

  useFrame((_, delta) => {
    const k = 1 - Math.exp(-delta * 1.5)
    if (drift.current) drift.current.rotation.y += delta * 0.006
    if (windowMaterial.current) {
      const target = isNight ? 0.9 : 0.18
      windowMaterial.current.opacity += (target - windowMaterial.current.opacity) * k
    }
    if (fogMaterial.current) {
      fogMaterial.current.color.lerp(isNight ? NIGHT_FOG : DAY_FOG, k)
      const target = isNight ? 0.2 : 0.13
      fogMaterial.current.opacity += (target - fogMaterial.current.opacity) * k
    }
  })

  return (
    <group>
      <Instances
        items={layout.mountainsFar}
        material={
          <meshStandardMaterial
            color={highlands ? '#9fb6a6' : '#b9cdb3'}
            roughness={1}
            flatShading
          />
        }
      >
        <coneGeometry args={[1, 1, 5]} />
      </Instances>

      {layout.snowCaps.length > 0 && (
        <Instances
          items={layout.snowCaps}
          material={
            <meshStandardMaterial color="#eef5f5" roughness={0.9} flatShading />
          }
        >
          <coneGeometry args={[1, 1, 5]} />
        </Instances>
      )}

      <Instances
        items={layout.mountainsNear}
        material={
          <meshStandardMaterial
            color={highlands ? '#789280' : '#94ad86'}
            roughness={1}
            flatShading
          />
        }
      >
        <coneGeometry args={[1, 1, 6]} />
      </Instances>

      <Instances
        items={layout.buildings}
        material={
          <meshStandardMaterial
            color={highlands ? '#697681' : '#7b8b93'}
            roughness={1}
            flatShading
          />
        }
      >
        <boxGeometry args={[1, 1, 1]} />
      </Instances>

      <Instances
        items={layout.windows}
        material={
          <meshBasicMaterial
            ref={windowMaterial}
            color="#ffd45e"
            transparent
            opacity={0.18}
            depthWrite={false}
            toneMapped={false}
          />
        }
      >
        <boxGeometry args={[1, 1, 1]} />
      </Instances>

      <group ref={drift}>
        <Instances
          items={layout.fogBanks}
          material={
            <meshBasicMaterial
              ref={fogMaterial}
              color={DAY_FOG}
              transparent
              opacity={0.13}
              depthWrite={false}
            />
          }
        >
          <circleGeometry args={[1, 28]} />
        </Instances>

        <Instances
          items={layout.clouds}
          material={
            <meshStandardMaterial
              color="#f7fbfb"
              roughness={1}
              transparent
              opacity={0.82}
              depthWrite={false}
            />
          }
        >
          <icosahedronGeometry args={[1, 1]} />
        </Instances>
      </group>
    </group>
  )
}

export default memo(WorldBackdrop)
