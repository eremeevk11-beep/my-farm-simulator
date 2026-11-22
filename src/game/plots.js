/** Чистые вычисления состояния одной посадочной ячейки. */
const endAt = (plot) => plot.readyAt || plot.plantedAt + plot.durationMs

export const getPlotProgress = (plot, now) => {
  if (!plot.cropId || !plot.plantedAt || !plot.durationMs) return 0
  const end = endAt(plot)
  if (end <= plot.plantedAt) return 0
  return Math.min(1, Math.max(0, (now - plot.plantedAt) / (end - plot.plantedAt)))
}

export const isPlotReady = (plot, now) => Boolean(plot.cropId) && endAt(plot) <= now

export const getRemainingMs = (plot, now) => Math.max(0, endAt(plot) - now)

export const getStageIndex = (progress, stageCount) =>
  Math.min(stageCount - 1, Math.floor(progress * stageCount))
