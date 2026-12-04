/**
 * Плодовые деревья сажаются семенами, как и культуры, но растут в разы дольше.
 */
export const TREES = [
  {
    id: 'appleTree',
    name: 'Яблоня',
    emoji: '🍎',
    stages: ['🌱', '🌿', '🌳'],
    seedCost: 220,
    growTime: 8 * 60,
    sellPrice: 900,
    xp: 260,
    unlockLevel: 2,
    canopyColor: '#4f9a50',
    fruitColor: '#e33d3d',
    accent: 'rose',
  },
  {
    id: 'pearTree',
    name: 'Груша',
    emoji: '🍐',
    stages: ['🌱', '🌿', '🌳'],
    seedCost: 550,
    growTime: 12 * 60,
    sellPrice: 2400,
    xp: 650,
    unlockLevel: 5,
    canopyColor: '#5da05a',
    fruitColor: '#c9d94f',
    accent: 'lime',
  },
  {
    id: 'cherryTree',
    name: 'Вишня',
    emoji: '🍒',
    stages: ['🌱', '🌿', '🌳'],
    seedCost: 900,
    growTime: 15 * 60,
    sellPrice: 4200,
    xp: 1100,
    unlockLevel: 8,
    canopyColor: '#639e58',
    fruitColor: '#d61f4b',
    accent: 'rose',
  },
  {
    id: 'starTree',
    name: 'Звёздное дерево',
    emoji: '🌟',
    stages: ['🌱', '🌿', '🌳'],
    seedCost: 1400,
    growTime: 20 * 60,
    sellPrice: 6500,
    xp: 1600,
    unlockLevel: 11,
    canopyColor: '#4d8090',
    fruitColor: '#ffd34d',
    accent: 'yellow',
  },
]

export const TREE_BY_ID = Object.fromEntries(TREES.map((tree) => [tree.id, tree]))

export const getTree = (id) => TREE_BY_ID[id] ?? null
