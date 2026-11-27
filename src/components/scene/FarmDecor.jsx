import { memo, useLayoutEffect, useMemo, useRef } from 'react'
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
      dummy.scale.setScalar(point.scale ?? 1)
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

function Tree({ position, scale = 1, color = '#4d9a50', pine = false }) {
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
          <mesh key={y} position={[x, y, 0]} castShadow>
            <coneGeometry args={[radius, 1.3, 7]} />
            <meshStandardMaterial color={color} roughness={0.95} flatShading />
          </mesh>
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

/** Декоративный мир вокруг грядок: разный для долины и нагорья. */
function FarmDecor({ mapConfig, columns, rows, isNight }) {
  const highlands = mapConfig.landscape === 'highlands'
  const halfW = (columns * 2.25) / 2 + 0.55
  const halfD = (rows * 2.35) / 2 + 0.55

  const { grass, flowers, rocks, trees } = useMemo(() => {
    const random = rng(highlands ? 4815 : 2048)
    const grass = []
    const flowers = []
    const rocks = []
    const trees = []

    for (let index = 0; index < 260; index += 1) {
      const x = (random() - 0.5) * 30
      const z = (random() - 0.5) * 26
      if (Math.abs(x) < halfW + 0.3 && Math.abs(z) < halfD + 0.3) continue
      grass.push({
        position: [x, 0.12 + random() * 0.05, z],
        rotation: [(random() - 0.5) * 0.3, random() * Math.PI, (random() - 0.5) * 0.3],
        scale: 0.7 + random() * 0.9,
      })
    }

    for (let index = 0; index < 90; index += 1) {
      const x = (random() - 0.5) * 28
      const z = (random() - 0.5) * 24
      if (Math.abs(x) < halfW + 0.6 && Math.abs(z) < halfD + 0.6) continue
      flowers.push({
        position: [x, 0.22 + random() * 0.06, z],
        scale: 0.7 + random() * 0.7,
      })
    }

    const rockCount = highlands ? 18 : 8
    for (let index = 0; index < rockCount; index += 1) {
      const x = (random() - 0.5) * 28
      const z = (random() - 0.5) * 24
      if (Math.abs(x) < halfW + 1 && Math.abs(z) < halfD + 1) continue
      rocks.push({
        position: [x, 0.2, z],
        rotation: [random(), random() * Math.PI, random()],
        scale: 0.6 + random() * 1.4,
      })
    }

    const treeCount = highlands ? 18 : 14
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

    return { grass, flowers, rocks, trees }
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
        <meshStandardMaterial color="#a17b53" roughness={1} />
      </mesh>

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

      <Fence halfW={halfW} halfD={halfD} color={mapConfig.fenceColor} />
      <Barn
        position={[-(halfW + 2.9), 0, halfD + 1.2]}
        color={mapConfig.barnColor}
        night={isNight}
      />

      {!highlands && <Pond />}

      {trees.map((tree, index) => (
        <Tree
          key={index}
          position={tree.position}
          scale={tree.scale}
          color={highlands ? '#3f7357' : index % 3 === 0 ? '#5da85c' : '#4d9a50'}
          pine={highlands && index % 3 !== 0}
        />
      ))}
    </group>
  )
}

export default memo(FarmDecor)
