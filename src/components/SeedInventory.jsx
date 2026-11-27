import { CROPS } from '../data/crops.js'
import { TREES } from '../data/trees.js'
import { formatNumber } from '../utils/format.js'

const SEEDS = [...CROPS, ...TREES]

/** Компактный ряд семян рядом с монетками: те же иконки, что в панели фермера. */
export default function SeedInventory({ seeds = {}, selectedSeedId }) {
  return (
    <div
      className="scrollbar-thin flex h-10 min-w-0 max-w-full shrink items-center gap-0.5 overflow-x-auto rounded-xl border border-white/70 bg-white/85 px-1.5 shadow-lg backdrop-blur-xl [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      role="group"
      aria-label="Семена в наличии"
      title="Семена в наличии"
    >
      {SEEDS.map((item) => {
        const count = seeds[item.id] ?? 0
        const isActive = item.id === selectedSeedId
        return (
          <span
            key={item.id}
            className={`flex h-8 shrink-0 items-center gap-0.5 rounded-lg px-1.5 text-[11px] font-black tabular-nums ${
              isActive
                ? 'bg-emerald-100 text-emerald-800 ring-1 ring-emerald-400'
                : count > 0
                  ? 'text-stone-600'
                  : 'text-stone-300'
            }`}
            title={`${item.name}: ${formatNumber(count)} шт.`}
          >
            <span
              className={`text-sm leading-none ${count > 0 ? '' : 'grayscale opacity-60'}`}
              aria-hidden="true"
            >
              {item.emoji}
            </span>
            <span>{formatNumber(count)}</span>
          </span>
        )
      })}
    </div>
  )
}
