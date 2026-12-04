import { Coins, Info, Lock, Moon, Sparkles, Sprout, Sun, Trophy } from 'lucide-react'
import { MAPS } from '../data/maps.js'
import {
  DAY_GROWTH_FACTOR,
  HALF_DAY_MS,
  NIGHT_GROWTH_FACTOR,
} from '../game/time.js'
import SeedInventory from './SeedInventory.jsx'
import { formatNumber } from '../utils/format.js'

const pill =
  'flex h-10 shrink-0 items-center rounded-xl border border-white/70 bg-white/85 shadow-lg backdrop-blur-xl'

function LevelProgress({ level, mapName, levelInfo, className }) {
  const hint = `Уровень ${level} · ${mapName}: ${levelInfo.current}/${levelInfo.required} XP`

  return (
    <div
      className={`relative flex h-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/70 bg-stone-100/80 px-4 shadow-lg backdrop-blur-xl ${className}`}
      title={hint}
      aria-label={hint}
      role="img"
    >
      <div
        className="absolute inset-y-0 left-0 bg-gradient-to-r from-amber-200/90 via-lime-200/90 to-emerald-300/90 transition-[width] duration-300 ease-out"
        style={{ width: `${levelInfo.ratio * 100}%` }}
      />
      <span className="relative z-10 text-sm font-black text-stone-800">Уровень {level}</span>
    </div>
  )
}

export default function HeaderStats({
  coins,
  levelInfo,
  skillPoints,
  farmInfo,
  mapConfig,
  activeMap,
  unlockedMaps,
  level,
  dayInfo,
  seeds,
  selectedSeedId,
  onOpenSkills,
  onOpenAchievements,
  claimableAchievements = 0,
  onSwitchMap,
}) {
  const growthFactor = dayInfo.isDay ? DAY_GROWTH_FACTOR : NIGHT_GROWTH_FACTOR
  const growthHint = `${dayInfo.isDay ? 'Днём' : 'Ночью'} рост ×${growthFactor}`

  return (
    <div className="pointer-events-auto absolute left-3 right-3 top-3 z-30 flex flex-wrap items-center gap-2 sm:left-4 sm:right-auto sm:top-4">
      <div className={`${pill} gap-1.5 border-amber-200/80 bg-amber-50/95 px-2.5`}>
        <Coins className="size-4 text-amber-500" strokeWidth={2.4} />
        <span className="min-w-10 text-xs font-extrabold tabular-nums text-amber-800">
          {formatNumber(coins)}
        </span>
      </div>

      <SeedInventory seeds={seeds} selectedSeedId={selectedSeedId} />

      <div className={`${pill} gap-1 p-1`}>
        {MAPS.map((map) => {
          const unlocked = unlockedMaps.includes(map.id)
          const active = map.id === activeMap
          return (
            <button
              key={map.id}
              type="button"
              disabled={!unlocked}
              onClick={() => onSwitchMap(map.id)}
              aria-label={`Карта ${map.name}`}
              title={unlocked ? map.name : `Откроется на ${map.unlockLevel} уровне`}
              className={`flex h-8 items-center gap-1.5 rounded-lg px-2 text-[11px] font-black transition ${
                active
                  ? 'bg-leaf-600 text-white shadow-sm'
                  : unlocked
                    ? 'text-stone-500 hover:bg-stone-100 hover:text-stone-800'
                    : 'text-stone-300'
              }`}
            >
              <span>{map.icon}</span>
              {!unlocked && <Lock className="size-3" />}
            </button>
          )
        })}
      </div>

      <div
        className={`${pill} clock-border gap-1.5 px-2.5`}
        style={{
          '--clock-duration': `${HALF_DAY_MS}ms`,
          '--clock-delay': `${Math.round(-dayInfo.clockProgress * HALF_DAY_MS)}ms`,
          '--clock-color': dayInfo.isDay ? '#f59e0b' : '#818cf8',
        }}
        title={`${dayInfo.isDay ? 'День' : 'Ночь'} ${dayInfo.day}`}
      >
        {dayInfo.isDay ? (
          <Sun className="size-4 text-amber-500" strokeWidth={2.4} />
        ) : (
          <Moon className="size-4 text-indigo-400" strokeWidth={2.4} />
        )}
        <span className="text-[11px] font-black text-stone-700">
          {dayInfo.isDay ? 'День' : 'Ночь'}{' '}
          <span className="inline-block w-5 text-right tabular-nums">{dayInfo.day}</span>
        </span>
        <span
          className="grid size-4 place-items-center rounded-full text-stone-400"
          title={growthHint}
          aria-label={growthHint}
          role="img"
        >
          <Info className="size-3.5" />
        </span>
      </div>

      {farmInfo && (
        <div className={`${pill} hidden gap-1.5 border-emerald-100 px-2.5 text-[11px] font-black text-emerald-700 xl:flex`}>
          <Sprout className="size-3.5" />
          {farmInfo.unlocked}/{farmInfo.total} грядок
          {farmInfo.ready > 0 && (
            <span className="rounded-full bg-emerald-500 px-1.5 py-0.5 text-[9px] text-white">
              {farmInfo.ready} готово
            </span>
          )}
        </div>
      )}

      <LevelProgress
        level={level}
        mapName={mapConfig.name}
        levelInfo={levelInfo}
        className="hidden w-40 sm:flex"
      />

      <button
        type="button"
        onClick={onOpenAchievements}
        className={`${pill} relative gap-1.5 border-amber-200 bg-amber-50/95 px-2.5 text-xs font-extrabold text-amber-700 transition hover:-translate-y-0.5 hover:bg-amber-100 active:translate-y-0`}
      >
        <Trophy className="size-4" />
        <span className="hidden md:inline">Награды</span>
        {claimableAchievements > 0 && (
          <span className="absolute -right-1.5 -top-1.5 grid size-5 place-items-center rounded-full bg-amber-500 text-[11px] font-black text-white shadow-md animate-pop">
            {claimableAchievements}
          </span>
        )}
      </button>

      <button
        type="button"
        onClick={onOpenSkills}
        className={`${pill} relative gap-1.5 border-violet-200 bg-violet-50/95 px-2.5 text-xs font-extrabold text-violet-700 transition hover:-translate-y-0.5 hover:bg-violet-100 active:translate-y-0`}
      >
        <Sparkles className="size-4" />
        <span className="hidden md:inline">Навыки</span>
        {skillPoints > 0 && (
          <span className="absolute -right-1.5 -top-1.5 grid size-5 place-items-center rounded-full bg-violet-600 text-[11px] font-black text-white shadow-md animate-pop">
            {skillPoints}
          </span>
        )}
      </button>

      <LevelProgress
        level={level}
        mapName={mapConfig.name}
        levelInfo={levelInfo}
        className="w-36 sm:hidden"
      />
    </div>
  )
}
