import { SAVE_KEY, SAVE_VERSION, SUPPORTED_SAVE_VERSIONS } from './constants.js'

export const SLOT_COUNT = 4
const slotKey = (index) => `${SAVE_KEY}-slot-${index + 1}`

/** Общий формат для автосохранения, слотов и выгрузки в JSON. */
export function serializeState(state, savedAt = Date.now()) {
  const persisted = { ...state }
  delete persisted.effects
  delete persisted.effectSeq
  delete persisted.saveRevision
  // По этому полю при следующем запуске понимаем, сколько игрока не было.
  return { ...persisted, version: SAVE_VERSION, savedAt, lastSeenAt: savedAt }
}

export function hasAutosave() {
  if (typeof window === 'undefined') return false
  return Boolean(window.localStorage.getItem(SAVE_KEY))
}

function readEntry(index) {
  if (typeof window === 'undefined' || index < 0 || index >= SLOT_COUNT) return null
  try {
    const raw = window.localStorage.getItem(slotKey(index))
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (!parsed || !SUPPORTED_SAVE_VERSIONS.includes(parsed.version)) return null
    return parsed
  } catch {
    return null
  }
}

export function writeSlot(index, state, meta) {
  if (typeof window === 'undefined' || index < 0 || index >= SLOT_COUNT) return null
  try {
    const payload = {
      ...serializeState(state),
      meta: {
        level: state.level ?? 1,
        coins: state.coins ?? 0,
        day: meta?.day ?? 1,
        map: state.activeMap ?? null,
      },
    }
    window.localStorage.setItem(slotKey(index), JSON.stringify(payload))
    return payload.savedAt
  } catch {
    return null
  }
}

export function readSlot(index) {
  return readEntry(index)
}

export function listSlots() {
  return Array.from({ length: SLOT_COUNT }, (_, index) => {
    const entry = readEntry(index)
    return {
      index,
      exists: Boolean(entry),
      savedAt: entry?.savedAt ?? null,
      level: entry?.meta?.level ?? null,
      coins: entry?.meta?.coins ?? null,
      day: entry?.meta?.day ?? null,
      map: entry?.meta?.map ?? null,
    }
  })
}

export function downloadJson(data, filename) {
  if (typeof window === 'undefined') return false
  try {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    document.body.appendChild(link)
    link.click()
    link.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 0)
    return true
  } catch {
    return false
  }
}

const stamp = () => new Date().toISOString().slice(0, 10)

export function downloadSlot(index) {
  const entry = readEntry(index)
  if (!entry) return false
  return downloadJson(entry, `cozy-farm-slot-${index + 1}-${stamp()}.json`)
}

export function downloadCurrent(state) {
  return downloadJson(serializeState(state), `cozy-farm-save-${stamp()}.json`)
}
