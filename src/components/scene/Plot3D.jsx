import { useCallback, useEffect, useRef, useState } from 'react'
import { RoundedBox, Sparkles } from '@react-three/drei'
import { plotUnlockCost } from '../../game/constants.js'
import { formatDuration, formatNumber } from '../../utils/format.js'
import CropPlant from './Plants.jsx'
import HarvestBurst from './HarvestBurst.jsx'
import { FloatingLabel3D, Label3D } from './Label3D.jsx'

const effectColors = {
  coin: '#fcd34d',
  xp: '#c4b5fd',
  crop: '#86efac',
  level: '#ddd6fe',
  info: '#ffffff',
  warn: '#fda4af',
  success: '#86efac',
}

function ProgressBar({ progress, ready, remainingMs }) {
  return (
    <group position={[0, 1.18, 0]}>
      <mesh>
        <boxGeometry args={[1.02, 0.09, 0.09]} />
        <meshStandardMaterial color="#e7e5e4" roughness={0.8} />
      </mesh>
      <group position={[-0.48, 0, 0.07]}>
        <mesh
          position={[(0.96 * progress) / 2, 0, 0]}
          scale={[Math.max(0.02, progress), 1, 1]}
        >
          <boxGeometry args={[0.96, 0.11, 0.11]} />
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

export default function Plot3D({ plot, position, effects, selectedCrop, onInteract }) {
  const [hovered, setHovered] = useState(false)
  const hold = useRef({ timeout: null, interval: null })

  const stopHold = useCallback(() => {
    if (hold.current.timeout) window.clearTimeout(hold.current.timeout)
    if (hold.current.interval) window.clearInterval(hold.current.interval)
    hold.current = { timeout: null, interval: null }
  }, [])

  useEffect(() => {
    window.addEventListener('pointerup', stopHold)
    window.addEventListener('pointercancel', stopHold)
    return () => {
      window.removeEventListener('pointerup', stopHold)
      window.removeEventListener('pointercancel', stopHold)
      stopHold()
    }
  }, [stopHold])

  useEffect(() => {
    if (!hovered) return undefined
    document.body.style.cursor = 'pointer'
    return () => {
      document.body.style.cursor = ''
    }
  }, [hovered])

  const startHold = (event) => {
    event.stopPropagation()
    if (event.button != null && event.button !== 0) return
    stopHold()
    onInteract(plot.id)
    hold.current.timeout = window.setTimeout(() => {
      hold.current.interval = window.setInterval(() => onInteract(plot.id), 130)
    }, 320)
  }

  const plotEffects = effects.filter((effect) => effect.plotId === plot.id)
  const burstTrigger = plotEffects.find(
    (effect) => effect.kind === 'crop' || effect.kind === 'coin',
  )?.id
  const lockCost = plotUnlockCost(plot.id)

  return (
    <group position={position}>
      <group
        onPointerDown={startHold}
        onPointerOver={(event) => {
          event.stopPropagation()
          setHovered(true)
        }}
        onPointerOut={() => {
          setHovered(false)
          stopHold()
        }}
      >
        <RoundedBox args={[2, 0.18, 2]} radius={0.09} smoothness={3} position={[0, 0.06, 0]} castShadow receiveShadow>
          <meshStandardMaterial color="#b98857" roughness={0.95} />
        </RoundedBox>
        <RoundedBox
          args={[1.82, 0.2, 1.82]}
          radius={0.08}
          smoothness={3}
          position={[0, 0.17, 0]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial
            color={plot.unlocked ? '#795132' : '#9a8d80'}
            roughness={1}
            emissive={hovered ? '#3f2d1c' : '#000000'}
            emissiveIntensity={hovered ? 0.28 : 0}
          />
        </RoundedBox>
        {[-0.45, 0, 0.45].map((offset) => (
          <mesh key={offset} position={[0, 0.28, offset]} receiveShadow>
            <boxGeometry args={[1.6, 0.025, 0.11]} />
            <meshStandardMaterial color={plot.unlocked ? '#603d24' : '#8b8075'} roughness={1} />
          </mesh>
        ))}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.3, 0]}>
          <ringGeometry args={[0.93, 1.04, 32]} />
          <meshBasicMaterial
            color={plot.ready ? '#34d399' : '#fbbf24'}
            transparent
            opacity={hovered ? 0.9 : plot.ready ? 0.4 : 0}
            depthWrite={false}
          />
        </mesh>
      </group>

      {!plot.unlocked ? (
        <group>
          <mesh position={[0, 0.72, 0]} castShadow>
            <boxGeometry args={[0.62, 0.52, 0.07]} />
            <meshStandardMaterial color="#a4774a" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.72, 0.04]} castShadow>
            <boxGeometry args={[0.32, 0.28, 0.02]} />
            <meshStandardMaterial color="#6d4a2c" roughness={0.9} />
          </mesh>
          <Label3D
            text={`🔒 ${formatNumber(lockCost)} монет`}
            position={[0, 1.2, 0]}
            height={0.3}
            color="#fde68a"
          />
        </group>
      ) : (
        <>
          {plot.crop ? (
            <>
              <CropPlant
                cropId={plot.crop.id}
                progress={plot.progress}
                ready={plot.ready}
                phase={plot.id * 0.7}
              />
              {plot.ready && (
                <>
                  <Sparkles count={7} scale={[1.4, 1.1, 1.4]} size={3} speed={0.55} color="#ffe066" position={[0, 0.8, 0]} />
                  <Label3D
                    text="Готово · собрать"
                    position={[0, 1.62, 0]}
                    height={0.31}
                    background="rgba(16,185,129,0.94)"
                  />
                </>
              )}
              <ProgressBar progress={plot.progress} ready={plot.ready} remainingMs={plot.remainingMs} />
            </>
          ) : (
            <Label3D
              text={hovered ? 'Посадить!' : selectedCrop?.emoji ?? '🌱'}
              position={[0, 0.82, 0]}
              height={0.27}
              color={hovered ? '#ffffff' : '#57534e'}
              background={hovered ? 'rgba(16,185,129,0.94)' : 'rgba(255,255,255,0.82)'}
            />
          )}
        </>
      )}

      <HarvestBurst trigger={burstTrigger} />

      {plotEffects.map((effect, index) => (
        <FloatingLabel3D
          key={effect.id}
          text={effect.text}
          color={effectColors[effect.kind] ?? effectColors.info}
          createdAt={effect.createdAt}
          delay={effect.delay ?? 0}
          baseY={1.75 + (index % 3) * 0.2}
        />
      ))}
    </group>
  )
}
