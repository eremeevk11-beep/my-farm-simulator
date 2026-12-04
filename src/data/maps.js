const series = (base, factor, count) =>
  Array.from({ length: count }, (_, index) => Math.round((base * factor ** index) / 10) * 10)

/**
 * Карты фермы. Вторая открывается на 10 уровне: дороже, медленнее растёт,
 * но даёт больше монет и опыта.
 */
export const MAPS = [
  {
    id: 'valley',
    name: 'Зелёная долина',
    icon: '🌿',
    unlockLevel: 1,
    columns: 5,
    plotCount: 20,
    startingPlots: 6,
    plotCosts: series(180, 1.55, 14),
    treeCount: 4,
    startingTrees: 2,
    treeCosts: [2500, 7000],
    growthFactor: 1,
    seedCostFactor: 1,
    sellPriceFactor: 1,
    xpFactor: 1,
    groundColor: '#86b96e',
    grassColor: '#5c9d4f',
    fenceColor: '#c09360',
    barnColor: '#c46b50',
    skyDay: '#dcefe3',
    skyNight: '#1b2b45',
    landscape: 'valley',
  },
  {
    id: 'highlands',
    name: 'Туманное нагорье',
    icon: '⛰️',
    unlockLevel: 10,
    columns: 4,
    plotCount: 16,
    startingPlots: 3,
    plotCosts: series(900, 1.7, 13),
    treeCount: 6,
    startingTrees: 2,
    treeCosts: [12000, 30000, 72000, 160000],
    growthFactor: 1.35,
    seedCostFactor: 1.4,
    sellPriceFactor: 1.6,
    xpFactor: 1.35,
    groundColor: '#6f9a76',
    grassColor: '#4f8060',
    fenceColor: '#9c8f79',
    barnColor: '#7b6c8f',
    skyDay: '#d3e0d7',
    skyNight: '#182238',
    landscape: 'highlands',
  },
]

export const MAP_BY_ID = Object.fromEntries(MAPS.map((map) => [map.id, map]))

export const getMap = (id) => MAP_BY_ID[id] ?? MAPS[0]

/**
 * Цены в карте перечислены только для закрытых ячеек: первые `startingPlots` /
 * `startingTrees` уже открыты и не должны занимать элементы массива. Если
 * массив всё же окажется короче, цену продолжаем по тому же коэффициенту
 * роста, чтобы игрок никогда не увидел бесконечность.
 */
const costAt = (costs, index) => {
  if (costs.length === 0) return 0
  if (index <= 0) return costs[0]
  if (index < costs.length) return costs[index]

  const last = costs[costs.length - 1]
  const previous = costs[costs.length - 2] ?? last
  const growth = previous > 0 ? Math.max(1.1, last / previous) : 1.6
  let cost = last
  for (let step = costs.length; step <= index; step += 1) {
    cost = Math.round((cost * growth) / 10) * 10
  }
  return cost
}

export const plotUnlockCost = (mapId, index) => {
  const map = getMap(mapId)
  return costAt(map.plotCosts, index - map.startingPlots)
}

export const treeUnlockCost = (mapId, index) => {
  const map = getMap(mapId)
  return costAt(map.treeCosts, index - map.startingTrees)
}

export const seedCostFor = (item, map) => Math.round(item.seedCost * map.seedCostFactor)

export const sellPriceFor = (item, map) => Math.round(item.sellPrice * map.sellPriceFactor)

export const xpFor = (item, map) => Math.round(item.xp * map.xpFactor)
