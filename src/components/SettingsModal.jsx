import { useCallback, useEffect, useState } from 'react'
import { Coins, HardDriveDownload, Music2, RotateCcw, Save, Sprout, Volume2, VolumeX, X } from 'lucide-react'
import { formatNumber } from '../utils/format.js'

export default function SettingsModal({
  open,
  onClose,
  onReset,
  onSaveNow,
  lastSavedAt,
  stats,
  musicEnabled,
  onSetMusicEnabled,
}) {
  const [confirming, setConfirming] = useState(false)

  const close = useCallback(() => {
    setConfirming(false)
    onClose()
  }, [onClose])

  useEffect(() => {
    if (!open) return undefined
    const onKeyDown = (event) => {
      if (event.key === 'Escape') close()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, close])

  if (!open) return null

  const savedTime = lastSavedAt
    ? new Date(lastSavedAt).toLocaleTimeString('ru-RU', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      })
    : 'ещё не было'

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-stone-900/40 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) close()
      }}
    >
      <div className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-3xl border border-white bg-cream-50 shadow-2xl">
        <div className="flex items-center justify-between border-b border-stone-100 bg-white/80 px-5 py-4">
          <h2 className="flex items-center gap-2 text-lg font-black text-stone-800">
            <HardDriveDownload className="size-5 text-emerald-600" /> Настройки
          </h2>
          <button
            type="button"
            onClick={close}
            aria-label="Закрыть"
            className="grid size-9 place-items-center rounded-xl bg-stone-100 text-stone-500 transition hover:bg-stone-200 hover:text-stone-800"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="space-y-4 p-5">
          <div className="rounded-2xl border border-stone-100 bg-white p-4">
            <p className="text-xs font-black uppercase tracking-wide text-stone-400">Сохранение</p>
            <p className="mt-1 text-sm font-bold text-stone-700">
              Автосохранение каждые 5 секунд и после действий.
            </p>
            <p className="mt-0.5 text-[11px] font-semibold text-stone-400">
              Последнее сохранение: {savedTime}
            </p>
            <button
              type="button"
              onClick={onSaveNow}
              className="mt-3 flex items-center gap-2 rounded-xl bg-emerald-500 px-3 py-2 text-xs font-black text-white transition hover:bg-emerald-600 active:scale-[0.98]"
            >
              <Save className="size-3.5" /> Сохранить сейчас
            </button>
          </div>

          <div className="rounded-2xl border border-stone-100 bg-white p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="flex items-center gap-2 text-xs font-black uppercase tracking-wide text-stone-400">
                <Music2 className="size-4 text-violet-500" /> Музыка
              </p>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-black ${
                  musicEnabled
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-stone-100 text-stone-500'
                }`}
              >
                {musicEnabled ? 'Вкл' : 'Выкл'}
              </span>
            </div>
            <p className="mt-1 text-[11px] font-semibold text-stone-400">
              Спокойная фоновая мелодия играет во время игры.
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button
                type="button"
                aria-pressed={!musicEnabled}
                onClick={() => onSetMusicEnabled(false)}
                className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-black transition active:scale-[0.98] ${
                  musicEnabled
                    ? 'bg-stone-100 text-stone-500 hover:bg-stone-200'
                    : 'bg-stone-800 text-white'
                }`}
              >
                <VolumeX className="size-3.5" /> Выкл
              </button>
              <button
                type="button"
                aria-pressed={musicEnabled}
                onClick={() => onSetMusicEnabled(true)}
                className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-black transition active:scale-[0.98] ${
                  musicEnabled
                    ? 'bg-emerald-500 text-white hover:bg-emerald-600'
                    : 'bg-stone-100 text-stone-500 hover:bg-stone-200'
                }`}
              >
                <Volume2 className="size-3.5" /> Вкл
              </button>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-2xl bg-white p-2.5">
              <Sprout className="mx-auto size-4 text-emerald-500" />
              <p className="mt-1 text-sm font-black text-stone-700">{formatNumber(stats.planted)}</p>
              <p className="text-[10px] font-bold text-stone-400">посажено</p>
            </div>
            <div className="rounded-2xl bg-white p-2.5">
              <Coins className="mx-auto size-4 text-amber-500" />
              <p className="mt-1 text-sm font-black text-stone-700">{formatNumber(stats.earned)}</p>
              <p className="text-[10px] font-bold text-stone-400">заработано</p>
            </div>
            <div className="rounded-2xl bg-white p-2.5">
              <RotateCcw className="mx-auto size-4 text-violet-500" />
              <p className="mt-1 text-sm font-black text-stone-700">{formatNumber(stats.harvested)}</p>
              <p className="text-[10px] font-bold text-stone-400">собрано</p>
            </div>
          </div>

          <div className="rounded-2xl border-2 border-dashed border-rose-200 bg-rose-50/60 p-4">
            <p className="text-sm font-black text-rose-800">Сбросить прогресс</p>
            <p className="mt-0.5 text-[11px] font-semibold text-rose-600/80">
              Монеты, грядки, навыки и инвентарь будут удалены безвозвратно.
            </p>
            <button
              type="button"
              onClick={() => {
                if (!confirming) {
                  setConfirming(true)
                  return
                }
                onReset()
                close()
              }}
              className={`mt-3 w-full rounded-xl py-2 text-xs font-black text-white transition active:scale-[0.98] ${
                confirming
                  ? 'bg-rose-600 hover:bg-rose-700'
                  : 'bg-white text-rose-600 ring-2 ring-rose-200 hover:bg-rose-100'
              }`}
            >
              {confirming ? 'Точно? Удалить прогресс' : 'Сбросить прогресс'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
