import { useState } from 'react'
import { Sparkles } from 'lucide-react'
import { getCrop } from './data/crops.js'
import { useGameEngine } from './hooks/useGameEngine.js'
import FarmScene from './components/FarmScene.jsx'
import HeaderStats from './components/HeaderStats.jsx'
import SettingsModal from './components/SettingsModal.jsx'
import ShopPanel from './components/ShopPanel.jsx'
import SkillsModal from './components/SkillsModal.jsx'
import ToastStack from './components/ToastStack.jsx'

export default function App() {
  const game = useGameEngine()
  const [skillsOpen, setSkillsOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)

  return (
    <div className="min-h-screen">
      <HeaderStats
        coins={game.coins}
        levelInfo={game.xpInfo}
        skillPoints={game.skillPoints}
        onOpenSkills={() => setSkillsOpen(true)}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      <ToastStack effects={game.effects} />

      <main className="mx-auto max-w-7xl px-4 py-5 sm:px-6 sm:py-7">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-black tracking-tight text-stone-800 sm:text-3xl">
              Время выращивать урожай <span className="align-middle">🌱</span>
            </h1>
            <p className="mt-1 text-xs font-semibold text-stone-500 sm:text-sm">
              Сажайте семена, собирайте урожай и прокачивайте ферму.
            </p>
          </div>

          <div className="w-full max-w-xs rounded-2xl border border-white bg-white/70 p-3 shadow-sm sm:hidden">
            <div className="mb-1.5 flex items-center justify-between text-[11px] font-black text-stone-500">
              <span>Уровень {game.level}</span>
              <span className="tabular-nums">
                {game.xpInfo.current}/{game.xpInfo.required} XP
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-stone-100">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-400 to-emerald-500 transition-[width] duration-300"
                style={{ width: `${Math.max(2, game.xpInfo.ratio * 100)}%` }}
              />
            </div>
            <button
              type="button"
              onClick={() => setSkillsOpen(true)}
              className="mt-2 flex items-center gap-1.5 text-[11px] font-black text-violet-600"
            >
              <Sparkles className="size-3.5" /> Навыки: {game.skillPoints}
            </button>
          </div>
        </div>

        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
          <FarmScene
            plots={game.plots}
            effects={game.effects}
            selectedCrop={getCrop(game.selectedCrop)}
            onInteract={game.interact}
          />
          <ShopPanel
            coins={game.coins}
            level={game.level}
            seeds={game.seeds}
            produce={game.produce}
            selectedCropId={game.selectedCrop}
            upgrades={game.upgrades}
            autoSell={game.settings.autoSell}
            onSelectCrop={game.selectCrop}
            onBuySeed={game.buySeed}
            onSellProduce={game.sellProduce}
            onSellAll={game.sellAllProduce}
            onToggleAutoSell={game.toggleAutoSell}
          />
        </div>

        <footer className="mt-6 text-center text-[11px] font-semibold text-stone-400">
          Прогресс сохраняется автоматически в этом браузере · источник зелени — ваше терпение 🌿
        </footer>
      </main>

      <SkillsModal
        open={skillsOpen}
        onClose={() => setSkillsOpen(false)}
        playerLevel={game.level}
        skillPoints={game.skillPoints}
        coins={game.coins}
        upgrades={game.upgrades}
        onBuyUpgrade={game.buyUpgrade}
      />
      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        onReset={game.resetGame}
        onSaveNow={game.saveNow}
        lastSavedAt={game.lastSavedAt}
        stats={game.stats}
      />
    </div>
  )
}
