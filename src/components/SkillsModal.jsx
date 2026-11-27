import { useEffect } from 'react'
import { Bot, Clover, Coins, GraduationCap, Lock, Sparkles, Sprout, X } from 'lucide-react'
import { UPGRADES } from '../data/upgrades.js'
import { formatNumber } from '../utils/format.js'

const ICONS = { Sprout, GraduationCap, Clover, Bot }

function UpgradeCard({ upgrade, level, playerLevel, coins, skillPoints, onBuy }) {
  const Icon = ICONS[upgrade.icon] ?? Sprout
  const current = level ?? 0
  const maxed = current >= upgrade.maxLevel
  const levelLocked = playerLevel < upgrade.requiredLevel
  const cost = upgrade.cost(current)
  const coinCost = cost.coins ?? 0
  const spCost = cost.skillPoints ?? 0
  const affordable = coins >= coinCost && skillPoints >= spCost

  return (
    <div
      className={`flex flex-col rounded-2xl border-2 p-3.5 transition ${
        levelLocked
          ? 'border-stone-100 bg-stone-50 opacity-60'
          : maxed
            ? 'border-emerald-200 bg-emerald-50/60'
            : 'border-stone-100 bg-white hover:border-emerald-200'
      }`}
    >
      <div className="flex items-start gap-3">
        <div className="grid size-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-emerald-100 to-lime-100 text-emerald-700">
          <Icon className="size-5" strokeWidth={2.3} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <h3 className="truncate text-sm font-black text-stone-800">{upgrade.name}</h3>
            <span className="shrink-0 text-[11px] font-black tabular-nums text-stone-400">
              {current}/{upgrade.maxLevel}
            </span>
          </div>
          <p className="mt-0.5 text-[11px] font-semibold leading-snug text-stone-400">
            {upgrade.description}
          </p>
        </div>
      </div>

      <div className="mt-3 flex gap-1">
        {Array.from({ length: upgrade.maxLevel }, (_, index) => (
          <span
            key={index}
            className={`h-1.5 flex-1 rounded-full ${
              index < current ? 'bg-emerald-500' : 'bg-stone-200'
            }`}
          />
        ))}
      </div>

      <div className="mt-3 rounded-xl bg-stone-50 px-2.5 py-2 text-[11px] font-bold">
        <p className="text-emerald-700">Сейчас: {upgrade.effectText(current)}</p>
        {!maxed && !levelLocked && (
          <p className="mt-0.5 text-stone-500">После покупки: {upgrade.nextText(current)}</p>
        )}
      </div>

      <div className="mt-auto pt-3">
        {levelLocked ? (
          <div className="flex items-center justify-center gap-1.5 rounded-xl bg-stone-100 py-2 text-[11px] font-black text-stone-500">
            <Lock className="size-3.5" /> Открыто с {upgrade.requiredLevel} уровня
          </div>
        ) : maxed ? (
          <div className="rounded-xl bg-emerald-500 py-2 text-center text-[11px] font-black text-white">
            Максимальный уровень
          </div>
        ) : (
          <button
            type="button"
            onClick={() => onBuy(upgrade.id)}
            disabled={!affordable}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 py-2 text-[11px] font-black text-white shadow-sm transition hover:bg-emerald-600 active:scale-[0.98] disabled:bg-stone-200 disabled:text-stone-400"
          >
            Улучшить
            {coinCost > 0 && (
              <span className="flex items-center gap-0.5 rounded-md bg-black/10 px-1.5 py-0.5">
                <Coins className="size-3" /> {formatNumber(coinCost)}
              </span>
            )}
            {spCost > 0 && (
              <span className="flex items-center gap-0.5 rounded-md bg-black/10 px-1.5 py-0.5">
                <Sparkles className="size-3" /> {spCost}
              </span>
            )}
          </button>
        )}
      </div>
    </div>
  )
}

export default function SkillsModal({ open, onClose, playerLevel, skillPoints, coins, upgrades, onBuyUpgrade }) {
  useEffect(() => {
    if (!open) return undefined
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-stone-900/40 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-white bg-cream-50 shadow-2xl">
        <div className="flex items-start justify-between gap-3 border-b border-stone-100 bg-white/80 px-5 py-4">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-black text-stone-800">
              <Sparkles className="size-5 text-violet-500" /> Дерево навыков
            </h2>
            <p className="text-xs font-semibold text-stone-400">
              Пассивные улучшения действуют сразу после покупки
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть"
            className="grid size-9 place-items-center rounded-xl bg-stone-100 text-stone-500 transition hover:bg-stone-200 hover:text-stone-800"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="flex flex-wrap gap-2 border-b border-stone-100 px-5 py-3 text-xs font-black">
          <span className="flex items-center gap-1.5 rounded-full bg-violet-100 px-3 py-1.5 text-violet-700">
            <Sparkles className="size-3.5" /> {skillPoints} очков навыков
          </span>
          <span className="flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1.5 text-amber-700">
            <Coins className="size-3.5" /> {formatNumber(coins)} монет
          </span>
          <span className="rounded-full bg-emerald-100 px-3 py-1.5 text-emerald-700">
            Уровень {playerLevel}
          </span>
        </div>

        <div className="scrollbar-thin grid gap-3 overflow-y-auto p-5 sm:grid-cols-2">
          {UPGRADES.map((upgrade) => (
            <UpgradeCard
              key={upgrade.id}
              upgrade={upgrade}
              level={upgrades[upgrade.id] ?? 0}
              playerLevel={playerLevel}
              coins={coins}
              skillPoints={skillPoints}
              onBuy={onBuyUpgrade}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
