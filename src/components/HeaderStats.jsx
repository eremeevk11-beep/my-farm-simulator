import { Coins, Info, Lock, Moon, Settings2, Sparkles, Sprout, Sun } from 'lucide-react'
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
  onOpenSettings,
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
              <span className="hidden lg:inline">{map.name}</span>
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

      <div className={`${pill} hidden w-40 flex-col justify-center px-3 sm:flex`}>
        <div className="mb-1 flex items-baseline justify-between text-[10px] font-black text-stone-500">
          <span>Уровень {levelInfo.level}</span>
          <span className="tabular-nums text-stone-400">
            {levelInfo.current}/{levelInfo.required}
          </span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-stone-100">
          <div
            className="h-full rounded-full bg-gradient-to-r from-amber-400 to-emerald-500 transition-[width] duration-300 ease-out"
            style={{ width: `${Math.max(2, levelInfo.ratio * 100)}%` }}
          />
        </div>
      </div>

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

      <button
        type="button"
        onClick={onOpenSettings}
        aria-label="Настройки"
        className={`${pill} grid w-10 place-items-center text-stone-500 transition hover:-translate-y-0.5 hover:text-stone-800 active:translate-y-0`}
      >
        <Settings2 className="size-4.5" />
      </button>

      <div className={`${pill} flex-col justify-center px-3 sm:hidden`}>
        <div className="mb-1 flex items-baseline justify-between text-[10px] font-black text-stone-500">
          <span>
            Уровень {level} · {mapConfig.name}
          </span>
          <span className="tabular-nums text-stone-400">
            {levelInfo.current}/{levelInfo.required} XP
          </span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-stone-100">
          <div
            className="h-full rounded-full bg-gradient-to-r from-amber-400 to-emerald-500 transition-[width] duration-300"
            style={{ width: `${Math.max(2, levelInfo.ratio * 100)}%` }}
          />
        </div>
      </div>
    </div>
  )
}
