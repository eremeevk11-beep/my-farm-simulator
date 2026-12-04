import { useRef, useState } from 'react'
import {
  ArrowLeft,
  BookOpen,
  Check,
  ChevronRight,
  Coins,
  Download,
  FolderOpen,
  Lock,
  Map,
  Music2,
  PlusCircle,
  RotateCcw,
  Save,
  Settings2,
  Sprout,
  Upload,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react'
import { MAPS } from '../data/maps.js'
import { formatNumber } from '../utils/format.js'

const accents = {
  rose: 'bg-rose-400/20 text-rose-200',
  emerald: 'bg-emerald-400/20 text-emerald-200',
  indigo: 'bg-indigo-400/20 text-indigo-200',
  violet: 'bg-violet-400/20 text-violet-200',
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
      className="flex w-full items-center gap-3 rounded-2xl border border-white/10 bg-white/10 p-3 text-left shadow-lg backdrop-blur-sm transition hover:-translate-y-0.5 hover:border-emerald-300/40 hover:bg-white/20 active:translate-y-0"
    >
      <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${accents[accent]}`}>
        <Icon className="size-5" strokeWidth={2.2} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-black text-white">{label}</span>
        {hint && <span className="block text-[11px] font-semibold text-white/50">{hint}</span>}
      </span>
      <ChevronRight className="size-4 shrink-0 text-white/30" />
    </button>
  )
}

function SettingsView({
  lastSavedAt,
  stats = {},
  musicEnabled,
  onSetMusicEnabled,
  soundEnabled,
  onSetSoundEnabled,
  onSaveNow,
  onSaved,
  onResetGame,
}) {
  const [confirming, setConfirming] = useState(false)
  const savedTime = lastSavedAt
    ? new Date(lastSavedAt).toLocaleTimeString('ru-RU', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      })
    : 'ещё не было'

  const secondaryButton = 'bg-white/10 text-white/60 hover:bg-white/20 hover:text-white'

  return (
    <div className="space-y-3">
      <section className="rounded-2xl border border-white/10 bg-white/10 p-4">
        <p className="text-[10px] font-black uppercase tracking-[0.18em] text-white/40">
          Сохранение
        </p>
        <p className="mt-1 text-xs font-bold text-white/80">
          Автосохранение каждые 5 секунд и после действий.
        </p>
        <p className="mt-0.5 text-[11px] font-semibold text-white/45">
          Последнее сохранение: {savedTime}
        </p>
        <button
          type="button"
          onClick={() => onSaved?.(onSaveNow?.())}
          className="mt-3 flex items-center gap-2 rounded-xl bg-emerald-500/90 px-3 py-2 text-xs font-black text-white transition hover:bg-emerald-400 active:scale-[0.98]"
        >
          <Save className="size-3.5" /> Сохранить сейчас
        </button>
      </section>

      <section className="rounded-2xl border border-white/10 bg-white/10 p-4">
        <div className="flex items-center justify-between gap-2">
          <p className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.18em] text-white/40">
            <Music2 className="size-4 text-violet-300" /> Музыка
          </p>
          <span
            className={`rounded-full px-2 py-0.5 text-[10px] font-black ${
              musicEnabled ? 'bg-emerald-400/20 text-emerald-200' : 'bg-white/10 text-white/50'
            }`}
          >
            {musicEnabled ? 'Вкл' : 'Выкл'}
          </span>
        </div>
        <p className="mt-1 text-[11px] font-semibold text-white/45">
          Спокойная фоновая мелодия играет во время игры.
        </p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button
            type="button"
            aria-pressed={!musicEnabled}
            onClick={() => onSetMusicEnabled?.(false)}
            className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-black transition active:scale-[0.98] ${
              musicEnabled ? secondaryButton : 'bg-white/85 text-stone-900 hover:bg-white'
            }`}
          >
            <VolumeX className="size-3.5" /> Выкл
          </button>
          <button
            type="button"
            aria-pressed={musicEnabled}
            onClick={() => onSetMusicEnabled?.(true)}
            className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-black transition active:scale-[0.98] ${
              musicEnabled ? 'bg-emerald-500 text-white hover:bg-emerald-400' : secondaryButton
            }`}
          >
            <Volume2 className="size-3.5" /> Вкл
          </button>
        </div>
      </section>

      <section className="rounded-2xl border border-white/10 bg-white/10 p-4">
        <div className="flex items-center justify-between gap-2">
          <p className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.18em] text-white/40">
            <Volume2 className="size-4 text-emerald-300" /> Звуки
          </p>
          <span
            className={`rounded-full px-2 py-0.5 text-[10px] font-black ${
              soundEnabled ? 'bg-emerald-400/20 text-emerald-200' : 'bg-white/10 text-white/50'
            }`}
          >
            {soundEnabled ? 'Вкл' : 'Выкл'}
          </span>
        </div>
        <p className="mt-1 text-[11px] font-semibold text-white/45">
          Отклики на посадку, сбор урожая, покупки и новый уровень.
        </p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button
            type="button"
            aria-pressed={!soundEnabled}
            onClick={() => onSetSoundEnabled?.(false)}
            className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-black transition active:scale-[0.98] ${
              soundEnabled ? secondaryButton : 'bg-white/85 text-stone-900 hover:bg-white'
            }`}
          >
            <VolumeX className="size-3.5" /> Выкл
          </button>
          <button
            type="button"
            aria-pressed={soundEnabled}
            onClick={() => onSetSoundEnabled?.(true)}
            className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-black transition active:scale-[0.98] ${
              soundEnabled ? 'bg-emerald-500 text-white hover:bg-emerald-400' : secondaryButton
            }`}
          >
            <Volume2 className="size-3.5" /> Вкл
          </button>
        </div>
      </section>

      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="rounded-2xl border border-white/10 bg-white/10 p-2.5">
          <Sprout className="mx-auto size-4 text-emerald-300" />
          <p className="mt-1 text-sm font-black text-white">{formatNumber(stats.planted ?? 0)}</p>
          <p className="text-[10px] font-bold text-white/45">посажено</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/10 p-2.5">
          <Coins className="mx-auto size-4 text-amber-300" />
          <p className="mt-1 text-sm font-black text-white">{formatNumber(stats.earned ?? 0)}</p>
          <p className="text-[10px] font-bold text-white/45">заработано</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/10 p-2.5">
          <RotateCcw className="mx-auto size-4 text-violet-300" />
          <p className="mt-1 text-sm font-black text-white">{formatNumber(stats.harvested ?? 0)}</p>
          <p className="text-[10px] font-bold text-white/45">собрано</p>
        </div>
      </div>

      <section className="rounded-2xl border-2 border-dashed border-rose-300/25 bg-rose-400/10 p-4">
        <p className="text-sm font-black text-rose-200">Сбросить прогресс</p>
        <p className="mt-0.5 text-[11px] font-semibold text-rose-200/70">
          Монеты, грядки, навыки и инвентарь будут удалены безвозвратно.
        </p>
        <button
          type="button"
          onClick={() => {
            if (!confirming) {
              setConfirming(true)
              return
            }
            setConfirming(false)
            onResetGame?.()
          }}
          className={`mt-3 w-full rounded-xl py-2 text-xs font-black text-white transition active:scale-[0.98] ${
            confirming
              ? 'bg-rose-500 hover:bg-rose-400'
              : 'bg-white/10 text-rose-200 ring-1 ring-rose-300/30 hover:bg-white/20'
          }`}
        >
          {confirming ? 'Точно? Удалить прогресс' : 'Сбросить прогресс'}
        </button>
      </section>
    </div>
  )
}

function HelpView() {
  const blocks = [
    {
      title: 'С чего начать',
      text: 'Выберите семя во вкладке «Семена» справа и нажмите на свободную грядку. Спелое растение собирается кликом. Зажатие мыши повторяет действие серией — удобно для нескольких грядок подряд.',
    },
    {
      title: 'Грядки и деревья',
      text: 'Новые грядки и места под деревья открываются за монеты прямо на ферме. Деревья растут в 8–20 раз дольше культур и не собираются авто-сборщиком — их урожай забирают вручную.',
    },
    {
      title: 'Массовые действия',
      text: 'Кнопки «Собрать всё» и «Посадить всё» внизу слева работают с текущей картой. Посадка тратит только имеющиеся семена. Горячие клавиши: H — собрать всё, P — посадить всё, Esc — меню.',
    },
    {
      title: 'День, ночь и офлайн',
      text: 'Игровые сутки длятся 8 реальных минут. Ночью рост замедлен, но время созревания уже учитывает это, поэтому прогресс не теряется, пока вы закрыли игру.',
    },
    {
      title: 'Спрос дня',
      text: 'Каждый игровой день один товар продаётся на 50% дороже. Товар дня подсвечен во вкладке «Амбар» и в карточках семян. После полуночи спрос меняется — следите за уведомлением.',
    },
    {
      title: 'Навыки и награды',
      text: 'Кнопка «Навыки» открывает пассивные улучшения. Кнопка «Награды» — достижения за прогресс: за них дают монеты и очки навыков, которые нужно забрать вручную.',
    },
    {
      title: 'Сохранения',
      text: 'Игра сохраняется автоматически каждые 5 секунд и после важных действий. В меню есть 4 слота, экспорт текущей игры и импорт сохранения из JSON.',
    },
    {
      title: 'Управление камерой',
      text: 'Колесо мыши — зум, перетаскивание — поворот, кнопка «Камера» — возврат к исходному виду. Музыку и звуки можно отключить в настройках.',
    },
  ]

  return (
    <div className="space-y-2.5">
      {blocks.map((block) => (
        <section
          key={block.title}
          className="rounded-2xl border border-white/10 bg-white/10 p-3.5"
        >
          <h3 className="flex items-center gap-2 text-xs font-black text-white">
            <BookOpen className="size-3.5 shrink-0 text-emerald-300" /> {block.title}
          </h3>
          <p className="mt-1 text-[11px] font-semibold leading-relaxed text-white/55">
            {block.text}
          </p>
        </section>
      ))}
    </div>
  )
}

function MapCard({ map, unlocked, active, onSelect }) {
  return (
    <button
      type="button"
      disabled={!unlocked}
      onClick={() => onSelect(map.id)}
      className={`group w-full overflow-hidden rounded-2xl border-2 text-left transition ${
        active
          ? 'border-emerald-300/70 bg-emerald-400/10'
          : unlocked
            ? 'border-white/15 bg-white/10 hover:-translate-y-0.5 hover:border-emerald-300/40 hover:bg-white/20'
            : 'cursor-not-allowed border-white/10 bg-white/5 opacity-75'
      }`}
    >
      <div className="relative h-28 w-full overflow-hidden bg-stone-900/60">
        <img
          src={`/maps/${map.id}.png`}
          alt={`Скриншот карты ${map.name}`}
          className={`h-full w-full object-cover transition duration-300 group-hover:scale-105 ${
            unlocked ? '' : 'grayscale'
          }`}
        />
        {!unlocked && (
          <div className="absolute inset-0 grid place-items-center bg-stone-950/55">
            <span className="grid size-10 place-items-center rounded-full bg-stone-900/85 text-white shadow-lg">
              <Lock className="size-5" />
            </span>
          </div>
        )}
        {active && (
          <span className="absolute right-2 top-2 flex items-center gap-1 rounded-full bg-emerald-500 px-2 py-1 text-[10px] font-black text-white shadow-lg">
            <Check className="size-3" /> Текущая
          </span>
        )}
      </div>
      <div className="p-3">
        <p className="flex items-center gap-2 text-sm font-black text-white">
          <span>{map.icon}</span> {map.name}
        </p>
        <p className={`mt-1 text-[11px] font-bold ${unlocked ? 'text-white/50' : 'text-rose-200/90'}`}>
          {!unlocked
            ? `Откроется на ${map.unlockLevel} уровне`
            : active
              ? 'Вы играете на этой карте'
              : 'Нажмите, чтобы перейти'}
        </p>
      </div>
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
        slot.exists ? 'border-emerald-300/25 bg-white/10' : 'border-dashed border-white/15 bg-white/5'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-black text-white">Слот {slot.index + 1}</p>
        {slot.exists && (
          <button
            type="button"
            onClick={() => onDownload(slot.index)}
            title="Скачать JSON"
            aria-label={`Скачать слот ${slot.index + 1}`}
            className="grid size-7 place-items-center rounded-lg text-white/45 transition hover:bg-white/15 hover:text-white"
          >
            <Download className="size-4" />
          </button>
        )}
      </div>

      {slot.exists ? (
        <div className="mt-2 space-y-1 text-[11px] font-bold text-white/60">
          <p>Уровень {slot.level} · день {slot.day}</p>
          <p className="flex items-center gap-1 text-amber-200">
            <Coins className="size-3" /> {formatNumber(slot.coins)}
          </p>
          <p>{mapName(slot.map)} · {formatDate(slot.savedAt)}</p>
        </div>
      ) : (
        <p className="mt-2 text-[11px] font-bold text-white/35">Пусто</p>
      )}

      <button
        type="button"
        disabled={mode === 'load' && !slot.exists}
        onClick={handleAction}
        className="mt-3 w-full rounded-xl bg-emerald-500/90 py-2 text-[11px] font-black text-white transition hover:bg-emerald-400 active:scale-[0.98] disabled:bg-white/10 disabled:text-white/30"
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
  level = 1,
  activeMap = MAPS[0].id,
  unlockedMaps = [],
  onSelectMap,
  lastSavedAt,
  stats,
  musicEnabled,
  onSetMusicEnabled,
  soundEnabled,
  onSetSoundEnabled,
  onSaveNow,
  onResetGame,
  onImportGame,
}) {
  const [view, setView] = useState('main')
  const [confirmNew, setConfirmNew] = useState(false)
  const [message, setMessage] = useState('')
  const importInput = useRef(null)

  if (!open) return null

  const isSlots = view === 'save' || view === 'load'
  const isChapters = view === 'chapters'
  const isSettings = view === 'settings'
  const isHelp = view === 'help'
  const hasSubView = isSlots || isChapters || isSettings || isHelp
  const title = isChapters
    ? 'Выбрать главу'
    : isSettings
      ? 'Настройки'
      : isHelp
        ? 'Как играть'
        : isSlots
          ? view === 'save'
            ? 'Сохранить игру'
            : 'Загрузить игру'
          : 'Главное меню'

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

  const handleImportFile = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    try {
      const data = JSON.parse(await file.text())
      if (onImportGame?.(data)) {
        setMessage('Сохранение загружено')
        onClose?.()
      } else {
        setMessage('Неверный формат сохранения')
      }
    } catch {
      setMessage('Не удалось прочитать JSON')
    }
  }

  const handleSelectMap = (mapId) => {
    onSelectMap?.(mapId)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-stretch bg-transparent">
      <div className="relative flex h-full w-full max-w-md flex-col border-r border-white/10 bg-gradient-to-r from-stone-950/90 via-stone-900/70 to-stone-900/25 px-5 py-5 text-white shadow-[20px_0_70px_rgba(0,0,0,0.3)] backdrop-blur-[2px] sm:px-7 sm:py-7">
        <div className="flex items-center justify-between gap-3 pb-5">
          <div className="flex min-w-0 items-center gap-2">
            {hasSubView && (
              <button
                type="button"
                onClick={() => {
                  setView('main')
                  setMessage('')
                }}
                aria-label="Назад"
                className="grid size-9 shrink-0 place-items-center rounded-xl text-white/60 transition hover:bg-white/10 hover:text-white"
              >
                <ArrowLeft className="size-5" />
              </button>
            )}
            <div className="min-w-0">
              <p className="text-[10px] font-black uppercase tracking-[0.3em] text-emerald-300/70">
                Уютная ферма
              </p>
              <h1 className="mt-0.5 flex items-center gap-2 truncate text-2xl font-black tracking-tight">
                {isSettings ? (
                  <Settings2 className="size-6 shrink-0 text-violet-300" />
                ) : isHelp ? (
                  <BookOpen className="size-6 shrink-0 text-emerald-300" />
                ) : isChapters ? (
                  <Map className="size-6 shrink-0 text-emerald-300" />
                ) : isSlots ? (
                  view === 'save' ? (
                    <Save className="size-6 shrink-0 text-emerald-300" />
                  ) : (
                    <FolderOpen className="size-6 shrink-0 text-indigo-300" />
                  )
                ) : (
                  <Sprout className="size-6 shrink-0 text-emerald-300" />
                )}
                {title}
              </h1>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть"
            className="grid size-9 shrink-0 place-items-center rounded-xl bg-white/10 text-white/60 transition hover:bg-white/20 hover:text-white"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="scrollbar-thin min-h-0 flex-1 overflow-y-auto pr-1">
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
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/10 py-2.5 text-xs font-black text-white/80 transition hover:border-emerald-300/40 hover:bg-white/20 hover:text-white"
              >
                <Download className="size-4" /> Скачать текущее сохранение (JSON)
              </button>

              {view === 'load' && (
                <>
                  <input
                    ref={importInput}
                    type="file"
                    accept="application/json,.json"
                    className="hidden"
                    onChange={handleImportFile}
                  />
                  <button
                    type="button"
                    onClick={() => importInput.current?.click()}
                    className="mt-2 flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-white/20 bg-white/5 py-2.5 text-xs font-black text-white/70 transition hover:border-emerald-300/40 hover:bg-white/15 hover:text-white"
                  >
                    <Upload className="size-4" /> Загрузить сохранение из файла
                  </button>
                </>
              )}
            </>
          ) : isChapters ? (
            <div className="space-y-3">
              <p className="text-[11px] font-bold text-white/50">
                Скриншоты показывают разницу между картами. Закрытые главы откроются с повышением уровня.
              </p>
              <div className="space-y-3">
                {MAPS.map((map) => {
                  const unlocked = unlockedMaps.includes(map.id) || level >= map.unlockLevel
                  return (
                    <MapCard
                      key={map.id}
                      map={map}
                      unlocked={unlocked}
                      active={map.id === activeMap}
                      onSelect={handleSelectMap}
                    />
                  )
                })}
              </div>
            </div>
          ) : isSettings ? (
            <SettingsView
              lastSavedAt={lastSavedAt}
              stats={stats}
              musicEnabled={musicEnabled}
              onSetMusicEnabled={onSetMusicEnabled}
              soundEnabled={soundEnabled}
              onSetSoundEnabled={onSetSoundEnabled}
              onSaveNow={onSaveNow}
              onSaved={(ok) => setMessage(ok ? 'Сохранено' : 'Не удалось сохранить')}
              onResetGame={() => {
                onResetGame?.()
                setView('main')
                setMessage('Прогресс сброшен')
              }}
            />
          ) : isHelp ? (
            <HelpView />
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
                icon={Map}
                accent="emerald"
                label="Выбрать главу"
                hint="Все карты со скриншотами"
                onClick={() => {
                  setView('chapters')
                  setMessage('')
                }}
              />
              <MenuButton
                icon={BookOpen}
                accent="violet"
                label="Как играть"
                hint="Правила, спрос дня и горячие клавиши"
                onClick={() => {
                  setView('help')
                  setMessage('')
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
                hint="Звук, автосохранение, статистика"
                onClick={() => {
                  setView('settings')
                  setMessage('')
                }}
              />
            </div>
          )}

          {message && (
            <p className="mt-4 rounded-xl bg-emerald-400/10 px-3 py-2 text-center text-[11px] font-black text-emerald-200">
              {message}
            </p>
          )}
        </div>

        <p className="pt-4 text-center text-[11px] font-bold text-white/35">ESC — закрыть меню</p>
      </div>
    </div>
  )
}
