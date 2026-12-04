import { computeReadyAt } from '../game/time.js'
import { getCrop } from './crops.js'
import { getTree } from './trees.js'
import { growthMultiplier } from './upgrades.js'

/** Любая посадочная единица: однолетняя культура или плодовое дерево. */
export const getItem = (id) => getCrop(id) ?? getTree(id)

export const getItemType = (id) => (getCrop(id) ? 'crop' : getTree(id) ? 'tree' : null)

/** Базовое время роста с учётом прокачки и сложности карты (без ночи). */
export const itemDurationMs = (id, upgrades, growthFactor = 1) => {
  const item = getItem(id)
  if (!item) return 0
  return Math.max(1000, Math.round((item.growTime * 1000 * growthFactor) / growthMultiplier(upgrades)))
}

/**
 * Сколько реально ждать до созревания, если посадить сейчас. Учитывает и
 * «Зелёный палец», и текущую фазу суток — те же правила, что и у грядки.
 */
export const itemEffectiveDurationMs = (id, upgrades, growthFactor = 1, now = Date.now()) => {
  const durationMs = itemDurationMs(id, upgrades, growthFactor)
  if (!durationMs) return 0
  return Math.max(0, computeReadyAt(now, durationMs) - now)
}
