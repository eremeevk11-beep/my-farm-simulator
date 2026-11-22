/** Чистые вычисления состояния одной грядки. */
export const getPlotProgress = (plot, now) => {
  if (!plot.cropId || !plot.durationMs || !plot.plantedAt) return 0
  return Math.min(1, Math.max(0, (now - plot.plantedAt) / plot.durationMs))
}

export const isPlotReady = (plot, now) =>
  Boolean(plot.cropId) && plot.plantedAt + plot.durationMs <= now

export const getRemainingMs = (plot, now) =>
  Math.max(0, plot.plantedAt + plot.durationMs - now)

export const getStageIndex = (progress, stageCount) =>
  Math.min(stageCount - 1, Math.floor(progress * stageCount))
