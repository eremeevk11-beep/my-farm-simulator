import { useCallback, useEffect, useRef, useState } from 'react'

const SOUND_KEY = 'cozy-farm-sound-v1'
const MASTER_VOLUME = 0.18
const MIN_GAP_MS = 45

const PRIORITY = ['level', 'coin', 'success', 'warn', 'crop', 'xp', 'info']

function readEnabled() {
  if (typeof window === 'undefined') return true
  try {
    const raw = window.localStorage.getItem(SOUND_KEY)
    return raw === null || raw === 'on'
  } catch {
    return true
  }
}

/** Короткий синтезированный тон — не требует аудиофайлов и работает офлайн. */
function tone(audio, { frequency, delay = 0, duration = 0.16, type = 'sine', gain = 0.3, slide = 1 }) {
  const { ctx, master } = audio
  const start = ctx.currentTime + delay
  const osc = ctx.createOscillator()
  const amp = ctx.createGain()

  osc.type = type
  osc.frequency.setValueAtTime(frequency, start)
  if (slide !== 1) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, frequency * slide), start + duration)
  }

  amp.gain.setValueAtTime(0.0001, start)
  amp.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), start + 0.012)
  amp.gain.exponentialRampToValueAtTime(0.0001, start + duration)

  osc.connect(amp)
  amp.connect(master)
  osc.start(start)
  osc.stop(start + duration + 0.03)
}

const CUES = {
  plant: (audio) => {
    tone(audio, { frequency: 190, duration: 0.13, type: 'triangle', gain: 0.32, slide: 1.6 })
    tone(audio, { frequency: 285, duration: 0.1, type: 'sine', gain: 0.18, slide: 1.25 })
  },
  harvest: (audio) => {
    tone(audio, { frequency: 523, duration: 0.1, type: 'triangle', gain: 0.26 })
    tone(audio, { frequency: 784, delay: 0.055, duration: 0.12, type: 'triangle', gain: 0.22 })
  },
  coin: (audio) => {
    tone(audio, { frequency: 1046, duration: 0.1, type: 'sine', gain: 0.24 })
    tone(audio, { frequency: 1318, delay: 0.07, duration: 0.14, type: 'sine', gain: 0.22 })
  },
  success: (audio) => {
    ;[523, 659, 784].forEach((frequency, index) => {
      tone(audio, {
        frequency,
        delay: index * 0.055,
        duration: 0.14,
        type: 'triangle',
        gain: 0.2,
      })
    })
  },
  level: (audio) => {
    ;[523, 659, 784, 1046].forEach((frequency, index) => {
      tone(audio, {
        frequency,
        delay: index * 0.075,
        duration: index === 3 ? 0.42 : 0.18,
        type: 'triangle',
        gain: index === 3 ? 0.24 : 0.19,
      })
    })
  },
  warn: (audio) => {
    tone(audio, { frequency: 220, duration: 0.11, type: 'square', gain: 0.1, slide: 0.82 })
    tone(audio, { frequency: 185, delay: 0.1, duration: 0.14, type: 'square', gain: 0.08, slide: 0.8 })
  },
  info: (audio) => {
    tone(audio, { frequency: 440, duration: 0.09, type: 'sine', gain: 0.12 })
  },
}

/**
 * Реагирует на игровые события: сбор, посадку, покупки, уровень и ошибки.
 * Контекст создаётся лениво после первого жеста пользователя.
 */
export default function useGameSounds({ effects, stats }) {
  const [enabled, setEnabledState] = useState(readEnabled)
  const enabledRef = useRef(enabled)
  const audioRef = useRef(null)
  const lastEffectIdRef = useRef(null)
  const plantedRef = useRef(null)

  const ensureAudio = useCallback(() => {
    if (audioRef.current) return audioRef.current
    const AudioContextClass = window.AudioContext || window.webkitAudioContext
    if (!AudioContextClass) return null

    const ctx = new AudioContextClass()
    const master = ctx.createGain()
    master.gain.value = MASTER_VOLUME
    master.connect(ctx.destination)

    const audio = { ctx, master, lastPlay: 0 }
    audioRef.current = audio
    return audio
  }, [])

  const play = useCallback(
    (kind) => {
      if (!enabledRef.current) return
      const audio = ensureAudio()
      if (!audio) return
      if (audio.ctx.state === 'suspended') audio.ctx.resume()

      const now = performance.now()
      if (now - audio.lastPlay < MIN_GAP_MS) return
      audio.lastPlay = now

      if (kind === 'crop') CUES.harvest(audio)
      else CUES[kind]?.(audio)
    },
    [ensureAudio],
  )

  const setSoundEnabled = useCallback((value) => {
    const next = Boolean(value)
    enabledRef.current = next
    setEnabledState(next)
    try {
      window.localStorage.setItem(SOUND_KEY, next ? 'on' : 'off')
    } catch {
      // Приватный режим может запретить localStorage — звук продолжим в сессии.
    }
    if (!next && audioRef.current?.ctx.state === 'running') {
      audioRef.current.ctx.suspend()
    }
  }, [])

  useEffect(() => {
    if (!enabled) return undefined
    const unlock = () => {
      const audio = ensureAudio()
      if (audio?.ctx.state === 'suspended') audio.ctx.resume()
    }
    window.addEventListener('pointerdown', unlock)
    window.addEventListener('keydown', unlock)
    return () => {
      window.removeEventListener('pointerdown', unlock)
      window.removeEventListener('keydown', unlock)
    }
  }, [enabled, ensureAudio])

  useEffect(() => {
    if (lastEffectIdRef.current === null) {
      lastEffectIdRef.current = effects.reduce((max, effect) => Math.max(max, effect.id), 0)
      return
    }

    const fresh = effects.filter((effect) => effect.id > lastEffectIdRef.current)
    if (fresh.length === 0) return

    lastEffectIdRef.current = fresh.reduce(
      (max, effect) => Math.max(max, effect.id),
      lastEffectIdRef.current,
    )
    const kind = PRIORITY.find((candidate) => fresh.some((effect) => effect.kind === candidate))
    if (kind) play(kind)
  }, [effects, play])

  const planted = stats?.planted ?? 0
  useEffect(() => {
    if (plantedRef.current === null) {
      plantedRef.current = planted
      return
    }
    if (planted > plantedRef.current) play('plant')
    plantedRef.current = planted
  }, [planted, play])

  useEffect(
    () => () => {
      const audio = audioRef.current
      if (!audio) return
      audio.ctx.close()
      audioRef.current = null
    },
    [],
  )

  return { soundEnabled: enabled, setSoundEnabled }
}
