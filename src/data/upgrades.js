import { getCrop } from './crops.js'

/**
 * Пассивные способности. Для каждой указаны формула стоимости и формула
 * эффекта от уровня — движок не знает ничего о конкретных числах.
 */
export const UPGRADES = [
  {
    id: 'greenThumb',
    name: 'Зелёный палец',
    icon: 'Sprout',
    description: 'Ускоряет рост всех культур, включая уже посаженные.',
    maxLevel: 8,
    requiredLevel: 1,
    cost: (level) => ({ coins: Math.round(90 * 1.8 ** level) }),
    effect: (level) => 1 + level * 0.12,
    effectText: (level) => `+${level * 12}% скорости роста`,
    nextText: (level) => `+${(level + 1) * 12}% скорости роста`,
  },
  {
    id: 'experiencedFarmer',
    name: 'Опытный фермер',
    icon: 'GraduationCap',
    description: 'Даёт больше опыта за каждый собранный урожай.',
    maxLevel: 5,
    requiredLevel: 2,
    cost: (level) => ({ skillPoints: 1 + level }),
    effect: (level) => 1 + level * 0.15,
    effectText: (level) => `+${level * 15}% получаемого XP`,
    nextText: (level) => `+${(level + 1) * 15}% получаемого XP`,
  },
  {
    id: 'luckyHarvest',
    name: 'Удачный урожай',
    icon: 'Clover',
    description: 'Шанс собрать с грядки двойной урожай.',
    maxLevel: 6,
    requiredLevel: 3,
    cost: (level) => ({ skillPoints: 1 + level }),
    effect: (level) => Math.min(level * 0.08, 0.48),
    effectText: (level) => `${Math.round(Math.min(level * 0.08, 0.48) * 100)}% шанс x2`,
    nextText: (level) => `${Math.round(Math.min((level + 1) * 0.08, 0.48) * 100)}% шанс x2`,
  },
  {
    id: 'autoHarvester',
    name: 'Авто-сборщик',
    icon: 'Bot',
    description:
      '1 ур. — сам собирает спелые грядки. 2 ур. — дополнительно пересаживает семена.',
    maxLevel: 2,
    requiredLevel: 8,
    cost: (level) => ({ coins: Math.round(1200 * 2.2 ** level), skillPoints: 2 + level }),
    effect: (level) => level,
    effectText: (level) =>
      level === 0 ? 'Выключен' : level === 1 ? 'Авто-сбор включён' : 'Авто-сбор + пересадка',
    nextText: () => 'Авто-сбор + пересадка',
  },
]

export const UPGRADE_BY_ID = Object.fromEntries(UPGRADES.map((upgrade) => [upgrade.id, upgrade]))

export const getUpgrade = (id) => UPGRADE_BY_ID[id] ?? null

export const getUpgradeCost = (id, level) => getUpgrade(id)?.cost(level) ?? {}

export const growthMultiplier = (upgrades) => getUpgrade('greenThumb').effect(upgrades.greenThumb ?? 0)

export const xpMultiplier = (upgrades) =>
  getUpgrade('experiencedFarmer').effect(upgrades.experiencedFarmer ?? 0)

export const luckyChance = (upgrades) => getUpgrade('luckyHarvest').effect(upgrades.luckyHarvest ?? 0)

export const autoHarvesterLevel = (upgrades) => upgrades.autoHarvester ?? 0

/** Фактическое время роста с учётом прокачки на момент посадки. */
export const cropDurationMs = (cropId, upgrades) => {
  const crop = getCrop(cropId)
  if (!crop) return 0
  return Math.max(1000, Math.round((crop.growTime * 1000) / growthMultiplier(upgrades)))
}
