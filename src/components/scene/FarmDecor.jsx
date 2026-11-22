function Tree({ position, scale = 1 }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.62, 0]} castShadow>
        <cylinderGeometry args={[0.12, 0.19, 1.25, 7]} />
        <meshStandardMaterial color="#8b5a34" roughness={1} />
      </mesh>
      <mesh position={[0, 1.55, 0]} castShadow>
        <icosahedronGeometry args={[0.78, 1]} />
        <meshStandardMaterial color="#4d9a50" roughness={0.9} flatShading />
      </mesh>
      <mesh position={[0.38, 1.92, 0.12]} castShadow>
        <icosahedronGeometry args={[0.48, 1]} />
        <meshStandardMaterial color="#66ae57" roughness={0.9} flatShading />
      </mesh>
    </group>
  )
}

function Rock({ position, scale = 1 }) {
  return (
    <mesh position={position} scale={scale} castShadow receiveShadow>
      <icosahedronGeometry args={[0.34, 0]} />
      <meshStandardMaterial color="#9a9b93" roughness={1} flatShading />
    </mesh>
  )
}

function Fence() {
  const posts = []
  for (let x = -4.8; x <= 4.8; x += 0.96) {
    posts.push([x, -3.65], [x, 3.65])
  }
  for (let z = -2.75; z <= 2.75; z += 0.96) {
    posts.push([-4.8, z], [4.8, z])
  }

  return (
    <group>
      {posts.map(([x, z]) => (
        <mesh key={`${x}-${z}`} position={[x, 0.42, z]} castShadow>
          <boxGeometry args={[0.12, 0.85, 0.12]} />
          <meshStandardMaterial color="#c09360" roughness={1} />
        </mesh>
      ))}
      {[-3.65, 3.65].map((z) => (
        <mesh key={`rail-z-${z}`} position={[0, 0.5, z]} castShadow>
          <boxGeometry args={[9.7, 0.09, 0.07]} />
          <meshStandardMaterial color="#b48655" roughness={1} />
        </mesh>
      ))}
      {[-4.8, 4.8].map((x) => (
        <mesh key={`rail-x-${x}`} position={[x, 0.5, 0]} castShadow>
          <boxGeometry args={[0.07, 0.09, 7.4]} />
          <meshStandardMaterial color="#b48655" roughness={1} />
        </mesh>
      ))}
    </group>
  )
}

function Barn() {
  return (
    <group position={[-6.6, 0, -4.4]}>
      <mesh position={[0, 1.1, 0]} castShadow receiveShadow>
        <boxGeometry args={[3, 2.2, 2.6]} />
        <meshStandardMaterial color="#c46b50" roughness={0.9} />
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
        <meshStandardMaterial color="#f6d989" emissive="#e0a93a" emissiveIntensity={0.2} />
      </mesh>
    </group>
  )
}

/** Декоративный мир вокруг грядок: земля, забор, амбар, деревья и камни. */
export default function FarmDecor() {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[60, 60]} />
        <meshStandardMaterial color="#86b96e" roughness={1} />
      </mesh>

      <mesh position={[0, 0.02, 0]} receiveShadow>
        <boxGeometry args={[10, 0.12, 8]} />
        <meshStandardMaterial color="#a17b53" roughness={1} />
      </mesh>

      {Array.from({ length: 6 }, (_, index) => (
        <mesh key={index} position={[-4.2 + index * 0.7, 0.09, -2.9]} receiveShadow>
          <boxGeometry args={[0.48, 0.04, 0.42]} />
          <meshStandardMaterial color="#d9c49b" roughness={1} />
        </mesh>
      ))}

      <Fence />
      <Barn />

      <Tree position={[-8.2, 0, 1.6]} scale={1.15} />
      <Tree position={[7.4, 0, 4.6]} scale={0.95} />
      <Tree position={[8.8, 0, -3.2]} scale={1.25} />
      <Tree position={[-7.8, 0, 5.4]} scale={0.85} />
      <Rock position={[5.9, 0.2, -4.8]} scale={1.1} />
      <Rock position={[-5.4, 0.16, 4.9]} scale={0.8} />
      <Rock position={[6.8, 0.14, 2.1]} scale={0.65} />
    </group>
  )
}
