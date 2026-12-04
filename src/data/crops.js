/**
 * Баланс культур. Всё, что связано с числами растений, лежит здесь —
 * движок и UI лишь читают эти данные.
 */
export const CROPS = [
  {
    id: 'wheat',
    name: 'Пшеница',
    emoji: '🌾',
    stages: ['🌱', '🌿', '🌾'],
    seedCost: 12,
    growTime: 12,
    sellPrice: 22,
    xp: 8,
    unlockLevel: 1,
    accent: 'amber',
  },
  {
    id: 'carrot',
    name: 'Морковь',
    emoji: '🥕',
    stages: ['🌱', '🌿', '🥕'],
    seedCost: 28,
    growTime: 25,
    sellPrice: 55,
    xp: 16,
    unlockLevel: 1,
    accent: 'orange',
  },
  {
    id: 'tomato',
    name: 'Томаты',
    emoji: '🍅',
    stages: ['🌱', '🌿', '🍅'],
    seedCost: 65,
    growTime: 55,
    sellPrice: 135,
    xp: 30,
    unlockLevel: 2,
    accent: 'rose',
  },
  {
    id: 'strawberry',
    name: 'Клубника',
    emoji: '🍓',
    stages: ['🌱', '🌿', '🍓'],
    seedCost: 140,
    growTime: 100,
    sellPrice: 300,
    xp: 58,
    unlockLevel: 3,
    accent: 'pink',
  },
  {
    id: 'pumpkin',
    name: 'Тыква',
    emoji: '🎃',
    stages: ['🌱', '🌿', '🎃'],
    seedCost: 320,
    growTime: 180,
    sellPrice: 720,
    xp: 120,
    unlockLevel: 5,
    accent: 'orange',
  },
  {
    id: 'sunflower',
    name: 'Подсолнух',
    emoji: '🌻',
    stages: ['🌱', '🌿', '🌻'],
    seedCost: 460,
    growTime: 220,
    sellPrice: 1080,
    xp: 180,
    unlockLevel: 7,
    accent: 'yellow',
  },
  {
    id: 'goldenWatermelon',
    name: 'Золотой арбуз',
    emoji: '🍉',
    stages: ['🌱', '🌿', '🍈'],
    seedCost: 800,
    growTime: 300,
    sellPrice: 2000,
    xp: 300,
    unlockLevel: 8,
    accent: 'yellow',
  },
]

export const CROP_BY_ID = Object.fromEntries(CROPS.map((crop) => [crop.id, crop]))

export const getCrop = (id) => CROP_BY_ID[id] ?? null

export const isCropUnlocked = (crop, level) => Boolean(crop) && level >= crop.unlockLevel

/** Покупаем семена пачками — удобно для быстрой посадки зажатием. */
export const SEED_PACK_SIZES = [1, 5, 10]
