import { Sparkles } from 'lucide-react'

const toastStyles = {
  level: 'border-violet-200 bg-violet-50 text-violet-800',
  coin: 'border-amber-200 bg-amber-50 text-amber-800',
  success: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  warn: 'border-rose-200 bg-rose-50 text-rose-700',
  info: 'border-stone-200 bg-white text-stone-700',
}

export default function ToastStack({ effects }) {
  const notices = effects.filter((effect) => effect.plotId == null)

  return (
    <div className="pointer-events-none absolute left-1/2 top-52 z-40 flex w-[min(22rem,calc(100vw-2rem))] -translate-x-1/2 flex-col items-center gap-2 max-[359px]:top-64 sm:max-[1439px]:top-28 min-[1440px]:top-20">
      {notices.map((notice) => (
        <div
          key={notice.id}
          className={`flex max-w-full items-center gap-2 rounded-2xl border-2 px-3 py-2 text-xs font-black shadow-lg animate-toast-in ${
            toastStyles[notice.kind] ?? toastStyles.info
          }`}
        >
          {notice.kind === 'level' && <Sparkles className="size-4 shrink-0" />}
          <span>{notice.text}</span>
        </div>
      ))}
    </div>
  )
}
