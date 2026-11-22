import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react'
import { CROPS, getCrop, isCropUnlocked } from '../data/crops.js'
import {
  autoHarvesterLevel,
  cropDurationMs,
  getUpgrade,
  luckyChance,
  xpMultiplier,
} from '../data/upgrades.js'
import {
  AUTOSAVE_MS,
  EFFECT_LIFETIME_MS,
  SAVE_KEY,
  SAVE_VERSION,
  STARTING_COINS,
  STARTING_PLOTS,
  TICK_MS,
  TOTAL_PLOTS,
  plotUnlockCost,
} from '../game/constants.js'
import { getRemainingMs, getStageIndex, getPlotProgress, isPlotReady } from '../game/plots.js'
import { applyXp, getLevelInfo } from '../game/progression.js'
import { formatNumber, plural } from '../utils/format.js'

const emptyCounts = () => Object.fromEntries(CROPS.map((crop) => [crop.id, 0]))

function createInitialState() {
  const seeds = emptyCounts()
  seeds.wheat = 6

  return {
    version: SAVE_VERSION,
    coins: STARTING_COINS,
    level: 1,
    xp: 0,
    skillPoints: 0,
    seeds,
    produce: emptyCounts(),
    plots: Array.from({ length: TOTAL_PLOTS }, (_, id) => ({
      id,
      unlocked: id < STARTING_PLOTS,
      cropId: null,
      plantedAt: 0,
      durationMs: 0,
    })),
    upgrades: {
      greenThumb: 0,
      experiencedFarmer: 0,
      luckyHarvest: 0,
      autoHarvester: 0,
    },
    settings: { autoSell: false },
    stats: { harvested: 0, planted: 0, earned: 0 },
    selectedCrop: 'wheat',
    effects: [],
    effectSeq: 0,
    saveRevision: 0,
  }
}

const safeNumber = (value, fallback = 0) => {
  const parsed = Number(value)
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback
}

/** Приводит сохранение к актуальной форме: старые/битые поля не ломают игру. */
function normalizeState(raw) {
  const base = createInitialState()
  const seeds = emptyCounts()
  const produce = emptyCounts()

  for (const crop of CROPS) {
    seeds[crop.id] = Math.floor(safeNumber(raw.seeds?.[crop.id]))
    produce[crop.id] = Math.floor(safeNumber(raw.produce?.[crop.id]))
  }

  const plots = base.plots.map((plot, index) => {
    const saved = raw.plots?.[index]
    const crop = saved?.cropId ? getCrop(saved.cropId) : null
    const validCrop = crop && isCropUnlocked(crop, safeNumber(raw.level, 1))
    const plantedAt = safeNumber(saved?.plantedAt)
    const durationMs = safeNumber(saved?.durationMs)

    return {
      id: index,
      unlocked: index < STARTING_PLOTS || Boolean(saved?.unlocked),
      cropId: validCrop && plantedAt > 0 && durationMs > 0 ? crop.id : null,
      plantedAt: validCrop && plantedAt > 0 && durationMs > 0 ? plantedAt : 0,
      durationMs: validCrop && plantedAt > 0 && durationMs > 0 ? durationMs : 0,
    }
  })

  return {
    ...base,
    coins: Math.floor(safeNumber(raw.coins, STARTING_COINS)),
    level: Math.max(1, Math.floor(safeNumber(raw.level, 1))),
    xp: safeNumber(raw.xp),
    skillPoints: Math.floor(safeNumber(raw.skillPoints)),
    seeds,
    produce,
    plots,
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
    selectedCrop: getCrop(raw.selectedCrop) ? raw.selectedCrop : 'wheat',
  }
}

function loadState() {
  if (typeof window === 'undefined') return createInitialState()
  try {
    const raw = window.localStorage.getItem(SAVE_KEY)
    if (!raw) return createInitialState()
    const parsed = JSON.parse(raw)
    if (parsed?.version !== SAVE_VERSION || !Array.isArray(parsed.plots)) {
      return createInitialState()
    }
    return normalizeState(parsed)
  } catch {
    return createInitialState()
  }
}

function saveState(state) {
  if (typeof window === 'undefined') return false
  try {
    const persisted = { ...state }
    delete persisted.effects
    delete persisted.effectSeq
    delete persisted.saveRevision
    window.localStorage.setItem(
      SAVE_KEY,
      JSON.stringify({ ...persisted, version: SAVE_VERSION, savedAt: Date.now() }),
    )
    return true
  } catch {
    return false
  }
}

const withSave = (state) => ({ ...state, saveRevision: state.saveRevision + 1 })

/** Добавляет всплывающую подпись, подавляя дубли от зажатия кнопки. */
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
    effects: [...state.effects, { ...effect, id }].slice(-16),
  }
}

function addEffects(state, effects) {
  return effects.reduce((acc, effect) => addEffect(acc, effect), state)
}

function notice(state, text, kind = 'info', createdAt = Date.now()) {
  return addEffect(state, { plotId: null, text, kind, createdAt })
}

function resetPlot(plot) {
  return { ...plot, cropId: null, plantedAt: 0, durationMs: 0 }
}

function plantPlot(state, plot, now) {
  if (!plot.unlocked || plot.cropId) return state
  const crop = getCrop(state.selectedCrop)
  if (!crop || !isCropUnlocked(crop, state.level)) return notice(state, 'Это семя пока недоступно', 'warn', now)
  if ((state.seeds[crop.id] ?? 0) < 1) {
    return notice(state, `Нет семян: ${crop.name}`, 'warn', now)
  }

  const planted = {
    ...plot,
    cropId: crop.id,
    plantedAt: now,
    durationMs: cropDurationMs(crop.id, state.upgrades),
  }

  return {
    ...state,
    seeds: { ...state.seeds, [crop.id]: state.seeds[crop.id] - 1 },
    plots: state.plots.map((item) => (item.id === plot.id ? planted : item)),
    stats: { ...state.stats, planted: state.stats.planted + 1 },
  }
}

function harvestPlot(state, plot, now, random) {
  const crop = getCrop(plot.cropId)
  if (!crop) return state

  const doubled = random() < luckyChance(state.upgrades)
  const amount = doubled ? 2 : 1
  const coinsEarned = state.settings.autoSell ? crop.sellPrice * amount : 0
  const xpGained = Math.round(crop.xp * xpMultiplier(state.upgrades))
  const progression = applyXp(state, xpGained)

  const effects = [
    { plotId: plot.id, text: `+${amount} ${crop.name}`, kind: 'crop', createdAt: now },
    { plotId: plot.id, text: `+${xpGained} XP`, kind: 'xp', createdAt: now, delay: 140 },
  ]
  if (coinsEarned > 0) {
    effects.push({
      plotId: plot.id,
      text: `+${formatNumber(coinsEarned)} монет`,
      kind: 'coin',
      createdAt: now,
      delay: 280,
    })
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

  let next = {
    ...state,
    coins: state.coins + coinsEarned,
    produce: state.settings.autoSell
      ? state.produce
      : { ...state.produce, [crop.id]: (state.produce[crop.id] ?? 0) + amount },
    plots: state.plots.map((item) => (item.id === plot.id ? resetPlot(item) : item)),
    stats: {
      ...state.stats,
      harvested: state.stats.harvested + amount,
      earned: state.stats.earned + coinsEarned,
    },
    level: progression.level,
    xp: progression.xp,
    skillPoints: progression.skillPoints,
  }
  next = addEffects(next, effects)
  return next
}

function gameReducer(state, action) {
  switch (action.type) {
    case 'INTERACT': {
      const plot = state.plots.find((item) => item.id === action.plotId)
      if (!plot) return state

      if (!plot.unlocked) {
        const cost = plotUnlockCost(plot.id)
        if (state.coins < cost) {
          return notice(state, `Нужно ${formatNumber(cost)} монет для грядки`, 'warn', action.now)
        }
        let next = {
          ...state,
          coins: state.coins - cost,
          plots: state.plots.map((item) =>
            item.id === plot.id ? { ...item, unlocked: true } : item,
          ),
        }
        next = notice(next, `Грядка ${plot.id + 1} открыта!`, 'success', action.now)
        next = plantPlot(next, next.plots[plot.id], action.now)
        return withSave(next)
      }

      if (plot.cropId) {
        if (!isPlotReady(plot, action.now)) return state
        return withSave(harvestPlot(state, plot, action.now, action.random))
      }

      const planted = plantPlot(state, plot, action.now)
      return planted === state ? planted : withSave(planted)
    }

    case 'SELECT_CROP': {
      const crop = getCrop(action.cropId)
      if (!crop || !isCropUnlocked(crop, state.level)) return state
      if (state.selectedCrop === crop.id) return state
      return withSave({ ...state, selectedCrop: crop.id })
    }

    case 'BUY_SEED': {
      const crop = getCrop(action.cropId)
      if (!crop || !isCropUnlocked(crop, state.level)) return state
      const quantity = Math.max(1, Math.floor(action.quantity ?? 1))
      const cost = crop.seedCost * quantity
      if (state.coins < cost) return notice(state, 'Не хватает монет на семена', 'warn')
      let next = {
        ...state,
        coins: state.coins - cost,
        seeds: { ...state.seeds, [crop.id]: (state.seeds[crop.id] ?? 0) + quantity },
      }
      next = notice(next, `+${quantity} ${crop.name}: семена куплены`, 'success')
      return withSave(next)
    }

    case 'SELL_PRODUCE': {
      const crop = getCrop(action.cropId)
      if (!crop) return state
      const available = state.produce[crop.id] ?? 0
      const quantity =
        action.quantity === 'all' ? available : Math.min(available, Math.max(1, action.quantity ?? 1))
      if (quantity <= 0) return state
      const earned = crop.sellPrice * quantity
      let next = {
        ...state,
        coins: state.coins + earned,
        produce: { ...state.produce, [crop.id]: available - quantity },
        stats: { ...state.stats, earned: state.stats.earned + earned },
      }
      next = notice(next, `+${formatNumber(earned)} монет за ${crop.name}`, 'coin')
      return withSave(next)
    }

    case 'SELL_ALL': {
      const produce = { ...state.produce }
      let earned = 0
      let sold = 0
      for (const crop of CROPS) {
        const quantity = produce[crop.id] ?? 0
        if (quantity <= 0) continue
        earned += quantity * crop.sellPrice
        sold += quantity
        produce[crop.id] = 0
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
      let next = {
        ...state,
        coins: state.coins - coins,
        skillPoints: state.skillPoints - skillPoints,
        upgrades: { ...state.upgrades, [upgrade.id]: level + 1 },
      }
      next = notice(next, `${upgrade.name}: уровень ${level + 1}`, 'level')
      return withSave(next)
    }

    case 'TICK': {
      const autoLevel = autoHarvesterLevel(state.upgrades)
      let next = state
      let harvested = false

      if (autoLevel > 0) {
        for (const plot of state.plots) {
          const current = next.plots.find((item) => item.id === plot.id)
          if (!current?.cropId || !isPlotReady(current, action.now)) continue
          next = harvestPlot(next, current, action.now, action.random)
          harvested = true
          if (autoLevel > 1) {
            const empty = next.plots.find((item) => item.id === plot.id)
            next = plantPlot(next, empty, action.now)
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

    case 'RESET': {
      const fresh = createInitialState()
      return withSave({
        ...fresh,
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
  const stateRef = useRef(game)
  const lastRevisionRef = useRef(game.saveRevision)

  useEffect(() => {
    stateRef.current = game
  }, [game])

  const persist = useCallback((snapshot) => {
    if (saveState(snapshot)) setLastSavedAt(Date.now())
  }, [])

  // Единый тикер: абсолютные времена в грядках переживают сворачивание вкладки.
  useEffect(() => {
    const timer = window.setInterval(() => {
      const current = Date.now()
      setNow(current)
      dispatch({ type: 'TICK', now: current, random: Math.random })
    }, TICK_MS)
    return () => window.clearInterval(timer)
  }, [])

  // Сохранение после ключевых действий (счётчик инкрементируется в reducer).
  useEffect(() => {
    if (game.saveRevision === lastRevisionRef.current) return
    lastRevisionRef.current = game.saveRevision
    persist(game)
  }, [game, persist])

  // Резервное автосохранение каждые 5 секунд.
  useEffect(() => {
    const timer = window.setInterval(() => persist(stateRef.current), AUTOSAVE_MS)
    return () => window.clearInterval(timer)
  }, [persist])

  useEffect(() => {
    const onUnload = () => saveState(stateRef.current)
    window.addEventListener('beforeunload', onUnload)
    return () => window.removeEventListener('beforeunload', onUnload)
  }, [])

  const interact = useCallback((plotId) => {
    dispatch({ type: 'INTERACT', plotId, now: Date.now(), random: Math.random })
  }, [])

  const selectCrop = useCallback((cropId) => dispatch({ type: 'SELECT_CROP', cropId }), [])
  const buySeed = useCallback(
    (cropId, quantity = 1) => dispatch({ type: 'BUY_SEED', cropId, quantity }),
    [],
  )
  const sellProduce = useCallback(
    (cropId, quantity = 1) => dispatch({ type: 'SELL_PRODUCE', cropId, quantity }),
    [],
  )
  const sellAllProduce = useCallback(() => dispatch({ type: 'SELL_ALL' }), [])
  const toggleAutoSell = useCallback(() => dispatch({ type: 'TOGGLE_AUTO_SELL' }), [])
  const buyUpgrade = useCallback((upgradeId) => dispatch({ type: 'BUY_UPGRADE', upgradeId }), [])
  const resetGame = useCallback(() => dispatch({ type: 'RESET' }), [])
  const saveNow = useCallback(() => persist(stateRef.current), [persist])

  const plots = useMemo(
    () =>
      game.plots.map((plot) => {
        const crop = getCrop(plot.cropId)
        const progress = getPlotProgress(plot, now)
        return {
          ...plot,
          crop,
          progress,
          ready: Boolean(crop) && isPlotReady(plot, now),
          remainingMs: crop ? getRemainingMs(plot, now) : 0,
          stageIndex: crop ? getStageIndex(progress, crop.stages.length) : 0,
        }
      }),
    [game.plots, now],
  )

  const xpInfo = useMemo(() => getLevelInfo(game.level, game.xp), [game.level, game.xp])

  return {
    game,
    plots,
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
    selectedCrop: game.selectedCrop,
    lastSavedAt,
    interact,
    selectCrop,
    buySeed,
    sellProduce,
    sellAllProduce,
    toggleAutoSell,
    buyUpgrade,
    resetGame,
    saveNow,
  }
}
