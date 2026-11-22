/** Порог опыта для перехода с уровня `level` на `level + 1`. */
export const xpForLevel = (level) => Math.round(70 * level ** 1.35)

export const skillPointsForLevel = (level) => (level % 5 === 0 ? 2 : 1)

/**
 * Начисляет XP и переносит излишек на следующие уровни.
 * Возвращает новый срез прогрессии, не мутируя входные значения.
 */
export function applyXp({ level, xp, skillPoints }, amount) {
  let nextLevel = level
  let nextXp = xp + amount
  let nextSkillPoints = skillPoints
  let levelsGained = 0

  while (nextXp >= xpForLevel(nextLevel)) {
    nextXp -= xpForLevel(nextLevel)
    nextLevel += 1
    nextSkillPoints += skillPointsForLevel(nextLevel)
    levelsGained += 1
  }

  return {
    level: nextLevel,
    xp: nextXp,
    skillPoints: nextSkillPoints,
    levelsGained,
  }
}

export const getLevelInfo = (level, xp) => ({
  level,
  current: xp,
  required: xpForLevel(level),
  ratio: Math.min(1, xp / xpForLevel(level)),
})
