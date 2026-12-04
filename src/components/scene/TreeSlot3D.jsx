import { Sparkles } from '@react-three/drei'
import { treeUnlockCost } from '../../data/maps.js'
import useHoldInteraction from '../../hooks/useHoldInteraction.js'
import { formatNumber } from '../../utils/format.js'
import { TreePlant } from './Plants.jsx'
import HarvestBurst from './HarvestBurst.jsx'
import ProgressBar3D from './ProgressBar3D.jsx'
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

const defaultTheme = {
  ring: '#9bb47c',
  soil: '#775335',
  soilLocked: '#9a8d80',
}

/** Отдельное место в саду под плодовое дерево. */
export default function TreeSlot3D({
  slot,
  position,
  mapId,
  mapConfig,
  effects,
  selectedSeed,
  onInteract,
  interactive = true,
}) {
  const { hovered, start, hoverIn, hoverOut } = useHoldInteraction(
    () => onInteract('tree', slot.id),
    { enabled: interactive },
  )
  const slotEffects = effects.filter((effect) => effect.plotId === `tree-${slot.id}`)
  const burstTrigger = slotEffects.find(
    (effect) => effect.kind === 'crop' || effect.kind === 'coin',
  )?.id
  const lockCost = treeUnlockCost(mapId, slot.id)
  const theme = mapConfig?.treeTheme ?? defaultTheme

  return (
    <group position={position}>
      <group onPointerDown={start} onPointerOver={hoverIn} onPointerOut={hoverOut}>
        <mesh position={[0, 0.08, 0]} receiveShadow castShadow>
          <cylinderGeometry args={[1.05, 1.12, 0.16, 20]} />
          <meshStandardMaterial color={theme.ring} roughness={1} />
        </mesh>
        <mesh position={[0, 0.17, 0]} receiveShadow castShadow>
          <cylinderGeometry args={[0.88, 0.9, 0.12, 20]} />
          <meshStandardMaterial
            color={slot.unlocked ? theme.soil : theme.soilLocked}
            roughness={1}
            emissive={hovered ? '#3f2d1c' : '#000000'}
            emissiveIntensity={hovered ? 0.28 : 0}
          />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.24, 0]}>
          <ringGeometry args={[0.9, 1.02, 32]} />
          <meshBasicMaterial
            color={slot.ready ? '#34d399' : '#a3e635'}
            transparent
            opacity={hovered ? 0.9 : slot.ready ? 0.45 : 0}
            depthWrite={false}
          />
        </mesh>
      </group>

      {!slot.unlocked ? (
        <group>
          <mesh position={[0, 0.7, 0]} castShadow>
            <boxGeometry args={[0.6, 0.5, 0.07]} />
            <meshStandardMaterial color="#a4774a" roughness={0.9} />
          </mesh>
          <Label3D
            text={`🔒 ${formatNumber(lockCost)} монет`}
            position={[0, 1.18, 0]}
            height={0.3}
            color="#fde68a"
          />
        </group>
      ) : (
        <>
          {slot.item ? (
            <>
              <TreePlant
                treeId={slot.item.id}
                progress={slot.progress}
                ready={slot.ready}
                phase={slot.id * 1.1}
              />
              {slot.ready && (
                <>
                  <Sparkles
                    count={8}
                    scale={[1.8, 1.6, 1.8]}
                    size={3}
                    speed={0.5}
                    color="#ffe066"
                    position={[0, 1.9, 0]}
                  />
                  <Label3D
                    text="Плоды готовы · собрать"
                    position={[0, 3.1, 0]}
                    height={0.31}
                    background="rgba(16,185,129,0.94)"
                  />
                </>
              )}
              <ProgressBar3D
                progress={slot.progress}
                ready={slot.ready}
                remainingMs={slot.remainingMs}
                position={[0, 2.55, 0]}
                width={1.25}
              />
            </>
          ) : (
            <Label3D
              text={hovered ? 'Посадить дерево!' : selectedSeed?.emoji ?? '🌳'}
              position={[0, 0.95, 0]}
              height={0.28}
              color={hovered ? '#ffffff' : '#57534e'}
              background={hovered ? 'rgba(16,185,129,0.94)' : 'rgba(255,255,255,0.82)'}
            />
          )}
        </>
      )}

      <HarvestBurst trigger={burstTrigger} />

      {slotEffects.map((effect, index) => (
        <FloatingLabel3D
          key={effect.id}
          text={effect.text}
          color={effectColors[effect.kind] ?? effectColors.info}
          createdAt={effect.createdAt}
          delay={effect.delay ?? 0}
          baseY={2.9 + (index % 3) * 0.2}
        />
      ))}
    </group>
  )
}
