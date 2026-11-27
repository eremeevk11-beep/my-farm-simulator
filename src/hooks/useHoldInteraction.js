import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Клик по 3D-объекту выполняет действие, зажатие — повторяет его серией.
 * Используется и грядками, и местами под деревья.
 */
export default function useHoldInteraction(
  onInteract,
  { delay = 320, repeatMs = 130, enabled = true } = {},
) {
  const [hovered, setHovered] = useState(false)
  const hold = useRef({ timeout: null, interval: null })
  const handler = useRef(onInteract)

  useEffect(() => {
    handler.current = onInteract
  }, [onInteract])

  const stop = useCallback(() => {
    if (hold.current.timeout) window.clearTimeout(hold.current.timeout)
    if (hold.current.interval) window.clearInterval(hold.current.interval)
    hold.current = { timeout: null, interval: null }
  }, [])

  useEffect(() => {
    window.addEventListener('pointerup', stop)
    window.addEventListener('pointercancel', stop)
    return () => {
      window.removeEventListener('pointerup', stop)
      window.removeEventListener('pointercancel', stop)
      stop()
    }
  }, [stop])

  useEffect(() => {
    if (!enabled) stop()
  }, [enabled, stop])

  const activeHovered = enabled && hovered

  useEffect(() => {
    if (!activeHovered) return undefined
    document.body.style.cursor = 'pointer'
    return () => {
      document.body.style.cursor = ''
    }
  }, [activeHovered])

  const start = useCallback(
    (event) => {
      if (!enabled) return
      event.stopPropagation()
      if (event.button != null && event.button !== 0) return
      stop()
      handler.current()
      hold.current.timeout = window.setTimeout(() => {
        hold.current.interval = window.setInterval(() => handler.current(), repeatMs)
      }, delay)
    },
    [enabled, delay, repeatMs, stop],
  )

  const hoverIn = useCallback(
    (event) => {
      if (!enabled) return
      event.stopPropagation()
      setHovered(true)
    },
    [enabled],
  )

  const hoverOut = useCallback(() => {
    setHovered(false)
    stop()
  }, [stop])

  return { hovered: activeHovered, start, hoverIn, hoverOut }
}
