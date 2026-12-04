import { MAPS } from './maps.js'
import { UPGRADES } from './upgrades.js'

const countCells = (state, key, predicate) =>
  Object.values(state.maps).reduce(
    (sum, map) => sum + (map?.[key]?.filter(predicate).length ?? 0),
    0,
  )

const anyUpgradeMaxed = (state) =>
  UPGRADES.some((upgrade) => (state.upgrades?.[upgrade.id] ?? 0) >= upgrade.maxLevel)

/**
 * Достижения — долгосрочные цели. У каждого есть формула прогресса от
 * состояния игры и награда, которую можно забрать вручную.
 */
export const ACHIEVEMENTS = [
  {
    id: 'firstHarvest',
    name: 'Первый урожай',
    description: 'Соберите первое растение.',
    icon: 'Sprout',
    reward: { coins: 40 },
    progress: (state) => [state.stats.harvested, 1],
  },
  {
    id: 'hundredHarvests',
    name: 'Опытный сборщик',
    description: 'Соберите 100 растений.',
    icon: 'Clover',
    reward: { skillPoints: 1 },
    progress: (state) => [state.stats.harvested, 100],
  },
  {
    id: 'fiveHundredHarvests',
    name: 'Мастер урожая',
    description: 'Соберите 500 растений.',
    icon: 'Trophy',
    reward: { skillPoints: 3 },
    progress: (state) => [state.stats.harvested, 500],
  },
  {
    id: 'planter',
    name: 'Трудолюбивый фермер',
    description: 'Посадите 150 растений.',
    icon: 'TreePine',
    reward: { coins: 500 },
    progress: (state) => [state.stats.planted, 150],
  },
  {
    id: 'rich',
    name: 'Крепкое хозяйство',
    description: 'Заработайте 25 000 монет на продажах.',
    icon: 'Coins',
    reward: { skillPoints: 2 },
    progress: (state) => [state.stats.earned, 25000],
  },
  {
    id: 'level10',
    name: 'Десятый уровень',
    description: 'Достигните 10 уровня.',
    icon: 'Star',
    reward: { coins: 600, skillPoints: 1 },
    progress: (state) => [state.level, 10],
  },
  {
    id: 'level20',
    name: 'Ветеран фермы',
    description: 'Достигните 20 уровня.',
    icon: 'Crown',
    reward: { skillPoints: 3 },
    progress: (state) => [state.level, 20],
  },
  {
    id: 'landowner',
    name: 'Землевладелец',
    description: 'Откройте 20 грядок суммарно на всех картах.',
    icon: 'Map',
    reward: { coins: 1500 },
    progress: (state) => [countCells(state, 'plots', (cell) => cell.unlocked), 20],
  },
  {
    id: 'orchard',
    name: 'Большой сад',
    description: 'Откройте 10 мест под деревья суммарно на всех картах.',
    icon: 'TreePine',
    reward: { skillPoints: 2 },
    progress: (state) => [countCells(state, 'treeSlots', (cell) => cell.unlocked), 10],
  },
  {
    id: 'maxSkill',
    name: 'На все сто',
    description: 'Прокачайте любой навык до максимума.',
    icon: 'Sparkles',
    reward: { coins: 1000 },
    progress: (state) => [anyUpgradeMaxed(state) ? 1 : 0, 1],
  },
  {
    id: 'highlands',
    name: 'В тумане',
    description: 'Откройте карту «Туманное нагорье».',
    icon: 'Mountain',
    reward: { coins: 800 },
    progress: (state) => [state.unlockedMaps.includes(MAPS[1].id) ? 1 : 0, 1],
  },
  {
    id: 'automaton',
    name: 'Рука помощи',
    description: 'Купите авто-сборщик.',
    icon: 'Bot',
    reward: { skillPoints: 1 },
    progress: (state) => [(state.upgrades.autoHarvester ?? 0) > 0 ? 1 : 0, 1],
  },
]

export const ACHIEVEMENT_BY_ID = Object.fromEntries(
  ACHIEVEMENTS.map((achievement) => [achievement.id, achievement]),
)

export const getAchievement = (id) => ACHIEVEMENT_BY_ID[id] ?? null

export function achievementProgress(achievement, state) {
  const [rawCurrent, target] = achievement.progress(state)
  const safeTarget = Math.max(1, Math.floor(target))
  const current = Math.max(0, Math.floor(rawCurrent))
  return {
    current: Math.min(current, safeTarget),
    target: safeTarget,
    done: current >= safeTarget,
  }
}
