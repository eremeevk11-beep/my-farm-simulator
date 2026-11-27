import { useCallback, useEffect, useRef, useState } from 'react'

const MUSIC_KEY = 'cozy-farm-music-v1'
const MASTER_VOLUME = 0.11
const STEP_MS = 750

const MELODY = [0, 4, 7, 12, 7, 4, 2, 7, 0, 4, 9, 12, 9, 7, 4, 2]
const BASS = [-12, -12, -5, -5, -3, -3, -7, -7]
const ROOT_HZ = 261.63 // C4

function readEnabled() {
  if (typeof window === 'undefined') return true
  try {
    const raw = window.localStorage.getItem(MUSIC_KEY)
    return raw === null || raw === 'on'
  } catch {
    return true
  }
}

const noteHz = (semitones) => ROOT_HZ * 2 ** (semitones / 12)

function fadeTo(audio, target) {
  if (!audio) return
  const now = audio.ctx.currentTime
  audio.master.gain.cancelScheduledValues(now)
  audio.master.gain.setTargetAtTime(target, now, target > 0 ? 0.6 : 0.25)
}

function playTone(ctx, master, time, frequency, duration, peak, type = 'sine') {
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()

  osc.type = type
  osc.frequency.setValueAtTime(frequency, time)
  gain.gain.setValueAtTime(0.0001, time)
  gain.gain.exponentialRampToValueAtTime(peak, time + 0.09)
  gain.gain.exponentialRampToValueAtTime(0.0001, time + duration)

  osc.connect(gain)
  gain.connect(master)
  osc.start(time)
  osc.stop(time + duration + 0.05)
}

/** Мягкая процедурная петля: не нужен внешний аудиофайл и всегда работает офлайн. */
export default function useBackgroundMusic() {
  const [enabled, setEnabledState] = useState(readEnabled)
  const enabledRef = useRef(enabled)
  const audioRef = useRef(null)

  const ensureAudio = useCallback(() => {
    if (audioRef.current) return audioRef.current
    const AudioContextClass = window.AudioContext || window.webkitAudioContext
    if (!AudioContextClass) return null

    const ctx = new AudioContextClass()
    const master = ctx.createGain()
    const filter = ctx.createBiquadFilter()
    master.gain.value = 0
    filter.type = 'lowpass'
    filter.frequency.value = 1900
    master.connect(filter)
    filter.connect(ctx.destination)

    const audio = { ctx, master, filter, timer: null, step: 0, nextTime: 0 }
    audioRef.current = audio

    const tick = () => {
      if (!enabledRef.current || ctx.state !== 'running') return
      const horizon = ctx.currentTime + 0.4
      while (audio.nextTime < horizon) {
        const step = audio.step % MELODY.length
        playTone(ctx, master, audio.nextTime, noteHz(MELODY[step]), 1.35, 0.42)
        if (step % 2 === 0) {
          playTone(ctx, master, audio.nextTime, noteHz(MELODY[step] + 12), 0.9, 0.09, 'triangle')
        }
        if (step % 2 === 0) {
          const bassStep = (step / 2) % BASS.length
          playTone(ctx, master, audio.nextTime, noteHz(BASS[bassStep]), 2.4, 0.22, 'sine')
        }
        audio.nextTime += STEP_MS / 1000
        audio.step += 1
      }
    }

    audio.nextTime = ctx.currentTime + 0.12
    audio.timer = window.setInterval(tick, 180)
    return audio
  }, [])

  const start = useCallback(() => {
    if (!enabledRef.current) return
    const audio = ensureAudio()
    if (!audio) return
    if (audio.ctx.state === 'suspended') audio.ctx.resume()
    fadeTo(audio, MASTER_VOLUME)
  }, [ensureAudio])

  const setMusicEnabled = useCallback(
    (value) => {
      const next = Boolean(value)
      enabledRef.current = next
      setEnabledState(next)
      try {
        window.localStorage.setItem(MUSIC_KEY, next ? 'on' : 'off')
      } catch {
        // Приватный режим может запретить localStorage — музыка всё равно работает в сессии.
      }

      if (next) {
        start()
        return
      }

      const audio = audioRef.current
      fadeTo(audio, 0)
      if (audio) {
        window.setTimeout(() => {
          if (!enabledRef.current && audio.ctx.state === 'running') audio.ctx.suspend()
        }, 900)
      }
    },
    [start],
  )

  useEffect(() => {
    if (!enabled) return undefined
    const unlock = () => start()
    window.addEventListener('pointerdown', unlock)
    window.addEventListener('keydown', unlock)
    return () => {
      window.removeEventListener('pointerdown', unlock)
      window.removeEventListener('keydown', unlock)
    }
  }, [enabled, start])

  useEffect(
    () => () => {
      const audio = audioRef.current
      if (!audio) return
      if (audio.timer) window.clearInterval(audio.timer)
      audio.ctx.close()
      audioRef.current = null
    },
    [],
  )

  return { musicEnabled: enabled, setMusicEnabled }
}
