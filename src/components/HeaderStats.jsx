import { Coins, Leaf, Settings2, Sparkles } from 'lucide-react'
import { formatNumber } from '../utils/format.js'

export default function HeaderStats({
  coins,
  levelInfo,
  skillPoints,
  onOpenSkills,
  onOpenSettings,
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-white/70 bg-cream-50/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-2.5">
          <div className="grid size-10 place-items-center rounded-2xl bg-leaf-600 text-white shadow-lg shadow-leaf-600/20">
            <Leaf className="size-5" strokeWidth={2.4} />
          </div>
          <div className="leading-tight">
            <p className="text-sm font-black tracking-tight text-stone-800 sm:text-base">
              Уютная ферма
            </p>
            <p className="text-[11px] font-semibold text-stone-400">grown with love</p>
          </div>
        </div>

        <div className="ml-auto flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2 rounded-2xl border border-amber-200/80 bg-amber-50 px-3 py-2 shadow-sm">
            <Coins className="size-4 text-amber-500" strokeWidth={2.4} />
            <span className="min-w-12 text-sm font-extrabold tabular-nums text-amber-800">
              {formatNumber(coins)}
            </span>
          </div>

          <div className="hidden w-44 rounded-2xl border border-emerald-100 bg-white/80 px-3 py-1.5 shadow-sm sm:block">
            <div className="mb-1 flex items-baseline justify-between text-[11px] font-bold text-stone-500">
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
            className="relative flex items-center gap-2 rounded-2xl border border-violet-200 bg-violet-50 px-3 py-2 text-sm font-extrabold text-violet-700 shadow-sm transition hover:-translate-y-0.5 hover:bg-violet-100 active:translate-y-0"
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
            className="grid size-10 place-items-center rounded-2xl border border-stone-200 bg-white/80 text-stone-500 shadow-sm transition hover:-translate-y-0.5 hover:text-stone-800 active:translate-y-0"
          >
            <Settings2 className="size-4.5" />
          </button>
        </div>
      </div>
    </header>
  )
}
