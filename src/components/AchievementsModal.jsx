import { useEffect, useMemo, useState } from 'react'
import {
  Bot,
  Clover,
  Coins,
  Crown,
  Map,
  Mountain,
  Sparkles,
  Sprout,
  Star,
  TreePine,
  Trophy,
  X,
} from 'lucide-react'
import { formatNumber } from '../utils/format.js'

const ICONS = { Bot, Clover, Coins, Crown, Map, Mountain, Sparkles, Sprout, Star, TreePine, Trophy }

const FILTERS = [
  { id: 'all', label: 'Все' },
  { id: 'ready', label: 'Награды' },
  { id: 'done', label: 'Получено' },
]

function Reward({ reward }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {(reward.coins ?? 0) > 0 && (
        <span className="flex items-center gap-1 rounded-lg bg-amber-100 px-2 py-1 text-[10px] font-black text-amber-700">
          <Coins className="size-3" /> {formatNumber(reward.coins)}
        </span>
      )}
      {(reward.skillPoints ?? 0) > 0 && (
        <span className="flex items-center gap-1 rounded-lg bg-violet-100 px-2 py-1 text-[10px] font-black text-violet-700">
          <Sparkles className="size-3" /> {reward.skillPoints} SP
        </span>
      )}
    </div>
  )
}

function AchievementCard({ achievement, onClaim }) {
  const Icon = ICONS[achievement.icon] ?? Trophy
  const { current, target, done, claimed } = achievement
  const percent = Math.round((current / target) * 100)

  return (
    <div
      className={`flex flex-col rounded-2xl border-2 p-3.5 transition ${
        claimed
          ? 'border-emerald-200 bg-emerald-50/60'
          : done
            ? 'border-amber-300 bg-amber-50/70 shadow-[0_0_0_3px_rgba(251,191,36,0.12)]'
            : 'border-stone-100 bg-white'
      }`}
    >
      <div className="flex items-start gap-3">
        <div
          className={`grid size-11 shrink-0 place-items-center rounded-2xl ${
            claimed
              ? 'bg-emerald-100 text-emerald-700'
              : done
                ? 'bg-amber-200 text-amber-800'
                : 'bg-stone-100 text-stone-400'
          }`}
        >
          <Icon className="size-5" strokeWidth={2.3} />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-sm font-black text-stone-800">{achievement.name}</h3>
          <p className="mt-0.5 text-[11px] font-semibold leading-snug text-stone-400">
            {achievement.description}
          </p>
        </div>
        {claimed && (
          <span className="shrink-0 rounded-full bg-emerald-500 px-2 py-1 text-[9px] font-black uppercase text-white">
            есть
          </span>
        )}
      </div>

      <div className="mt-3">
        <div className="flex items-center justify-between text-[10px] font-black">
          <span className={done ? 'text-amber-700' : 'text-stone-400'}>
            {formatNumber(current)} / {formatNumber(target)}
          </span>
          <span className="tabular-nums text-stone-400">{percent}%</span>
        </div>
        <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-stone-200">
          <div
            className={`h-full rounded-full transition-[width] duration-300 ${
              claimed ? 'bg-emerald-500' : done ? 'bg-amber-400' : 'bg-emerald-400'
            }`}
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between gap-2">
        <Reward reward={achievement.reward} />
        <button
          type="button"
          disabled={!done || claimed}
          onClick={() => onClaim(achievement.id)}
          className="shrink-0 rounded-xl px-3 py-1.5 text-[11px] font-black transition active:scale-95 disabled:cursor-not-allowed disabled:bg-stone-200 disabled:text-stone-400 enabled:bg-emerald-500 enabled:text-white enabled:hover:bg-emerald-600"
        >
          {claimed ? 'Получено' : done ? 'Забрать' : 'В процессе'}
        </button>
      </div>
    </div>
  )
}

export default function AchievementsModal({ open, onClose, achievements = [], onClaim }) {
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    if (!open) return undefined
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, onClose])

  const claimedCount = achievements.filter((achievement) => achievement.claimed).length
  const readyCount = achievements.filter(
    (achievement) => achievement.done && !achievement.claimed,
  ).length

  const list = useMemo(() => {
    const filtered =
      filter === 'ready'
        ? achievements.filter((achievement) => achievement.done && !achievement.claimed)
        : filter === 'done'
          ? achievements.filter((achievement) => achievement.claimed)
          : achievements
    return [...filtered].sort((a, b) => {
      if (a.claimed !== b.claimed) return Number(a.claimed) - Number(b.claimed)
      if (a.done !== b.done) return Number(b.done) - Number(a.done)
      return b.current / b.target - a.current / a.target
    })
  }, [achievements, filter])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-stone-900/40 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-white bg-cream-50 shadow-2xl">
        <div className="flex items-start justify-between gap-3 border-b border-stone-100 bg-white/80 px-5 py-4">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-black text-stone-800">
              <Trophy className="size-5 text-amber-500" /> Достижения
            </h2>
            <p className="text-xs font-semibold text-stone-400">
              Получено {claimedCount} из {achievements.length}
              {readyCount > 0 && ` · ${readyCount} награда ждёт`}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть"
            className="grid size-9 place-items-center rounded-xl bg-stone-100 text-stone-500 transition hover:bg-stone-200 hover:text-stone-800"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="flex flex-wrap gap-2 border-b border-stone-100 px-5 py-3">
          {FILTERS.map((entry) => (
            <button
              key={entry.id}
              type="button"
              onClick={() => setFilter(entry.id)}
              className={`rounded-full px-3 py-1.5 text-[11px] font-black transition ${
                filter === entry.id
                  ? 'bg-amber-400 text-amber-950'
                  : 'bg-stone-100 text-stone-500 hover:bg-stone-200'
              }`}
            >
              {entry.label}
              {entry.id === 'ready' && readyCount > 0 && (
                <span className="ml-1 rounded-full bg-amber-600 px-1.5 text-white">{readyCount}</span>
              )}
            </button>
          ))}
        </div>

        <div className="scrollbar-thin grid gap-3 overflow-y-auto p-5 sm:grid-cols-2">
          {list.map((achievement) => (
            <AchievementCard
              key={achievement.id}
              achievement={achievement}
              onClaim={onClaim}
            />
          ))}
          {list.length === 0 && (
            <p className="col-span-full rounded-2xl bg-stone-100 px-4 py-8 text-center text-xs font-bold text-stone-400">
              {filter === 'ready'
                ? 'Пока нечего забирать — продолжайте играть!'
                : 'Здесь пока пусто.'}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
