import { CROPS } from '../data/crops.js'
import { sellPriceFor } from '../data/maps.js'
import { TREES } from '../data/trees.js'

const ALL_ITEMS = [...CROPS, ...TREES]

/** Наценка на товар дня. Не хранится в сохранении — считается от номера дня. */
export const MARKET_BONUS = 0.5

/**
 * Товар дня выбирается детерминированно от номера дня. Список не зависит от
 * уровня игрока, поэтому спрос не «перескакивает» на другой товар посреди дня
 * после повышения уровня — интерфейс и продажа всегда совпадают.
 */
export function marketItemFor(day) {
  const index =
    ((Math.max(1, Math.floor(day)) * 3 + 1) % ALL_ITEMS.length + ALL_ITEMS.length) %
    ALL_ITEMS.length
  return ALL_ITEMS[index]
}

export function isMarketBoosted(itemId, day) {
  return marketItemFor(day)?.id === itemId
}

/** Цена продажи с учётом ежедневного спроса. */
export function marketSellPrice(item, mapConfig, day) {
  const base = sellPriceFor(item, mapConfig)
  return isMarketBoosted(item.id, day) ? Math.round(base * (1 + MARKET_BONUS)) : base
}
