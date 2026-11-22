export const SAVE_KEY = 'cozy-farm-save-v1'
export const SAVE_VERSION = 1

export const TICK_MS = 250
export const AUTOSAVE_MS = 5000
export const EFFECT_LIFETIME_MS = 1400

export const TOTAL_PLOTS = 12
export const STARTING_PLOTS = 6
export const STARTING_COINS = 150
export const PLOT_UNLOCK_COSTS = [180, 380, 720, 1250, 2100, 3400]

export const plotUnlockCost = (index) => PLOT_UNLOCK_COSTS[index - STARTING_PLOTS] ?? Infinity
