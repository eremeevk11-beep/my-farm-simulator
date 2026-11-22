export const formatNumber = (value) =>
  new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 }).format(value)

export const formatDuration = (ms) => {
  const totalSeconds = Math.max(0, Math.ceil(ms / 1000))
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return minutes > 0 ? `${minutes}м ${String(seconds).padStart(2, '0')}с` : `${seconds}с`
}

export const plural = (count, forms) => {
  const mod100 = count % 100
  const mod10 = count % 10
  if (mod100 >= 11 && mod100 <= 14) return forms[2]
  if (mod10 === 1) return forms[0]
  if (mod10 >= 2 && mod10 <= 4) return forms[1]
  return forms[2]
}
