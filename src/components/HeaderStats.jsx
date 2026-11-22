import { Coins, Leaf, Settings2, Sparkles, Sprout } from 'lucide-react'
import { formatNumber } from '../utils/format.js'

export default function HeaderStats({
  coins,
  levelInfo,
  skillPoints,
  farmInfo,
  onOpenSkills,
  onOpenSettings,
}) {
  return (
    <div className="pointer-events-auto absolute left-3 top-3 z-30 flex max-w-[calc(100vw-1.5rem)] flex-wrap items-center gap-2 sm:left-4 sm:top-4">
      <div className="flex items-center gap-2 rounded-2xl border border-white/70 bg-white/85 px-2.5 py-2 shadow-lg backdrop-blur-xl">
        <div className="grid size-8 place-items-center rounded-xl bg-leaf-600 text-white shadow-md shadow-leaf-600/25">
          <Leaf className="size-4" strokeWidth={2.4} />
        </div>
        <div className="hidden leading-tight sm:block">
          <p className="text-[11px] font-black tracking-tight text-stone-800">Уютная ферма</p>
          <p className="text-[9px] font-bold uppercase tracking-wide text-stone-400">3D simulator</p>
        </div>
      </div>

      <div className="flex items-center gap-1.5 rounded-2xl border border-amber-200/80 bg-amber-50/95 px-2.5 py-2 shadow-lg backdrop-blur-xl">
        <Coins className="size-4 text-amber-500" strokeWidth={2.4} />
        <span className="min-w-10 text-xs font-extrabold tabular-nums text-amber-800">
          {formatNumber(coins)}
        </span>
      </div>

      {farmInfo && (
        <div className="hidden items-center gap-1.5 rounded-2xl border border-emerald-100 bg-white/85 px-2.5 py-2 text-[11px] font-black text-emerald-700 shadow-lg backdrop-blur-xl xl:flex">
          <Sprout className="size-3.5" />
          {farmInfo.unlocked}/{farmInfo.total} грядок
          {farmInfo.ready > 0 && (
            <span className="rounded-full bg-emerald-500 px-1.5 py-0.5 text-[9px] text-white">
              {farmInfo.ready} готово
            </span>
          )}
        </div>
      )}

      <div className="hidden w-40 rounded-2xl border border-white/70 bg-white/85 px-3 py-1.5 shadow-lg backdrop-blur-xl sm:block">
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
        className="relative flex items-center gap-1.5 rounded-2xl border border-violet-200 bg-violet-50/95 px-2.5 py-2 text-xs font-extrabold text-violet-700 shadow-lg backdrop-blur-xl transition hover:-translate-y-0.5 hover:bg-violet-100 active:translate-y-0"
      >
        <Sparkles className="size-4" />
        <span className="hidden sm:inline">Навыки</span>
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
        className="grid size-10 place-items-center rounded-2xl border border-white/70 bg-white/85 text-stone-500 shadow-lg backdrop-blur-xl transition hover:-translate-y-0.5 hover:text-stone-800 active:translate-y-0"
      >
        <Settings2 className="size-4.5" />
      </button>

      <div className="order-last w-full max-w-64 rounded-2xl border border-white/70 bg-white/85 px-3 py-1.5 shadow-lg backdrop-blur-xl sm:hidden">
        <div className="mb-1 flex items-baseline justify-between text-[10px] font-black text-stone-500">
          <span>Уровень {levelInfo.level}</span>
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
