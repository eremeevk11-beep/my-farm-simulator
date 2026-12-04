import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react'
import { CROPS } from '../data/crops.js'
import { getItem, getItemType, itemDurationMs } from '../data/items.js'
import {
  MAPS,
  getMap,
  plotUnlockCost,
  seedCostFor,
  treeUnlockCost,
  xpFor,
} from '../data/maps.js'
import { TREES } from '../data/trees.js'
import { ACHIEVEMENTS, achievementProgress, getAchievement } from '../data/achievements.js'
import {
  autoHarvesterLevel,
  getUpgrade,
  luckyChance,
  xpMultiplier,
} from '../data/upgrades.js'
import {
  AUTOSAVE_MS,
  EFFECT_LIFETIME_MS,
  SAVE_KEY,
  SAVE_VERSION,
  SUPPORTED_SAVE_VERSIONS,
  TICK_MS,
} from '../game/constants.js'
import { MARKET_BONUS, marketItemFor, marketSellPrice } from '../game/market.js'
import {
  downloadCurrent,
  downloadSlot,
  listSlots,
  readSlot,
  serializeState,
  writeSlot,
} from '../game/saveSlots.js'
import { getRemainingMs, getPlotProgress, getStageIndex, isPlotReady } from '../game/plots.js'
import { computeReadyAt, getDayInfo } from '../game/time.js'
import { applyXp, getLevelInfo } from '../game/progression.js'
import { formatNumber, plural } from '../utils/format.js'

const emptyCounts = () =>
  Object.fromEntries([...CROPS, ...TREES].map((item) => [item.id, 0]))

const newCell = (id, unlocked) => ({
  id,
  unlocked,
  cropId: null,
  plantedAt: 0,
  durationMs: 0,
  readyAt: 0,
})

function createMapState(map, unlocked = true) {
  return {
    unlocked,
    plots: Array.from({ length: map.plotCount }, (_, id) => newCell(id, id < map.startingPlots)),
    treeSlots: Array.from({ length: map.treeCount }, (_, id) =>
      newCell(id, id < map.startingTrees),
    ),
  }
}

function createInitialState() {
  const seeds = emptyCounts()
  seeds.wheat = 6

  return {
    version: SAVE_VERSION,
    startedAt: Date.now(),
    coins: 150,
    level: 1,
    xp: 0,
    skillPoints: 0,
    seeds,
    produce: emptyCounts(),
    activeMap: MAPS[0].id,
    unlockedMaps: [MAPS[0].id],
    maps: Object.fromEntries(
      MAPS.map((map) => [map.id, createMapState(map, map.unlockLevel === 1)]),
    ),
    upgrades: {
      greenThumb: 0,
      experiencedFarmer: 0,
      luckyHarvest: 0,
      autoHarvester: 0,
    },
    settings: { autoSell: false },
    stats: { harvested: 0, planted: 0, earned: 0 },
    selectedCrop: 'wheat',
    achievements: [],
    effects: [],
    effectSeq: 0,
    saveRevision: 0,
  }
}

const safeNumber = (value, fallback = 0) => {
  const parsed = Number(value)
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback
}

function normalizeCell(saved, id, unlocked, level) {
  const item = saved?.cropId ? getItem(saved.cropId) : null
  const plantedAt = safeNumber(saved?.plantedAt)
  const durationMs = safeNumber(saved?.durationMs)
  const valid = item && plantedAt > 0 && durationMs > 0 && item.unlockLevel <= level
  const savedReadyAt = safeNumber(saved?.readyAt)

  return {
    id,
    unlocked,
    cropId: valid ? item.id : null,
    plantedAt: valid ? plantedAt : 0,
    durationMs: valid ? durationMs : 0,
    readyAt: valid ? savedReadyAt || computeReadyAt(plantedAt, durationMs) : 0,
  }
}

/** Старые сохранения (12 грядок, версия 1) аккуратно расширяются до новых карт. */
function normalizeState(raw) {
  const base = createInitialState()
  const seeds = emptyCounts()
  const produce = emptyCounts()
  const level = Math.max(1, Math.floor(safeNumber(raw.level, 1)))

  for (const item of [...CROPS, ...TREES]) {
    seeds[item.id] = Math.floor(safeNumber(raw.seeds?.[item.id]))
    produce[item.id] = Math.floor(safeNumber(raw.produce?.[item.id]))
  }

  const legacyPlotCells = Array.isArray(raw.plots) ? raw.plots : []
  const unlockedMaps = MAPS.filter(
    (map) =>
      map.unlockLevel === 1 ||
      (Array.isArray(raw.unlockedMaps)
        ? raw.unlockedMaps.includes(map.id)
        : level >= map.unlockLevel),
  ).map((map) => map.id)
  if (!unlockedMaps.includes(MAPS[0].id)) unlockedMaps.unshift(MAPS[0].id)

  const maps = Object.fromEntries(
    MAPS.map((map) => {
      const savedMap = raw.maps?.[map.id] ?? {}
      const legacy = map.id === MAPS[0].id ? legacyPlotCells : []
      const savedPlots = Array.isArray(savedMap.plots) ? savedMap.plots : legacy
      const savedTrees = Array.isArray(savedMap.treeSlots) ? savedMap.treeSlots : []

      return [
        map.id,
        {
          unlocked: unlockedMaps.includes(map.id),
          plots: Array.from({ length: map.plotCount }, (_, index) =>
            normalizeCell(
              savedPlots[index],
              index,
              index < map.startingPlots || Boolean(savedPlots[index]?.unlocked),
              level,
            ),
          ),
          treeSlots: Array.from({ length: map.treeCount }, (_, index) =>
            normalizeCell(
              savedTrees[index],
              index,
              index < map.startingTrees || Boolean(savedTrees[index]?.unlocked),
              level,
            ),
          ),
        },
      ]
    }),
  )

  const activeMap = unlockedMaps.includes(raw.activeMap) ? raw.activeMap : MAPS[0].id
  const selected = getItem(raw.selectedCrop)
  const achievements = Array.isArray(raw.achievements)
    ? [
        ...new Set(
          raw.achievements.filter(
            (id) => typeof id === 'string' && Boolean(getAchievement(id)),
          ),
        ),
      ]
    : []

  return {
    ...base,
    startedAt: safeNumber(raw.startedAt) || Date.now(),
    coins: Math.floor(safeNumber(raw.coins, 150)),
    level,
    xp: safeNumber(raw.xp),
    skillPoints: Math.floor(safeNumber(raw.skillPoints)),
    seeds,
    produce,
    activeMap,
    unlockedMaps,
    maps,
    achievements,
    upgrades: Object.fromEntries(
      Object.entries(base.upgrades).map(([id, value]) => [
        id,
        Math.floor(safeNumber(raw.upgrades?.[id], value)),
      ]),
    ),
    settings: { autoSell: Boolean(raw.settings?.autoSell) },
    stats: {
      harvested: Math.floor(safeNumber(raw.stats?.harvested)),
      planted: Math.floor(safeNumber(raw.stats?.planted)),
      earned: Math.floor(safeNumber(raw.stats?.earned)),
    },
    selectedCrop: selected ? selected.id : 'wheat',
  }
}

function loadState() {
  if (typeof window === 'undefined') return createInitialState()
  try {
    const raw = window.localStorage.getItem(SAVE_KEY)
    if (!raw) return createInitialState()
    const parsed = JSON.parse(raw)
    if (!parsed || !SUPPORTED_SAVE_VERSIONS.includes(parsed.version)) {
      return createInitialState()
    }
    const loaded = normalizeState(parsed)
    const lastSeenAt = safeNumber(parsed.lastSeenAt)
    const now = Date.now()
    // Короткое отсутствие не считаем поводом для отдельного приветствия.
    if (lastSeenAt > 0 && now - lastSeenAt > 60_000) {
      const ready = Object.values(loaded.maps).reduce(
        (count, map) =>
          count +
          map.plots.filter((cell) => isPlotReady(cell, now)).length +
          map.treeSlots.filter((cell) => isPlotReady(cell, now)).length,
        0,
      )
      if (ready > 0) {
        return {
          ...loaded,
          effectSeq: 1,
          effects: [
            {
              id: 1,
              plotId: null,
              text: `С возвращением! Готово к сбору: ${ready}`,
              kind: 'success',
              createdAt: now,
            },
          ],
        }
      }
    }
    return loaded
  } catch {
    return createInitialState()
  }
}

function saveState(state) {
  if (typeof window === 'undefined') return false
  try {
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(serializeState(state)))
    return true
  } catch {
    return false
  }
}

const withSave = (state) => ({ ...state, saveRevision: state.saveRevision + 1 })
const activeMapState = (state) => state.maps[state.activeMap]

function updateMapState(state, patch) {
  return {
    ...state,
    maps: {
      ...state.maps,
      [state.activeMap]: { ...activeMapState(state), ...patch },
    },
  }
}

function addEffect(state, effect) {
  const isNotice = effect.plotId == null
  const duplicate =
    isNotice &&
    state.effects.some(
      (existing) =>
        existing.plotId == null &&
        existing.text === effect.text &&
        effect.createdAt - existing.createdAt < 600,
    )
  if (duplicate) return state

  const id = state.effectSeq + 1
  return {
    ...state,
    effectSeq: id,
    effects: [...state.effects, { ...effect, id }].slice(-40),
  }
}

function addEffects(state, effects) {
  return effects.reduce((acc, effect) => addEffect(acc, effect), state)
}

function notice(state, text, kind = 'info', createdAt = Date.now()) {
  return addEffect(state, { plotId: null, text, kind, createdAt })
}

function emptyCell(cell) {
  return { ...cell, cropId: null, plantedAt: 0, durationMs: 0, readyAt: 0 }
}

function plantCell(state, target, cell, now, forcedItemId = null) {
  if (!cell.unlocked || cell.cropId) return state
  const itemId = forcedItemId ?? state.selectedCrop
  const item = getItem(itemId)
  // Клик по грядке приходит как 'plot', а по саду — как 'tree'. Тип семени
  // называется иначе: 'crop' / 'tree', поэтому цель нужно привести к типу.
  const expectedType = target === 'tree' ? 'tree' : 'crop'
  if (!item || getItemType(itemId) !== expectedType) {
    return notice(
      state,
      target === 'tree' ? 'Выберите семя дерева' : 'Выберите семя культуры',
      'warn',
      now,
    )
  }
  if (state.level < item.unlockLevel) return notice(state, 'Это семя пока недоступно', 'warn', now)
  if ((state.seeds[item.id] ?? 0) < 1) {
    return notice(state, `Нет семян: ${item.name}`, 'warn', now)
  }

  const map = getMap(state.activeMap)
  const durationMs = itemDurationMs(item.id, state.upgrades, map.growthFactor)
  const planted = {
    ...cell,
    cropId: item.id,
    plantedAt: now,
    durationMs,
    readyAt: computeReadyAt(now, durationMs),
  }
  const key = target === 'tree' ? 'treeSlots' : 'plots'
  const mapState = activeMapState(state)

  let next = updateMapState(state, {
    [key]: mapState[key].map((entry) => (entry.id === cell.id ? planted : entry)),
  })
  next = {
    ...next,
    seeds: { ...next.seeds, [item.id]: next.seeds[item.id] - 1 },
    stats: { ...next.stats, planted: next.stats.planted + 1 },
  }
  return next
}

/**
 * «Зелёный палец» действует сразу после покупки: уже посаженные культуры
 * получают тот же прирост скорости, а не только новые посадки.
 */
function applyGrowthUpgrade(state, previousUpgrades, nextUpgrades, now) {
  const maps = {}

  for (const [mapId, mapState] of Object.entries(state.maps)) {
    const map = getMap(mapId)
    const adjust = (cell) => {
      if (!cell.cropId || !cell.plantedAt || !cell.durationMs || isPlotReady(cell, now)) {
        return cell
      }
      const item = getItem(cell.cropId)
      if (!item) return cell

      const previousDuration = itemDurationMs(item.id, previousUpgrades, map.growthFactor)
      const nextDuration = itemDurationMs(item.id, nextUpgrades, map.growthFactor)
      if (!previousDuration || nextDuration >= previousDuration) return cell

      const endsAt = cell.readyAt || cell.plantedAt + previousDuration
      const remaining = Math.max(0, endsAt - now)
      return {
        ...cell,
        durationMs: nextDuration,
        readyAt: Math.ceil(now + remaining * (nextDuration / previousDuration)),
      }
    }

    maps[mapId] = {
      ...mapState,
      plots: mapState.plots.map(adjust),
      treeSlots: mapState.treeSlots.map(adjust),
    }
  }

  return { ...state, maps }
}

function syncMapUnlocks(state, level, now) {
  let unlockedMaps = state.unlockedMaps
  let maps = state.maps
  const opened = []

  for (const map of MAPS) {
    if (level < map.unlockLevel || unlockedMaps.includes(map.id)) continue
    unlockedMaps = [...unlockedMaps, map.id]
    maps = { ...maps, [map.id]: { ...maps[map.id], unlocked: true } }
    opened.push(map)
  }
  if (opened.length === 0) return state

  let next = { ...state, unlockedMaps, maps }
  for (const map of opened) {
    next = notice(next, `Открыта новая карта: ${map.name}!`, 'level', now)
  }
  return next
}

function harvestCell(state, target, cell, now, random, compact = false) {
  const item = getItem(cell.cropId)
  if (!item) return state
  const map = getMap(state.activeMap)
  const doubled = random() < luckyChance(state.upgrades)
  const amount = doubled ? 2 : 1
  const day = getDayInfo(now, state.startedAt).day
  const coinsEarned = state.settings.autoSell
    ? marketSellPrice(item, map, day) * amount
    : 0
  const xpGained = Math.round(xpFor(item, map) * xpMultiplier(state.upgrades))
  const progression = applyXp(state, xpGained)

  const effectId = `${target}-${cell.id}`
  const effects = [
    { plotId: effectId, text: `+${amount} ${item.name}`, kind: 'crop', createdAt: now },
  ]
  // При массовом сборе не заваливаем экран десятками подписей XP и монет.
  if (!compact) {
    effects.push({ plotId: effectId, text: `+${xpGained} XP`, kind: 'xp', createdAt: now, delay: 140 })
    if (coinsEarned > 0) {
      effects.push({
        plotId: effectId,
        text: `+${formatNumber(coinsEarned)} монет`,
        kind: 'coin',
        createdAt: now,
        delay: 280,
      })
    }
  }
  if (progression.levelsGained > 0) {
    effects.push({
      plotId: null,
      text: `Новый уровень ${progression.level}! +${progression.levelsGained} ${plural(
        progression.levelsGained,
        ['очко навыков', 'очка навыков', 'очков навыков'],
      )}`,
      kind: 'level',
      createdAt: now,
    })
  }

  const key = target === 'tree' ? 'treeSlots' : 'plots'
  const mapState = activeMapState(state)
  let next = updateMapState(state, {
    [key]: mapState[key].map((entry) => (entry.id === cell.id ? emptyCell(entry) : entry)),
  })

  next = {
    ...next,
    coins: next.coins + coinsEarned,
    produce: state.settings.autoSell
      ? next.produce
      : { ...next.produce, [item.id]: (next.produce[item.id] ?? 0) + amount },
    stats: {
      ...next.stats,
      harvested: next.stats.harvested + amount,
      earned: next.stats.earned + coinsEarned,
    },
    level: progression.level,
    xp: progression.xp,
    skillPoints: progression.skillPoints,
  }
  next = syncMapUnlocks(next, progression.level, now)
  return addEffects(next, effects)
}

/** Собирает все спелые грядки и деревья на текущей карте одним действием. */
function harvestAllReady(state, now, random) {
  const mapState = activeMapState(state)
  const ready = [
    ...mapState.plots
      .filter((cell) => cell.cropId && isPlotReady(cell, now))
      .map((cell) => ['plot', cell]),
    ...mapState.treeSlots
      .filter((cell) => cell.cropId && isPlotReady(cell, now))
      .map((cell) => ['tree', cell]),
  ]

  if (ready.length === 0) return notice(state, 'Пока нечего собирать', 'info', now)

  let next = state
  for (const [target, cell] of ready) {
    next = harvestCell(next, target, cell, now, random, true)
  }

  return notice(
    next,
    `Собрано ${ready.length} ${plural(ready.length, ['растение', 'растения', 'растений'])}`,
    'success',
    now,
  )
}

/** Засаживает все свободные места выбранным семенем, пока хватает запаса. */
function plantAllSelected(state, now) {
  const item = getItem(state.selectedCrop)
  if (!item) return state
  const type = getItemType(item.id)
  const target = type === 'tree' ? 'tree' : 'plot'
  const key = type === 'tree' ? 'treeSlots' : 'plots'
  const available = state.seeds[item.id] ?? 0

  if (available < 1) return notice(state, `Нет семян: ${item.name}`, 'warn', now)

  const empty = activeMapState(state)[key].filter((cell) => cell.unlocked && !cell.cropId)
  if (empty.length === 0) {
    return notice(
      state,
      type === 'tree' ? 'Все места в саду заняты' : 'Все грядки заняты',
      'info',
      now,
    )
  }

  const targets = empty.slice(0, available)
  let next = state
  for (const cell of targets) {
    const current = activeMapState(next)[key].find((entry) => entry.id === cell.id)
    next = plantCell(next, target, current, now, item.id)
  }

  return notice(
    next,
    `Посажено ${targets.length} шт. · ${item.name}`,
    'success',
    now,
  )
}

function gameReducer(state, action) {
  switch (action.type) {
    case 'INTERACT': {
      const mapState = activeMapState(state)
      const key = action.target === 'tree' ? 'treeSlots' : 'plots'
      const cells = mapState[key]
      const cell = cells.find((entry) => entry.id === action.slotId)
      if (!cell) return state

      if (!cell.unlocked) {
        const cost =
          action.target === 'tree'
            ? treeUnlockCost(state.activeMap, cell.id)
            : plotUnlockCost(state.activeMap, cell.id)
        if (state.coins < cost) {
          return notice(
            state,
            `Нужно ${formatNumber(cost)} монет для ${action.target === 'tree' ? 'места в саду' : 'грядки'}`,
            'warn',
            action.now,
          )
        }
        let next = updateMapState(state, {
          [key]: cells.map((entry) => (entry.id === cell.id ? { ...entry, unlocked: true } : entry)),
        })
        next = { ...next, coins: next.coins - cost }
        next = notice(
          next,
          `${action.target === 'tree' ? 'Место для дерева' : 'Грядка'} ${cell.id + 1} открыта!`,
          'success',
          action.now,
        )
        const unlockedCell = activeMapState(next)[key].find((entry) => entry.id === cell.id)
        next = plantCell(next, action.target, unlockedCell, action.now)
        return withSave(next)
      }

      if (cell.cropId) {
        if (!isPlotReady(cell, action.now)) return state
        return withSave(harvestCell(state, action.target, cell, action.now, action.random))
      }

      const planted = plantCell(state, action.target, cell, action.now)
      return planted === state ? planted : withSave(planted)
    }

    case 'HARVEST_ALL': {
      const next = harvestAllReady(state, action.now, action.random)
      return next === state ? state : withSave(next)
    }

    case 'PLANT_ALL': {
      const next = plantAllSelected(state, action.now)
      return next === state ? state : withSave(next)
    }

    case 'CLAIM_ACHIEVEMENT': {
      const achievement = getAchievement(action.id)
      if (!achievement) return state
      if (state.achievements.includes(achievement.id)) return state
      const progress = achievementProgress(achievement, state)
      if (!progress.done) return state

      const coins = achievement.reward.coins ?? 0
      const skillPoints = achievement.reward.skillPoints ?? 0
      let next = {
        ...state,
        coins: state.coins + coins,
        skillPoints: state.skillPoints + skillPoints,
        achievements: [...state.achievements, achievement.id],
      }
      const rewardParts = []
      if (coins > 0) rewardParts.push(`+${formatNumber(coins)} монет`)
      if (skillPoints > 0) {
        rewardParts.push(
          `+${skillPoints} ${plural(skillPoints, ['очко', 'очка', 'очков'])} ${plural(
            skillPoints,
            ['навыка', 'навыков', 'навыков'],
          )}`,
        )
      }
      next = notice(
        next,
        `${achievement.name}: ${rewardParts.join(' · ')}`,
        'level',
        action.now,
      )
      return withSave(next)
    }

    case 'DAY_CHANGED': {
      const item = marketItemFor(action.day)
      const text = item
        ? `День ${action.day}. Спрос: ${item.emoji} ${item.name} +${Math.round(MARKET_BONUS * 100)}%`
        : `Наступил день ${action.day}`
      return notice(state, text, 'info', action.now)
    }

    case 'SELECT_SEED': {
      const item = getItem(action.itemId)
      if (!item || state.level < item.unlockLevel) return state
      if (state.selectedCrop === item.id) return state
      return withSave({ ...state, selectedCrop: item.id })
    }

    case 'BUY_SEED': {
      const item = getItem(action.itemId)
      if (!item || state.level < item.unlockLevel) return state
      const quantity = Math.max(1, Math.floor(action.quantity ?? 1))
      const cost = seedCostFor(item, getMap(state.activeMap)) * quantity
      if (state.coins < cost) return notice(state, 'Не хватает монет на семена', 'warn')
      let next = {
        ...state,
        coins: state.coins - cost,
        seeds: { ...state.seeds, [item.id]: (state.seeds[item.id] ?? 0) + quantity },
      }
      next = notice(next, `+${quantity} ${item.name}: семена куплены`, 'success')
      return withSave(next)
    }

    case 'SELL_PRODUCE': {
      const item = getItem(action.itemId)
      if (!item) return state
      const available = state.produce[item.id] ?? 0
      const quantity =
        action.quantity === 'all' ? available : Math.min(available, Math.max(1, action.quantity ?? 1))
      if (quantity <= 0) return state
      const day = getDayInfo(action.now ?? Date.now(), state.startedAt).day
      const earned = marketSellPrice(item, getMap(state.activeMap), day) * quantity
      let next = {
        ...state,
        coins: state.coins + earned,
        produce: { ...state.produce, [item.id]: available - quantity },
        stats: { ...state.stats, earned: state.stats.earned + earned },
      }
      next = notice(next, `+${formatNumber(earned)} монет за ${item.name}`, 'coin')
      return withSave(next)
    }

    case 'SELL_ALL': {
      const produce = { ...state.produce }
      const map = getMap(state.activeMap)
      const day = getDayInfo(action.now ?? Date.now(), state.startedAt).day
      let earned = 0
      let sold = 0
      for (const item of [...CROPS, ...TREES]) {
        const quantity = produce[item.id] ?? 0
        if (quantity <= 0) continue
        earned += quantity * marketSellPrice(item, map, day)
        sold += quantity
        produce[item.id] = 0
      }
      if (sold === 0) return state
      let next = {
        ...state,
        coins: state.coins + earned,
        produce,
        stats: { ...state.stats, earned: state.stats.earned + earned },
      }
      next = notice(
        next,
        `+${formatNumber(earned)} монет за ${sold} ${plural(sold, ['культуру', 'культуры', 'культур'])}`,
        'coin',
      )
      return withSave(next)
    }

    case 'SWITCH_MAP': {
      if (!state.unlockedMaps.includes(action.mapId) || state.activeMap === action.mapId) return state
      return withSave({
        ...state,
        activeMap: action.mapId,
        effects: [],
      })
    }

    case 'TOGGLE_AUTO_SELL': {
      const enabled = !state.settings.autoSell
      let next = { ...state, settings: { ...state.settings, autoSell: enabled } }
      next = notice(
        next,
        enabled ? 'Авто-продажа урожая включена' : 'Урожай теперь идёт в амбар',
        'info',
      )
      return withSave(next)
    }

    case 'BUY_UPGRADE': {
      const upgrade = getUpgrade(action.upgradeId)
      if (!upgrade) return state
      const level = state.upgrades[upgrade.id] ?? 0
      if (level >= upgrade.maxLevel) return state
      if (state.level < upgrade.requiredLevel) {
        return notice(state, `Навык открывается на ${upgrade.requiredLevel} ур.`, 'warn')
      }
      const cost = upgrade.cost(level)
      const coins = cost.coins ?? 0
      const skillPoints = cost.skillPoints ?? 0
      if (state.coins < coins || state.skillPoints < skillPoints) {
        return notice(state, 'Не хватает ресурсов для прокачки', 'warn')
      }
      const nextUpgrades = { ...state.upgrades, [upgrade.id]: level + 1 }
      let next = {
        ...state,
        coins: state.coins - coins,
        skillPoints: state.skillPoints - skillPoints,
        upgrades: nextUpgrades,
      }
      if (upgrade.id === 'greenThumb') {
        next = applyGrowthUpgrade(next, state.upgrades, nextUpgrades, action.now ?? Date.now())
      }
      next = notice(next, `${upgrade.name}: уровень ${level + 1}`, 'level', action.now)
      return withSave(next)
    }

    case 'TICK': {
      const autoLevel = autoHarvesterLevel(state.upgrades)
      let next = state
      let harvested = false

      // Авто-сборщик работает только с грядками: деревья собирают вручную.
      if (autoLevel > 0) {
        const mapState = activeMapState(state)
        for (const cell of mapState.plots) {
          const current = activeMapState(next).plots.find((entry) => entry.id === cell.id)
          if (!current?.cropId || !isPlotReady(current, action.now)) continue
          const harvestedCropId = current.cropId
          next = harvestCell(next, 'plot', current, action.now, action.random)
          harvested = true
          if (autoLevel > 1) {
            const empty = activeMapState(next).plots.find((entry) => entry.id === cell.id)
            const selected = getItemType(state.selectedCrop) === 'crop' ? state.selectedCrop : null
            // Сначала возвращаем ту же культуру, затем — выбранное в панели семя.
            const replantId = [harvestedCropId, selected].find((itemId) => {
              const item = itemId ? getItem(itemId) : null
              return (
                item &&
                getItemType(itemId) === 'crop' &&
                item.unlockLevel <= next.level &&
                (next.seeds[itemId] ?? 0) > 0
              )
            })
            if (replantId) next = plantCell(next, 'plot', empty, action.now, replantId)
          }
        }
      }

      const freshEffects = next.effects.filter(
        (effect) => action.now - effect.createdAt < EFFECT_LIFETIME_MS + (effect.delay ?? 0),
      )
      if (freshEffects.length !== next.effects.length) {
        next = { ...next, effects: freshEffects }
      }

      if (next === state) return state
      return harvested ? withSave(next) : next
    }

    case 'LOAD_GAME': {
      const loaded = normalizeState(action.state ?? {})
      return withSave({
        ...loaded,
        saveRevision: state.saveRevision,
        effectSeq: 1,
        effects: [
          {
            id: 1,
            plotId: null,
            text: `Сохранение из слота ${action.slotIndex + 1} загружено`,
            kind: 'info',
            createdAt: action.now,
          },
        ],
      })
    }

    case 'IMPORT_GAME': {
      const loaded = normalizeState(action.state ?? {})
      return withSave({
        ...loaded,
        saveRevision: state.saveRevision,
        effectSeq: 1,
        effects: [
          {
            id: 1,
            plotId: null,
            text: 'Сохранение загружено из файла',
            kind: 'success',
            createdAt: action.now,
          },
        ],
      })
    }

    case 'RESET': {
      const fresh = createInitialState()
      return withSave({
        ...fresh,
        saveRevision: state.saveRevision,
        effectSeq: 1,
        effects: [
          {
            id: 1,
            plotId: null,
            text: 'Прогресс сброшен. Новая ферма!',
            kind: 'info',
            createdAt: Date.now(),
          },
        ],
      })
    }

    default:
      return state
  }
}

export function useGameEngine() {
  const [game, dispatch] = useReducer(gameReducer, undefined, loadState)
  const [now, setNow] = useState(() => Date.now())
  const [lastSavedAt, setLastSavedAt] = useState(null)
  const [slots, setSlots] = useState(() => listSlots())
  const stateRef = useRef(game)
  const lastRevisionRef = useRef(game.saveRevision)

  useEffect(() => {
    stateRef.current = game
  }, [game])

  const persist = useCallback((snapshot) => {
    const ok = saveState(snapshot)
    if (ok) setLastSavedAt(Date.now())
    return ok
  }, [])

  useEffect(() => {
    const timer = window.setInterval(() => {
      const current = Date.now()
      setNow(current)
      dispatch({ type: 'TICK', now: current, random: Math.random })
    }, TICK_MS)
    return () => window.clearInterval(timer)
  }, [])

  useEffect(() => {
    if (game.saveRevision === lastRevisionRef.current) return
    lastRevisionRef.current = game.saveRevision
    persist(game)
  }, [game, persist])

  useEffect(() => {
    const timer = window.setInterval(() => persist(stateRef.current), AUTOSAVE_MS)
    return () => window.clearInterval(timer)
  }, [persist])

  useEffect(() => {
    const onUnload = () => saveState(stateRef.current)
    window.addEventListener('beforeunload', onUnload)
    return () => window.removeEventListener('beforeunload', onUnload)
  }, [])

  const interact = useCallback((target, slotId) => {
    dispatch({ type: 'INTERACT', target, slotId, now: Date.now(), random: Math.random })
  }, [])
  const harvestAll = useCallback(
    () => dispatch({ type: 'HARVEST_ALL', now: Date.now(), random: Math.random }),
    [],
  )
  const plantAll = useCallback(() => dispatch({ type: 'PLANT_ALL', now: Date.now() }), [])
  const claimAchievement = useCallback(
    (id) => dispatch({ type: 'CLAIM_ACHIEVEMENT', id, now: Date.now() }),
    [],
  )
  const selectSeed = useCallback((itemId) => dispatch({ type: 'SELECT_SEED', itemId }), [])
  const buySeed = useCallback(
    (itemId, quantity = 1) => dispatch({ type: 'BUY_SEED', itemId, quantity }),
    [],
  )
  const sellProduce = useCallback(
    (itemId, quantity = 1) => dispatch({ type: 'SELL_PRODUCE', itemId, quantity }),
    [],
  )
  const sellAllProduce = useCallback(() => dispatch({ type: 'SELL_ALL' }), [])
  const toggleAutoSell = useCallback(() => dispatch({ type: 'TOGGLE_AUTO_SELL' }), [])
  const buyUpgrade = useCallback(
    (upgradeId) => dispatch({ type: 'BUY_UPGRADE', upgradeId, now: Date.now() }),
    [],
  )
  const switchMap = useCallback((mapId) => dispatch({ type: 'SWITCH_MAP', mapId }), [])
  const resetGame = useCallback(() => dispatch({ type: 'RESET' }), [])
  const importGame = useCallback((data) => {
    if (!data || !SUPPORTED_SAVE_VERSIONS.includes(data.version)) return false
    dispatch({ type: 'IMPORT_GAME', state: data, now: Date.now() })
    return true
  }, [])
  const saveNow = useCallback(() => persist(stateRef.current), [persist])

  const refreshSlots = useCallback(() => setSlots(listSlots()), [])

  const saveToSlot = useCallback(
    (index) => {
      const snapshot = stateRef.current
      const day = getDayInfo(Date.now(), snapshot.startedAt).day
      const savedAt = writeSlot(index, snapshot, { day })
      refreshSlots()
      return Boolean(savedAt)
    },
    [refreshSlots],
  )

  const loadFromSlot = useCallback(
    (index) => {
      const entry = readSlot(index)
      if (!entry) return false
      dispatch({ type: 'LOAD_GAME', state: entry, slotIndex: index, now: Date.now() })
      refreshSlots()
      return true
    },
    [refreshSlots],
  )

  const downloadSlotJson = useCallback((index) => downloadSlot(index), [])
  const downloadCurrentJson = useCallback(() => downloadCurrent(stateRef.current), [])

  const mapConfig = getMap(game.activeMap)
  const mapState = game.maps[game.activeMap]

  const enrich = useCallback(
    (cell) => {
      const item = getItem(cell.cropId)
      const progress = getPlotProgress(cell, now)
      return {
        ...cell,
        item,
        progress,
        ready: Boolean(item) && isPlotReady(cell, now),
        remainingMs: item ? getRemainingMs(cell, now) : 0,
        stageIndex: item ? getStageIndex(progress, item.stages.length) : 0,
      }
    },
    [now],
  )

  const plots = useMemo(() => mapState.plots.map(enrich), [mapState.plots, enrich])
  const treeSlots = useMemo(() => mapState.treeSlots.map(enrich), [mapState.treeSlots, enrich])
  const xpInfo = useMemo(() => getLevelInfo(game.level, game.xp), [game.level, game.xp])
  const dayInfo = useMemo(() => getDayInfo(now, game.startedAt), [now, game.startedAt])
  const totalReady = useMemo(
    () =>
      Object.values(game.maps).reduce(
        (count, map) =>
          count +
          map.plots.filter((cell) => isPlotReady(cell, now)).length +
          map.treeSlots.filter((cell) => isPlotReady(cell, now)).length,
        0,
      ),
    [game.maps, now],
  )

  const market = useMemo(
    () => ({ day: dayInfo.day, item: marketItemFor(dayInfo.day), bonus: MARKET_BONUS }),
    [dayInfo.day],
  )

  const achievements = useMemo(
    () =>
      ACHIEVEMENTS.map((achievement) => ({
        ...achievement,
        ...achievementProgress(achievement, game),
        claimed: game.achievements.includes(achievement.id),
      })),
    [game],
  )
  const claimableAchievements = achievements.filter(
    (achievement) => achievement.done && !achievement.claimed,
  ).length

  const lastDayRef = useRef(dayInfo.day)
  useEffect(() => {
    if (lastDayRef.current === dayInfo.day) return
    lastDayRef.current = dayInfo.day
    dispatch({ type: 'DAY_CHANGED', day: dayInfo.day, now: Date.now() })
  }, [dayInfo.day])

  return {
    game,
    plots,
    treeSlots,
    effects: game.effects,
    now,
    coins: game.coins,
    level: game.level,
    xpInfo,
    skillPoints: game.skillPoints,
    seeds: game.seeds,
    produce: game.produce,
    upgrades: game.upgrades,
    settings: game.settings,
    stats: game.stats,
    selectedSeed: game.selectedCrop,
    activeMap: game.activeMap,
    unlockedMaps: game.unlockedMaps,
    mapConfig,
    dayInfo,
    totalReady,
    market,
    achievements,
    claimableAchievements,
    lastSavedAt,
    slots,
    interact,
    harvestAll,
    plantAll,
    claimAchievement,
    selectSeed,
    buySeed,
    sellProduce,
    sellAllProduce,
    toggleAutoSell,
    buyUpgrade,
    switchMap,
    resetGame,
    importGame,
    saveNow,
    refreshSlots,
    saveToSlot,
    loadFromSlot,
    downloadSlot: downloadSlotJson,
    downloadCurrent: downloadCurrentJson,
  }
}
