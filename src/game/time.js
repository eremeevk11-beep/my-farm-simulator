/** Игровые сутки длятся 8 реальных минут: 4 минуты день, 4 минуты ночь. */
export const GAME_EPOCH = Date.UTC(2026, 0, 1)
export const DAY_LENGTH_MS = 8 * 60 * 1000
export const HALF_DAY_MS = DAY_LENGTH_MS / 2
export const DAY_GROWTH_FACTOR = 1
export const NIGHT_GROWTH_FACTOR = 0.55

/** Фаза суток привязана к абсолютной эпохе, номер дня — к началу игры игрока. */
export function getDayInfo(now, startedAt = GAME_EPOCH) {
  const elapsed = now - GAME_EPOCH
  const offset = ((elapsed % DAY_LENGTH_MS) + DAY_LENGTH_MS) % DAY_LENGTH_MS
  const day = Math.max(1, Math.floor((now - startedAt) / DAY_LENGTH_MS) + 1)
  const hourFloat = (6 + (offset / DAY_LENGTH_MS) * 24) % 24
  const hour = Math.floor(hourFloat)
  const minute = Math.floor((hourFloat - hour) * 60)
  const isDay = offset < HALF_DAY_MS
  // Прогресс 12-часового циферблата: 0 в полдень/полночь, 1 перед сбросом.
  const clockProgress = (hourFloat % 12) / 12

  return {
    day,
    hour,
    minute,
    isDay,
    phase: isDay ? 'day' : 'night',
    clockProgress,
  }
}

export const growthFactorAt = (timestamp) =>
  getDayInfo(timestamp).isDay ? DAY_GROWTH_FACTOR : NIGHT_GROWTH_FACTOR

function nextPhaseChange(timestamp) {
  const elapsed = timestamp - GAME_EPOCH
  const offset = ((elapsed % DAY_LENGTH_MS) + DAY_LENGTH_MS) % DAY_LENGTH_MS
  const dayStart = GAME_EPOCH + Math.floor(elapsed / DAY_LENGTH_MS) * DAY_LENGTH_MS
  const boundary = offset < HALF_DAY_MS ? dayStart + HALF_DAY_MS : dayStart + DAY_LENGTH_MS
  return Math.max(boundary, timestamp + 1)
}

/**
 * Интегрирует скорость роста по времени суток и возвращает абсолютную метку
 * созревания. Ночь всегда замедляет рост, а offline-прогресс считается верно.
 */
export function computeReadyAt(startedAt, growthMs) {
  let remaining = growthMs
  let cursor = startedAt

  for (let step = 0; step < 64 && remaining > 0; step += 1) {
    const factor = growthFactorAt(cursor)
    const boundary = nextPhaseChange(cursor)
    const segment = (boundary - cursor) * factor
    if (segment >= remaining) return Math.ceil(cursor + remaining / factor)
    remaining -= segment
    cursor = boundary
  }

  return Math.ceil(cursor + remaining)
}
