import { useState } from 'react'
import { Archive, Coins, Lock, ShoppingBasket, Sprout, Timer, TrendingUp } from 'lucide-react'
import { CROPS, SEED_PACK_SIZES } from '../data/crops.js'
import { cropDurationMs } from '../data/upgrades.js'
import { formatDuration, formatNumber, plural } from '../utils/format.js'

const accentStyles = {
  amber: 'bg-amber-100 text-amber-700',
  orange: 'bg-orange-100 text-orange-700',
  rose: 'bg-rose-100 text-rose-700',
  pink: 'bg-pink-100 text-pink-700',
  yellow: 'bg-yellow-100 text-yellow-700',
}

function SeedCard({ crop, level, count, coins, pack, selected, upgrades, onSelect, onBuy }) {
  const locked = level < crop.unlockLevel
  const cost = crop.seedCost * pack

  return (
    <div
      className={`overflow-hidden rounded-2xl border-2 transition ${
        selected
          ? 'border-emerald-400 bg-emerald-50/70 shadow-[0_0_0_3px_rgba(52,211,153,0.12)]'
          : 'border-stone-100 bg-white/80 hover:border-emerald-200'
      } ${locked ? 'opacity-60' : ''}`}
    >
      <button
        type="button"
        disabled={locked}
        onClick={() => onSelect(crop.id)}
        className="flex w-full items-center gap-3 p-2.5 text-left disabled:cursor-not-allowed"
      >
        <span
          className={`grid size-11 shrink-0 place-items-center rounded-xl text-2xl ${
            accentStyles[crop.accent] ?? 'bg-stone-100'
          }`}
        >
          {crop.emoji}
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-1.5">
            <span className="truncate text-sm font-extrabold text-stone-800">{crop.name}</span>
            {selected && !locked && (
              <span className="rounded-full bg-emerald-500 px-1.5 py-0.5 text-[9px] font-black uppercase text-white">
                выбор
              </span>
            )}
          </span>
          <span className="mt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[10px] font-bold text-stone-400">
            <span className="flex items-center gap-0.5">
              <Timer className="size-3" /> {formatDuration(cropDurationMs(crop.id, upgrades))}
            </span>
            <span className="flex items-center gap-0.5 text-amber-600">
              <Coins className="size-3" /> {crop.sellPrice}
            </span>
            <span className="flex items-center gap-0.5 text-violet-500">
              <TrendingUp className="size-3" /> +{crop.xp} XP
            </span>
          </span>
        </span>
        {locked ? (
          <span className="flex shrink-0 items-center gap-1 rounded-lg bg-stone-100 px-2 py-1 text-[10px] font-black text-stone-500">
            <Lock className="size-3" /> {crop.unlockLevel} ур.
          </span>
        ) : (
          <span className="shrink-0 rounded-lg bg-white px-2 py-1 text-[11px] font-black tabular-nums text-stone-500 shadow-sm">
            ×{count}
          </span>
        )}
      </button>

      {!locked && (
        <div className="flex items-center justify-between gap-2 border-t border-stone-100/80 bg-white/50 px-2.5 py-1.5">
          <span className="text-[10px] font-bold text-stone-400">
            Семя: <span className="text-stone-600">{crop.seedCost} монет</span>
          </span>
          <button
            type="button"
            onClick={() => onBuy(crop.id, pack)}
            disabled={coins < cost}
            className="flex items-center gap-1 rounded-lg bg-amber-400 px-2.5 py-1 text-[11px] font-black text-amber-950 shadow-sm transition hover:bg-amber-300 active:scale-95 disabled:bg-stone-200 disabled:text-stone-400"
          >
            <ShoppingBasket className="size-3" /> Купить ×{pack} · {formatNumber(cost)}
          </button>
        </div>
      )}
    </div>
  )
}

function BarnTab({ produce, coins, autoSell, onSell, onSellAll, onToggleAutoSell }) {
  const totalItems = CROPS.reduce((sum, crop) => sum + (produce[crop.id] ?? 0), 0)
  const totalValue = CROPS.reduce(
    (sum, crop) => sum + (produce[crop.id] ?? 0) * crop.sellPrice,
    0,
  )

  return (
    <div className="space-y-3">
      <div className="rounded-2xl border border-amber-100 bg-amber-50/70 p-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-extrabold text-stone-800">Авто-продажа урожая</p>
            <p className="text-[11px] font-semibold text-stone-500">
              Монеты сразу при сборе, минуя амбар
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={autoSell}
            onClick={onToggleAutoSell}
            className={`relative h-6 w-11 shrink-0 rounded-full transition ${
              autoSell ? 'bg-emerald-500' : 'bg-stone-300'
            }`}
          >
            <span
              className={`absolute top-0.5 size-5 rounded-full bg-white shadow transition-all ${
                autoSell ? 'left-[22px]' : 'left-0.5'
              }`}
            />
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between rounded-2xl bg-stone-50 px-3 py-2">
        <div>
          <p className="text-[11px] font-bold text-stone-400">В амбаре</p>
          <p className="text-sm font-extrabold text-stone-700">
            {totalItems} {plural(totalItems, ['культура', 'культуры', 'культур'])}
          </p>
        </div>
        <div className="text-right">
          <p className="text-[11px] font-bold text-stone-400">Стоимость</p>
          <p className="text-sm font-extrabold text-amber-700">{formatNumber(totalValue)} монет</p>
        </div>
      </div>

      <div className="space-y-2">
        {CROPS.map((crop) => {
          const count = produce[crop.id] ?? 0
          return (
            <div
              key={crop.id}
              className={`flex items-center gap-2.5 rounded-2xl border p-2 ${
                count > 0 ? 'border-stone-100 bg-white/80' : 'border-transparent bg-stone-50/60 opacity-50'
              }`}
            >
              <span className="grid size-10 place-items-center rounded-xl bg-stone-100 text-xl">
                {crop.emoji}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-extrabold text-stone-700">{crop.name}</p>
                <p className="text-[10px] font-bold text-stone-400">
                  {crop.sellPrice} монет / шт · в амбаре: {count}
                </p>
              </div>
              <button
                type="button"
                disabled={count === 0}
                onClick={() => onSell(crop.id, count)}
                className="rounded-lg bg-emerald-500 px-2.5 py-1.5 text-[11px] font-black text-white shadow-sm transition hover:bg-emerald-600 active:scale-95 disabled:bg-stone-200 disabled:text-stone-400"
              >
                Продать
              </button>
            </div>
          )
        })}
      </div>

      <button
        type="button"
        disabled={totalItems === 0}
        onClick={onSellAll}
        className="w-full rounded-2xl bg-gradient-to-r from-amber-400 to-orange-400 py-2.5 text-sm font-black text-amber-950 shadow-md transition hover:-translate-y-0.5 active:translate-y-0 disabled:from-stone-200 disabled:to-stone-200 disabled:text-stone-400 disabled:shadow-none"
      >
        Продать весь урожай · {formatNumber(totalValue)} монет
      </button>
      <p className="text-center text-[10px] font-bold text-stone-400">
        Баланс: {formatNumber(coins)} монет
      </p>
    </div>
  )
}

export default function ShopPanel({
  coins,
  level,
  seeds,
  produce,
  selectedCropId,
  upgrades,
  autoSell,
  onSelectCrop,
  onBuySeed,
  onSellProduce,
  onSellAll,
  onToggleAutoSell,
}) {
  const [tab, setTab] = useState('seeds')
  const [pack, setPack] = useState(1)
  const activeCrop = CROPS.find((crop) => crop.id === selectedCropId)

  return (
    <aside className="flex min-h-0 flex-col rounded-3xl border border-white/80 bg-white/70 p-4 shadow-[0_18px_45px_-28px_rgba(64,82,52,0.4)] backdrop-blur sm:p-5">
      <div className="mb-4 flex rounded-2xl bg-stone-100/80 p-1">
        <button
          type="button"
          onClick={() => setTab('seeds')}
          className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-black transition ${
            tab === 'seeds' ? 'bg-white text-emerald-700 shadow-sm' : 'text-stone-400 hover:text-stone-600'
          }`}
        >
          <Sprout className="size-4" /> Магазин семян
        </button>
        <button
          type="button"
          onClick={() => setTab('barn')}
          className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-black transition ${
            tab === 'barn' ? 'bg-white text-amber-700 shadow-sm' : 'text-stone-400 hover:text-stone-600'
          }`}
        >
          <Archive className="size-4" /> Амбар
        </button>
      </div>

      {tab === 'seeds' ? (
        <>
          <div className="mb-3 flex items-center justify-between gap-2 rounded-2xl bg-emerald-50 px-3 py-2">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-800">
              <span className="text-lg">{activeCrop?.emoji ?? '🌱'}</span>
              <span>
                Активное семя: <span className="font-black">{activeCrop?.name}</span>
              </span>
            </div>
            <div className="flex gap-0.5 rounded-lg bg-white/80 p-0.5">
              {SEED_PACK_SIZES.map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => setPack(size)}
                  className={`rounded-md px-1.5 py-0.5 text-[10px] font-black transition ${
                    pack === size ? 'bg-emerald-500 text-white' : 'text-stone-400 hover:text-stone-600'
                  }`}
                >
                  ×{size}
                </button>
              ))}
            </div>
          </div>
          <div className="scrollbar-thin max-h-[54vh] space-y-2 overflow-y-auto pr-1">
            {CROPS.map((crop) => (
              <SeedCard
                key={crop.id}
                crop={crop}
                level={level}
                count={seeds[crop.id] ?? 0}
                coins={coins}
                pack={pack}
                selected={crop.id === selectedCropId}
                upgrades={upgrades}
                onSelect={onSelectCrop}
                onBuy={onBuySeed}
              />
            ))}
          </div>
          <p className="mt-3 text-center text-[10px] font-bold text-stone-400">
            Выберите культуру, затем жмите на грядки
          </p>
        </>
      ) : (
        <BarnTab
          produce={produce}
          coins={coins}
          autoSell={autoSell}
          onSell={onSellProduce}
          onSellAll={onSellAll}
          onToggleAutoSell={onToggleAutoSell}
        />
      )}
    </aside>
  )
}
