import { memo, useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Object3D } from 'three'

function rng(seed) {
  let value = seed >>> 0
  return () => {
    value = (value + 0x6d2b79f5) >>> 0
    let t = value
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function Scatter({ points, color, metalness = 0, children }) {
  const ref = useRef()

  useLayoutEffect(() => {
    if (!ref.current) return
    const dummy = new Object3D()
    points.forEach((point, index) => {
      dummy.position.set(...point.position)
      dummy.rotation.set(...(point.rotation ?? [0, 0, 0]))
      if (Array.isArray(point.scale)) dummy.scale.set(...point.scale)
      else dummy.scale.setScalar(point.scale ?? 1)
      dummy.updateMatrix()
      ref.current.setMatrixAt(index, dummy.matrix)
    })
    ref.current.instanceMatrix.needsUpdate = true
  }, [points])

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, points.length]}>
      {children}
      <meshStandardMaterial color={color} roughness={1} metalness={metalness} />
    </instancedMesh>
  )
}

function Tree({ position, scale = 1, color = '#4d9a50', pine = false, snow = false }) {
  if (pine) {
    return (
      <group position={position} scale={scale}>
        <mesh position={[0, 0.6, 0]} castShadow>
          <cylinderGeometry args={[0.1, 0.16, 1.2, 6]} />
          <meshStandardMaterial color="#6b4a34" roughness={1} />
        </mesh>
        {[
          [0, 1.5, 1.05],
          [0, 2.1, 0.85],
          [0, 2.6, 0.62],
        ].map(([x, y, radius]) => (
          <group key={y}>
            <mesh position={[x, y, 0]} castShadow>
              <coneGeometry args={[radius, 1.3, 7]} />
              <meshStandardMaterial color={color} roughness={0.95} flatShading />
            </mesh>
            {snow && (
              <mesh position={[x, y + 0.34, 0]} castShadow>
                <coneGeometry args={[radius * 0.72, 0.55, 7]} />
                <meshStandardMaterial color="#eef5f4" roughness={0.9} flatShading />
              </mesh>
            )}
          </group>
        ))}
      </group>
    )
  }

  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.62, 0]} castShadow>
        <cylinderGeometry args={[0.12, 0.19, 1.25, 7]} />
        <meshStandardMaterial color="#8b5a34" roughness={1} />
      </mesh>
      <mesh position={[0, 1.55, 0]} castShadow>
        <icosahedronGeometry args={[0.78, 1]} />
        <meshStandardMaterial color={color} roughness={0.9} flatShading />
      </mesh>
      <mesh position={[0.38, 1.92, 0.12]} castShadow>
        <icosahedronGeometry args={[0.48, 1]} />
        <meshStandardMaterial color={color} roughness={0.9} flatShading />
      </mesh>
    </group>
  )
}

function Rock({ position, scale = 1, color = '#9a9b93' }) {
  return (
    <mesh position={position} scale={scale} castShadow receiveShadow>
      <icosahedronGeometry args={[0.34, 0]} />
      <meshStandardMaterial color={color} roughness={1} flatShading />
    </mesh>
  )
}

function Fence({ halfW, halfD, color }) {
  const posts = []
  const step = 1.02
  for (let x = -halfW; x <= halfW + 0.01; x += step) {
    posts.push([x, -halfD], [x, halfD])
  }
  for (let z = -halfD + step; z < halfD - step; z += step) {
    posts.push([-halfW, z], [halfW, z])
  }

  return (
    <group>
      {posts.map(([x, z]) => (
        <mesh key={`${x.toFixed(2)}-${z.toFixed(2)}`} position={[x, 0.44, z]} castShadow>
          <boxGeometry args={[0.12, 0.88, 0.12]} />
          <meshStandardMaterial color={color} roughness={1} />
        </mesh>
      ))}
      {[-halfD, halfD].map((z) => (
        <mesh key={`rail-z-${z}`} position={[0, 0.54, z]} castShadow>
          <boxGeometry args={[halfW * 2 + 0.12, 0.09, 0.07]} />
          <meshStandardMaterial color={color} roughness={1} />
        </mesh>
      ))}
      {[-halfW, halfW].map((x) => (
        <mesh key={`rail-x-${x}`} position={[x, 0.54, 0]} castShadow>
          <boxGeometry args={[0.07, 0.09, halfD * 2 + 0.12]} />
          <meshStandardMaterial color={color} roughness={1} />
        </mesh>
      ))}
    </group>
  )
}

/** Каменная ограда нагорья: низкая стена с широкими опорными столбами. */
function StoneFence({ halfW, halfD }) {
  const pillars = useMemo(() => {
    const points = []
    const step = 1.55
    for (let x = -halfW; x <= halfW + 0.01; x += step) {
      points.push([x, -halfD], [x, halfD])
    }
    for (let z = -halfD + step; z < halfD - step; z += step) {
      points.push([-halfW, z], [halfW, z])
    }
    return points
  }, [halfW, halfD])

  return (
    <group>
      {[-halfD, halfD].map((z) => (
        <mesh key={`wall-z-${z}`} position={[0, 0.24, z]} castShadow receiveShadow>
          <boxGeometry args={[halfW * 2, 0.48, 0.36]} />
          <meshStandardMaterial color="#7b807a" roughness={1} flatShading />
        </mesh>
      ))}
      {[-halfW, halfW].map((x) => (
        <mesh key={`wall-x-${x}`} position={[x, 0.24, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.36, 0.48, halfD * 2]} />
          <meshStandardMaterial color="#7b807a" roughness={1} flatShading />
        </mesh>
      ))}
      {pillars.map(([x, z]) => (
        <group key={`${x.toFixed(2)}-${z.toFixed(2)}`} position={[x, 0, z]}>
          <mesh position={[0, 0.58, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.52, 1.16, 0.52]} />
            <meshStandardMaterial color="#8b908a" roughness={1} flatShading />
          </mesh>
          <mesh position={[0, 1.2, 0]} castShadow>
            <boxGeometry args={[0.66, 0.16, 0.66]} />
            <meshStandardMaterial color="#a7aba4" roughness={1} flatShading />
          </mesh>
        </group>
      ))}
    </group>
  )
}

function Barn({ position, color, night }) {
  return (
    <group position={position}>
      <mesh position={[0, 1.1, 0]} castShadow receiveShadow>
        <boxGeometry args={[3, 2.2, 2.6]} />
        <meshStandardMaterial color={color} roughness={0.9} />
      </mesh>
      <mesh position={[0, 2.72, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[2.28, 1.15, 4]} />
        <meshStandardMaterial color="#824235" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.65, 1.33]} castShadow>
        <boxGeometry args={[0.95, 1.3, 0.06]} />
        <meshStandardMaterial color="#7b4b2f" roughness={1} />
      </mesh>
      <mesh position={[0.9, 1.45, 1.33]} castShadow>
        <boxGeometry args={[0.5, 0.45, 0.06]} />
        <meshStandardMaterial
          color="#f6d989"
          emissive={night ? '#ffd45e' : '#e0a93a'}
          emissiveIntensity={night ? 1.5 : 0.2}
        />
      </mesh>
      <pointLight
        position={[0.9, 1.55, 1.9]}
        color="#ffd27a"
        intensity={night ? 1.6 : 0.25}
        distance={7}
        decay={2}
      />
    </group>
  )
}

/** Сторожевая башня нагорья — высокий каменный ориентир вместо амбара долины. */
function MountainTower({ position, night }) {
  return (
    <group position={position}>
      <mesh position={[0, 1.9, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.25, 3.8, 2.25]} />
        <meshStandardMaterial color="#7a807a" roughness={1} flatShading />
      </mesh>
      <mesh position={[0, 3.18, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.55, 0.2, 2.55]} />
        <meshStandardMaterial color="#8f948d" roughness={1} flatShading />
      </mesh>
      <mesh position={[0, 3.86, 0]} castShadow>
        <boxGeometry args={[1.85, 1.2, 1.85]} />
        <meshStandardMaterial color="#7d5a3a" roughness={0.95} />
      </mesh>
      <mesh position={[0, 4.86, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[1.85, 1.05, 4]} />
        <meshStandardMaterial color="#3f4b50" roughness={0.9} flatShading />
      </mesh>
      <mesh position={[0, 5.42, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[0.9, 0.24, 4]} />
        <meshStandardMaterial color="#e7efef" roughness={0.9} flatShading />
      </mesh>

      {/* Балкон наверху и зубцы по краю площадки. */}
      {[
        [0, 3.4, 1.24],
        [0, 3.4, -1.24],
        [1.24, 3.4, 0],
        [-1.24, 3.4, 0],
      ].map(([x, y, z]) => (
        <mesh key={`${x}-${z}`} position={[x, y, z]} castShadow>
          <boxGeometry args={[x === 0 ? 2.5 : 0.08, 0.42, z === 0 ? 2.5 : 0.08]} />
          <meshStandardMaterial color="#6b716b" roughness={1} flatShading />
        </mesh>
      ))}

      <mesh position={[0, 0.75, 1.14]} castShadow>
        <boxGeometry args={[0.78, 1.5, 0.08]} />
        <meshStandardMaterial color="#4b3826" roughness={1} />
      </mesh>
      {[
        [0.65, 2.35, 1.14],
        [-0.62, 2.35, -1.14],
      ].map(([x, y, z]) => (
        <mesh key={`${x}-${z}`} position={[x, y, z]}>
          <boxGeometry args={[0.42, 0.5, 0.05]} />
          <meshStandardMaterial
            color="#f6d989"
            emissive={night ? '#ffd45e' : '#d9a53c'}
            emissiveIntensity={night ? 1.7 : 0.25}
          />
        </mesh>
      ))}
      <pointLight
        position={[0, 2.4, 1.8]}
        color="#ffd27a"
        intensity={night ? 1.9 : 0.3}
        distance={8}
        decay={2}
      />
    </group>
  )
}

function Pond() {
  return (
    <group position={[9.4, 0, 7.2]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]} receiveShadow>
        <circleGeometry args={[2.1, 32]} />
        <meshStandardMaterial color="#5aa7c4" roughness={0.25} metalness={0.15} />
      </mesh>
      {[0, 1, 2, 3, 4, 5, 6, 7].map((index) => {
        const angle = (index / 8) * Math.PI * 2
        return (
          <Rock
            key={index}
            position={[Math.cos(angle) * 2.25, 0.16, Math.sin(angle) * 2.25]}
            scale={0.5 + (index % 3) * 0.16}
          />
        )
      })}
    </group>
  )
}

/** Горячий источник нагорья: бирюзовая вода, камни и медленно поднимающийся пар. */
function HotSpring() {
  const steam = useRef()

  useFrame(({ clock }) => {
    if (!steam.current) return
    const t = clock.elapsedTime
    steam.current.children.forEach((child, index) => {
      child.position.y = 0.75 + index * 0.28 + Math.sin(t * 0.8 + index * 1.6) * 0.18
      const scale = 0.75 + Math.sin(t * 0.9 + index) * 0.12
      child.scale.setScalar(scale)
      child.material.opacity = 0.13 + (Math.sin(t * 0.7 + index * 2) + 1) * 0.045
    })
  })

  return (
    <group position={[9.2, 0, 7.1]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]} receiveShadow>
        <circleGeometry args={[1.85, 32]} />
        <meshStandardMaterial color="#52c3c8" roughness={0.12} metalness={0.22} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.065, 0]}>
        <ringGeometry args={[1.5, 1.82, 32]} />
        <meshBasicMaterial color="#b6f5f7" transparent opacity={0.5} depthWrite={false} />
      </mesh>
      {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((index) => {
        const angle = (index / 9) * Math.PI * 2
        return (
          <Rock
            key={index}
            position={[Math.cos(angle) * 2.02, 0.16, Math.sin(angle) * 2.02]}
            scale={0.46 + (index % 4) * 0.18}
            color="#7f857f"
          />
        )
      })}
      <group ref={steam}>
        {[0, 1, 2].map((index) => (
          <mesh key={index} position={[index * 0.35 - 0.35, 0.8 + index * 0.28, 0.1]}>
            <sphereGeometry args={[0.55, 10, 8]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.18} depthWrite={false} />
          </mesh>
        ))}
      </group>
    </group>
  )
}

/** Скала с водопадом и ручьём — заметный ориентир нагорья на дальнем краю. */
function Waterfall({ position }) {
  const water = useRef()

  useFrame(({ clock }) => {
    if (!water.current) return
    water.current.material.opacity = 0.62 + Math.sin(clock.elapsedTime * 2.2) * 0.07
  })

  return (
    <group position={position}>
      <mesh position={[-0.2, 1.5, -0.7]} scale={[2.7, 2.1, 1.5]} castShadow receiveShadow>
        <icosahedronGeometry args={[1, 0]} />
        <meshStandardMaterial color="#68736e" roughness={1} flatShading />
      </mesh>
      <mesh position={[1.5, 1.1, -0.25]} scale={[1.8, 1.55, 1.1]} castShadow receiveShadow>
        <icosahedronGeometry args={[1, 0]} />
        <meshStandardMaterial color="#77817b" roughness={1} flatShading />
      </mesh>
      <mesh position={[-1.9, 1.25, -0.3]} scale={[1.5, 1.8, 1]} castShadow receiveShadow>
        <icosahedronGeometry args={[1, 0]} />
        <meshStandardMaterial color="#5e6964" roughness={1} flatShading />
      </mesh>

      <mesh ref={water} position={[0.15, 1.85, 0.12]}>
        <boxGeometry args={[1.05, 3.5, 0.08]} />
        <meshStandardMaterial
          color="#9adcf0"
          transparent
          opacity={0.65}
          roughness={0.15}
          metalness={0.12}
        />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0.15]} position={[0.15, 0.075, 0.5]}>
        <circleGeometry args={[0.85, 22]} />
        <meshStandardMaterial color="#d8f3fa" transparent opacity={0.72} roughness={0.2} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0.4]} position={[1.45, 0.045, 2.1]} receiveShadow>
        <planeGeometry args={[1.35, 3.8]} />
        <meshStandardMaterial color="#72bdd4" transparent opacity={0.62} roughness={0.18} />
      </mesh>
      <Rock position={[-1.35, 0.18, 2.6]} scale={1.1} color="#7e857f" />
      <Rock position={[2.2, 0.16, 3.5]} scale={0.8} color="#8b918b" />
    </group>
  )
}

/** Каирн — стопка камней, ещё один маркер горной карты. */
function Cairn({ position, scale = 1 }) {
  return (
    <group position={position} scale={scale}>
      {[
        [0, 0.22, 0, 0.48, 0.34],
        [0.05, 0.52, 0.03, 0.37, 0.26],
        [-0.04, 0.76, -0.02, 0.28, 0.2],
        [0.02, 0.93, 0.02, 0.19, 0.15],
      ].map(([x, y, z, width, height]) => (
        <mesh key={y} position={[x, y, z]} scale={[width, height, width * 0.85]} castShadow>
          <icosahedronGeometry args={[0.5, 0]} />
          <meshStandardMaterial color="#8b918b" roughness={1} flatShading />
        </mesh>
      ))}
    </group>
  )
}

/** Декоративный мир вокруг грядок: разный для долины и нагорья. */
function FarmDecor({ mapConfig, columns, rows, isNight }) {
  const highlands = mapConfig.landscape === 'highlands'
  const halfW = (columns * 2.25) / 2 + 0.55
  const halfD = (rows * 2.35) / 2 + 0.55

  const { grass, flowers, rocks, trees, snow } = useMemo(() => {
    const random = rng(highlands ? 4815 : 2048)
    const grass = []
    const flowers = []
    const rocks = []
    const trees = []
    const snow = []

    for (let index = 0; index < (highlands ? 190 : 260); index += 1) {
      const x = (random() - 0.5) * 30
      const z = (random() - 0.5) * 26
      if (Math.abs(x) < halfW + 0.3 && Math.abs(z) < halfD + 0.3) continue
      grass.push({
        position: [x, 0.12 + random() * 0.05, z],
        rotation: [(random() - 0.5) * 0.3, random() * Math.PI, (random() - 0.5) * 0.3],
        scale: 0.7 + random() * 0.9,
      })
    }

    for (let index = 0; index < (highlands ? 48 : 90); index += 1) {
      const x = (random() - 0.5) * 28
      const z = (random() - 0.5) * 24
      if (Math.abs(x) < halfW + 0.6 && Math.abs(z) < halfD + 0.6) continue
      flowers.push({
        position: [x, 0.22 + random() * 0.06, z],
        scale: 0.7 + random() * 0.7,
      })
    }

    const rockCount = highlands ? 24 : 8
    for (let index = 0; index < rockCount; index += 1) {
      const x = (random() - 0.5) * 28
      const z = (random() - 0.5) * 24
      if (Math.abs(x) < halfW + 1 && Math.abs(z) < halfD + 1) continue
      rocks.push({
        position: [x, 0.2, z],
        rotation: [random(), random() * Math.PI, random()],
        scale: highlands ? 0.8 + random() * 1.7 : 0.6 + random() * 1.4,
      })
    }

    const treeCount = highlands ? 22 : 14
    for (let index = 0; index < treeCount; index += 1) {
      const side = index % 4
      const distance = 2.4 + random() * 6
      let x
      let z
      if (side === 0) {
        x = -(halfW + distance)
        z = (random() - 0.5) * 18
      } else if (side === 1) {
        x = halfW + distance
        z = (random() - 0.5) * 18
      } else if (side === 2) {
        x = (random() - 0.5) * 22
        z = halfD + distance
      } else {
        x = (random() - 0.5) * 22
        z = -(halfD + distance + 2)
      }
      trees.push({ position: [x, 0, z], scale: 0.75 + random() * 0.65 })
    }

    if (highlands) {
      for (let index = 0; index < 34; index += 1) {
        const x = (random() - 0.5) * 26
        const z = (random() - 0.5) * 23
        if (Math.abs(x) < halfW + 0.2 && Math.abs(z) < halfD + 0.2) continue
        snow.push({
          position: [x, 0.035, z],
          rotation: [-Math.PI / 2, 0, random() * Math.PI],
          scale: [1.2 + random() * 2.4, 0.8 + random() * 1.4, 1],
        })
      }
    }

    return { grass, flowers, rocks, trees, snow }
  }, [halfW, halfD, highlands])

  const flowerColors = highlands
    ? ['#e9e3ff', '#f5d0e6', '#d7e8ff']
    : ['#ffd6e8', '#fff3b0', '#ffffff']

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        {/* Край плоскости уходит за пределы тумана, иначе при максимальном
            отдалении снизу экрана появляется фон и «обрез» карты. */}
        <planeGeometry args={[500, 500]} />
        <meshStandardMaterial color={mapConfig.groundColor} roughness={1} />
      </mesh>

      {highlands && (
        <>
          {[
            [-16, -0.4, -14, 5, 2.4],
            [14, -0.6, -15, 6, 2.8],
            [-18, -0.8, 10, 5.5, 2.2],
            [17, -0.7, 11, 5, 2.6],
          ].map(([x, y, z, scale, height]) => (
            <mesh key={`${x}-${z}`} position={[x, y, z]} scale={[scale, height, scale]} receiveShadow>
              <sphereGeometry args={[1, 12, 8]} />
              <meshStandardMaterial color="#79947d" roughness={1} flatShading />
            </mesh>
          ))}
        </>
      )}

      <mesh position={[0, 0.02, 0]} receiveShadow>
        <boxGeometry args={[halfW * 2 + 0.5, 0.12, halfD * 2 + 0.5]} />
        <meshStandardMaterial color={mapConfig.terraceColor ?? '#a17b53'} roughness={1} />
      </mesh>

      {highlands && (
        <>
          {/* Каменный бортик вокруг грядок подчёркивает горную террасу. */}
          {[
            [0, halfD + 0.28, halfW * 2 + 0.9, 0.34],
            [0, -halfD - 0.28, halfW * 2 + 0.9, 0.34],
          ].map(([x, z, width, depth]) => (
            <mesh key={`rim-z-${z}`} position={[x, 0.13, z]} castShadow receiveShadow>
              <boxGeometry args={[width, 0.22, depth]} />
              <meshStandardMaterial color="#7b817b" roughness={1} flatShading />
            </mesh>
          ))}
          {[
            [halfW + 0.28, 0, halfD * 2 + 0.9, 0.34],
            [-halfW - 0.28, 0, halfD * 2 + 0.9, 0.34],
          ].map(([x, z, depth, width]) => (
            <mesh key={`rim-x-${x}`} position={[x, 0.13, z]} castShadow receiveShadow>
              <boxGeometry args={[width, 0.22, depth]} />
              <meshStandardMaterial color="#7b817b" roughness={1} flatShading />
            </mesh>
          ))}
        </>
      )}

      <Scatter points={grass} color={mapConfig.grassColor}>
        <coneGeometry args={[0.055, 0.32, 4]} />
      </Scatter>
      {flowerColors.map((color, group) => (
        <Scatter
          key={color}
          points={flowers.filter((_, index) => index % flowerColors.length === group)}
          color={color}
        >
          <sphereGeometry args={[0.075, 6, 5]} />
        </Scatter>
      ))}
      <Scatter points={rocks} color={highlands ? '#8d9290' : '#9a9b93'}>
        <icosahedronGeometry args={[0.34, 0]} />
      </Scatter>
      {highlands && (
        <Scatter points={snow} color="#edf4f4">
          <circleGeometry args={[1, 12]} />
        </Scatter>
      )}

      {highlands ? <StoneFence halfW={halfW} halfD={halfD} /> : <Fence halfW={halfW} halfD={halfD} color={mapConfig.fenceColor} />}

      {highlands ? (
        <>
          <MountainTower position={[-(halfW + 3.1), 0, halfD + 1.6]} night={isNight} />
          <Waterfall position={[-halfW - 5.4, 0, -halfD - 5.1]} />
          <HotSpring />
          <Cairn position={[halfW + 3.4, 0, -halfD - 1.4]} scale={1.15} />
          <Cairn position={[-(halfW + 4.6), 0, -halfD - 2.7]} scale={0.8} />
        </>
      ) : (
        <>
          <Barn position={[-(halfW + 2.9), 0, halfD + 1.2]} color={mapConfig.barnColor} night={isNight} />
          <Pond />
        </>
      )}

      {trees.map((tree, index) => (
        <Tree
          key={index}
          position={tree.position}
          scale={tree.scale}
          color={highlands ? '#3f7357' : index % 3 === 0 ? '#5da85c' : '#4d9a50'}
          pine={highlands && index % 3 !== 0}
          snow={highlands && index % 4 === 0}
        />
      ))}
    </group>
  )
}

export default memo(FarmDecor)
