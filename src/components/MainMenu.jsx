import { useState } from 'react'
import {
  ArrowLeft,
  ChevronRight,
  Coins,
  Download,
  FolderOpen,
  PlusCircle,
  Save,
  Settings2,
  Sprout,
  X,
} from 'lucide-react'
import { MAPS } from '../data/maps.js'
import { formatNumber } from '../utils/format.js'

const accents = {
  rose: 'bg-rose-100 text-rose-600',
  emerald: 'bg-emerald-100 text-emerald-700',
  indigo: 'bg-indigo-100 text-indigo-700',
  violet: 'bg-violet-100 text-violet-700',
}

const formatDate = (timestamp) =>
  timestamp
    ? new Date(timestamp).toLocaleString('ru-RU', {
        day: '2-digit',
        month: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      })
    : '—'

const mapName = (id) => MAPS.find((map) => map.id === id)?.name ?? '—'

function MenuButton({ icon: Icon, label, hint, accent = 'emerald', onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center gap-3 rounded-2xl border border-stone-100 bg-white p-3 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-200 hover:shadow-md active:translate-y-0"
    >
      <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${accents[accent]}`}>
        <Icon className="size-5" strokeWidth={2.2} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-black text-stone-800">{label}</span>
        {hint && <span className="block text-[11px] font-semibold text-stone-400">{hint}</span>}
      </span>
      <ChevronRight className="size-4 shrink-0 text-stone-300" />
    </button>
  )
}

function SlotCard({ slot, mode, onSave, onLoad, onDownload }) {
  const handleAction = () => {
    if (mode === 'save') onSave(slot.index)
    else onLoad(slot.index)
  }

  return (
    <div
      className={`rounded-2xl border-2 p-3 ${
        slot.exists ? 'border-emerald-100 bg-white' : 'border-dashed border-stone-200 bg-stone-50'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-black text-stone-700">Слот {slot.index + 1}</p>
        {slot.exists && (
          <button
            type="button"
            onClick={() => onDownload(slot.index)}
            title="Скачать JSON"
            aria-label={`Скачать слот ${slot.index + 1}`}
            className="grid size-7 place-items-center rounded-lg text-stone-400 transition hover:bg-stone-100 hover:text-stone-700"
          >
            <Download className="size-4" />
          </button>
        )}
      </div>

      {slot.exists ? (
        <div className="mt-2 space-y-1 text-[11px] font-bold text-stone-500">
          <p>Уровень {slot.level} · день {slot.day}</p>
          <p className="flex items-center gap-1 text-amber-600">
            <Coins className="size-3" /> {formatNumber(slot.coins)}
          </p>
          <p>{mapName(slot.map)} · {formatDate(slot.savedAt)}</p>
        </div>
      ) : (
        <p className="mt-2 text-[11px] font-bold text-stone-400">Пусто</p>
      )}

      <button
        type="button"
        disabled={mode === 'load' && !slot.exists}
        onClick={handleAction}
        className="mt-3 w-full rounded-xl bg-emerald-500 py-2 text-[11px] font-black text-white transition hover:bg-emerald-600 active:scale-[0.98] disabled:bg-stone-200 disabled:text-stone-400"
      >
        {mode === 'save' ? 'Сохранить сюда' : 'Загрузить'}
      </button>
    </div>
  )
}

export default function MainMenu({
  open,
  slots = [],
  onClose,
  onNewGame,
  onSaveSlot,
  onLoadSlot,
  onDownloadSlot,
  onDownloadCurrent,
  onOpenSettings,
}) {
  const [view, setView] = useState('main')
  const [confirmNew, setConfirmNew] = useState(false)
  const [message, setMessage] = useState('')

  if (!open) return null

  const isSlots = view === 'save' || view === 'load'
  const title = isSlots ? (view === 'save' ? 'Сохранить игру' : 'Загрузить игру') : 'Главное меню'

  const handleSave = (index) => {
    const ok = onSaveSlot(index)
    setMessage(ok ? `Сохранено в слот ${index + 1}` : 'Не удалось сохранить')
  }

  const handleLoad = (index) => {
    if (!onLoadSlot(index)) setMessage('Слот пуст')
  }

  const handleDownloadCurrent = () => {
    const ok = onDownloadCurrent()
    setMessage(ok ? 'JSON скачан' : 'Не удалось скачать')
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/50 p-4 backdrop-blur-md"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className="flex max-h-[90dvh] w-full max-w-lg flex-col overflow-hidden rounded-3xl border border-white bg-cream-50 shadow-2xl">
        <div className="flex items-center justify-between gap-2 border-b border-stone-100 bg-white/80 px-5 py-4">
          <div className="flex min-w-0 items-center gap-2">
            {isSlots && (
              <button
                type="button"
                onClick={() => {
                  setView('main')
                  setMessage('')
                }}
                aria-label="Назад"
                className="grid size-8 shrink-0 place-items-center rounded-lg text-stone-500 transition hover:bg-stone-100 hover:text-stone-800"
              >
                <ArrowLeft className="size-4" />
              </button>
            )}
            <h2 className="flex min-w-0 items-center gap-2 text-lg font-black text-stone-800">
              {isSlots ? (
                view === 'save' ? (
                  <Save className="size-5 shrink-0 text-emerald-600" />
                ) : (
                  <FolderOpen className="size-5 shrink-0 text-indigo-500" />
                )
              ) : (
                <Sprout className="size-5 shrink-0 text-emerald-600" />
              )}
              <span className="truncate">{title}</span>
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть"
            className="grid size-9 shrink-0 place-items-center rounded-xl bg-stone-100 text-stone-500 transition hover:bg-stone-200 hover:text-stone-800"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="scrollbar-thin min-h-0 flex-1 overflow-y-auto p-5">
          {isSlots ? (
            <>
              <div className="grid gap-2 sm:grid-cols-2">
                {slots.map((slot) => (
                  <SlotCard
                    key={slot.index}
                    slot={slot}
                    mode={view}
                    onSave={handleSave}
                    onLoad={handleLoad}
                    onDownload={onDownloadSlot}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={handleDownloadCurrent}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl border border-stone-200 bg-white py-2.5 text-xs font-black text-stone-600 transition hover:border-emerald-200 hover:text-emerald-700"
              >
                <Download className="size-4" /> Скачать текущее сохранение (JSON)
              </button>
            </>
          ) : (
            <div className="space-y-2">
              <MenuButton
                icon={PlusCircle}
                accent="rose"
                label={confirmNew ? 'Точно? Начать заново' : 'Новая игра'}
                hint={
                  confirmNew
                    ? 'Текущий прогресс будет сброшен'
                    : 'Свежая ферма с начальными ресурсами'
                }
                onClick={() => {
                  if (!confirmNew) {
                    setConfirmNew(true)
                    return
                  }
                  onNewGame()
                }}
              />
              <MenuButton
                icon={Save}
                label="Сохранить игру"
                hint="4 слота в этом браузере"
                onClick={() => {
                  setView('save')
                  setMessage('')
                }}
              />
              <MenuButton
                icon={FolderOpen}
                accent="indigo"
                label="Загрузить игру"
                hint="Продолжить с сохранённого места"
                onClick={() => {
                  setView('load')
                  setMessage('')
                }}
              />
              <MenuButton
                icon={Settings2}
                accent="violet"
                label="Настройки"
                hint="Автосохранение, статистика, сброс"
                onClick={onOpenSettings}
              />
              <p className="pt-2 text-center text-[11px] font-bold text-stone-400">
                ESC — закрыть меню
              </p>
            </div>
          )}

          {message && (
            <p className="mt-3 text-center text-[11px] font-black text-emerald-700">{message}</p>
          )}
        </div>
      </div>
    </div>
  )
}
