import { useState } from 'react'
import {
  Archive,
  ChevronRight,
  Coins,
  Lock,
  ShoppingBasket,
  Sprout,
  Timer,
  TreePine,
  TrendingUp,
} from 'lucide-react'
import { CROPS, SEED_PACK_SIZES } from '../data/crops.js'
import { getItem, itemDurationMs, itemEffectiveDurationMs } from '../data/items.js'
import { seedCostFor, xpFor } from '../data/maps.js'
import { TREES } from '../data/trees.js'
import { marketSellPrice } from '../game/market.js'
import { formatDuration, formatNumber, plural } from '../utils/format.js'

const accentStyles = {
  amber: 'bg-amber-100 text-amber-700',
  orange: 'bg-orange-100 text-orange-700',
  rose: 'bg-rose-100 text-rose-700',
  pink: 'bg-pink-100 text-pink-700',
  yellow: 'bg-yellow-100 text-yellow-700',
  lime: 'bg-lime-100 text-lime-700',
}

const ALL_ITEMS = [...CROPS, ...TREES]

function SeedCard({
  item,
  level,
  count,
  coins,
  pack,
  selected,
  upgrades,
  mapConfig,
  isTree,
  now,
  isNight,
  marketDay,
  boosted,
  onSelect,
  onBuy,
}) {
  const locked = level < item.unlockLevel
  const seedCost = seedCostFor(item, mapConfig)
  const cost = seedCost * pack
  const price = marketSellPrice(item, mapConfig, marketDay)
  const baseDuration = itemDurationMs(item.id, upgrades, mapConfig.growthFactor)
  const duration = itemEffectiveDurationMs(
    item.id,
    upgrades,
    mapConfig.growthFactor,
    now,
  )
  const durationHint = `${item.name}: ${formatDuration(baseDuration)} без учёта ночи${
    isNight ? `, ночью рост замедлен — сейчас ${formatDuration(duration)}` : ''
  }`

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
        onClick={() => onSelect(item.id)}
        className="flex w-full items-center gap-3 p-2.5 text-left disabled:cursor-not-allowed"
      >
        <span
          className={`grid size-11 shrink-0 place-items-center rounded-xl text-2xl ${
            accentStyles[item.accent] ?? 'bg-stone-100'
          }`}
        >
          {item.emoji}
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-1.5">
            <span className="truncate text-sm font-extrabold text-stone-800">{item.name}</span>
            {isTree && (
              <span className="rounded-full bg-lime-100 px-1.5 py-0.5 text-[9px] font-black uppercase text-lime-700">
                дерево
              </span>
            )}
            {selected && !locked && (
              <span className="rounded-full bg-emerald-500 px-1.5 py-0.5 text-[9px] font-black uppercase text-white">
                выбор
              </span>
            )}
          </span>
          <span className="mt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[10px] font-bold text-stone-400">
            <span className="flex items-center gap-0.5" title={durationHint}>
              <Timer className="size-3" /> {formatDuration(duration)}
            </span>
            <span className="flex items-center gap-0.5 text-amber-600" title={boosted ? 'Товар дня: цена продажи +50%' : undefined}>
              <Coins className="size-3" /> {formatNumber(price)}
              {boosted && (
                <span className="rounded bg-orange-100 px-1 py-0.5 text-[9px] font-black text-orange-700">
                  спрос +50%
                </span>
              )}
            </span>
            <span className="flex items-center gap-0.5 text-violet-500">
              <TrendingUp className="size-3" /> +{xpFor(item, mapConfig)} XP
            </span>
          </span>
        </span>
        {locked ? (
          <span className="flex shrink-0 items-center gap-1 rounded-lg bg-stone-100 px-2 py-1 text-[10px] font-black text-stone-500">
            <Lock className="size-3" /> {item.unlockLevel} ур.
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
            Семя: <span className="text-stone-600">{formatNumber(seedCost)} монет</span>
          </span>
          <button
            type="button"
            onClick={() => onBuy(item.id, pack)}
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

function BarnTab({ produce, coins, autoSell, mapConfig, market, onSell, onSellAll, onToggleAutoSell }) {
  const marketDay = market?.day ?? 1
  const priceOf = (item) => marketSellPrice(item, mapConfig, marketDay)
  const totalItems = ALL_ITEMS.reduce((sum, item) => sum + (produce[item.id] ?? 0), 0)
  const totalValue = ALL_ITEMS.reduce(
    (sum, item) => sum + (produce[item.id] ?? 0) * priceOf(item),
    0,
  )

  return (
    <div className="scrollbar-thin flex min-h-0 flex-1 flex-col space-y-3 overflow-y-auto pr-1">
      {market?.item && (
        <div className="flex items-center gap-2.5 rounded-2xl border border-orange-100 bg-orange-50/80 px-3 py-2">
          <span className="text-xl">{market.item.emoji}</span>
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-black uppercase tracking-wider text-orange-500">
              Спрос дня
            </p>
            <p className="truncate text-xs font-extrabold text-orange-800">
              {market.item.name} · +{Math.round(market.bonus * 100)}% к продаже
            </p>
          </div>
          <TrendingUp className="size-4 shrink-0 text-orange-500" />
        </div>
      )}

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
            {totalItems} {plural(totalItems, ['товар', 'товара', 'товаров'])}
          </p>
        </div>
        <div className="text-right">
          <p className="text-[11px] font-bold text-stone-400">Стоимость</p>
          <p className="text-sm font-extrabold text-amber-700">{formatNumber(totalValue)} монет</p>
        </div>
      </div>

      <div className="space-y-2">
        {ALL_ITEMS.map((item) => {
          const count = produce[item.id] ?? 0
          const boosted = market?.item?.id === item.id
          return (
            <div
              key={item.id}
              className={`flex items-center gap-2.5 rounded-2xl border p-2 ${
                count > 0 ? 'border-stone-100 bg-white/80' : 'border-transparent bg-stone-50/60 opacity-50'
              }`}
            >
              <span
                className={`grid size-10 place-items-center rounded-xl bg-stone-100 text-xl ${
                  count > 0 ? '' : 'grayscale'
                }`}
              >
                {item.emoji}
              </span>
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-1 truncate text-xs font-extrabold text-stone-700">
                  {item.name}
                  {boosted && (
                    <span className="rounded bg-orange-100 px-1 py-0.5 text-[9px] font-black text-orange-700">
                      спрос
                    </span>
                  )}
                </p>
                <p className="text-[10px] font-bold text-stone-400">
                  {formatNumber(priceOf(item))} монет / шт · в амбаре: {count}
                </p>
              </div>
              <button
                type="button"
                disabled={count === 0}
                onClick={() => onSell(item.id, count)}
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
  selectedSeedId,
  upgrades,
  autoSell,
  mapConfig,
  market,
  now,
  isNight,
  onSelectSeed,
  onBuySeed,
  onSellProduce,
  onSellAll,
  onToggleAutoSell,
}) {
  const [tab, setTab] = useState('seeds')
  const [pack, setPack] = useState(1)
  const [collapsed, setCollapsed] = useState(
    () => typeof window !== 'undefined' && window.innerWidth < 640,
  )
  const activeItem = getItem(selectedSeedId)
  const activeCount = seeds[selectedSeedId] ?? 0
  const items = tab === 'trees' ? TREES : CROPS

  if (collapsed) {
    return (
      <button
        type="button"
        onClick={() => setCollapsed(false)}
        className="pointer-events-auto absolute bottom-3 right-3 z-30 flex h-10 items-center gap-2 rounded-xl border border-white/70 bg-white/90 px-3 text-xs font-black text-stone-700 shadow-xl backdrop-blur-xl transition hover:bg-white sm:bottom-4 sm:right-4"
      >
        <ShoppingBasket className="size-4 text-emerald-600" /> Магазин / Амбар
      </button>
    )
  }

  const tabs = [
    { id: 'seeds', label: 'Семена', icon: Sprout },
    { id: 'trees', label: 'Деревья', icon: TreePine },
    { id: 'barn', label: 'Амбар', icon: Archive },
  ]

  return (
    <aside className="pointer-events-auto absolute bottom-3 right-3 z-30 flex h-[48vh] w-[min(22rem,calc(100vw-1.5rem))] flex-col overflow-hidden rounded-3xl border border-white/70 bg-white/85 shadow-2xl backdrop-blur-xl sm:bottom-4 sm:right-4 sm:top-20 sm:h-auto">
      <div className="flex h-10 shrink-0 items-center justify-between border-b border-stone-100 px-3">
        <p className="text-[10px] font-black uppercase tracking-widest text-stone-400">
          Панель фермера
        </p>
        <button
          type="button"
          onClick={() => setCollapsed(true)}
          aria-label="Свернуть панель"
          className="grid size-7 place-items-center rounded-lg text-stone-400 transition hover:bg-stone-100 hover:text-stone-700"
        >
          <ChevronRight className="size-4" />
        </button>
      </div>

      <div className="flex min-h-0 flex-1 flex-col p-3 sm:p-4">
        <div className="mb-3 flex shrink-0 rounded-2xl bg-stone-100/80 p-1">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2 text-[11px] font-black transition ${
                tab === id ? 'bg-white text-emerald-700 shadow-sm' : 'text-stone-400 hover:text-stone-600'
              }`}
            >
              <Icon className="size-4" /> {label}
            </button>
          ))}
        </div>

        {tab === 'barn' ? (
          <BarnTab
            produce={produce}
            coins={coins}
            autoSell={autoSell}
            mapConfig={mapConfig}
            market={market}
            onSell={onSellProduce}
            onSellAll={onSellAll}
            onToggleAutoSell={onToggleAutoSell}
          />
        ) : (
          <>
            <div className="mb-3 flex shrink-0 items-center justify-between gap-2 rounded-2xl bg-emerald-50 px-3 py-2">
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-800">
                <span className="text-lg">{activeItem?.emoji ?? '🌱'}</span>
                <span>
                  Активное семя: <span className="font-black">{activeItem?.name}</span>
                  <span
                    className={`ml-1.5 inline-block rounded-md px-1.5 py-0.5 text-[10px] font-black ${
                      activeCount > 0
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-rose-100 text-rose-600'
                    }`}
                  >
                    {activeCount > 0 ? `${activeCount} шт.` : 'нет семян'}
                  </span>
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
            <div className="scrollbar-thin min-h-0 flex-1 space-y-2 overflow-y-auto pr-1">
              {items.map((item) => (
                <SeedCard
                  key={item.id}
                  item={item}
                  level={level}
                  count={seeds[item.id] ?? 0}
                  coins={coins}
                  pack={pack}
                  selected={item.id === selectedSeedId}
                  upgrades={upgrades}
                  mapConfig={mapConfig}
                  isTree={tab === 'trees'}
                  now={now}
                  isNight={isNight}
                  marketDay={market?.day ?? 1}
                  boosted={market?.item?.id === item.id}
                  onSelect={onSelectSeed}
                  onBuy={onBuySeed}
                />
              ))}
            </div>
            <p className="mt-3 shrink-0 text-center text-[10px] font-bold text-stone-400">
              {tab === 'trees'
                ? 'Деревья растут в разы дольше — выберите семя и жмите на места в саду'
                : 'Выберите семя, затем жмите на грядки'}
            </p>
            {isNight && (
              <p className="mt-1 shrink-0 text-center text-[10px] font-bold text-indigo-400">
                🌙 Ночью рост медленнее — время в карточках уже с учётом ночи
              </p>
            )}
          </>
        )}
      </div>
    </aside>
  )
}
