import { useState } from 'react'
import { getItem } from './data/items.js'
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

  const farmInfo = {
    unlocked: game.plots.filter((plot) => plot.unlocked).length,
    total: game.plots.length,
    ready:
      game.plots.filter((plot) => plot.ready).length +
      game.treeSlots.filter((slot) => slot.ready).length,
  }

  return (
    <div className="relative h-full w-full overflow-hidden">
      <FarmScene
        plots={game.plots}
        treeSlots={game.treeSlots}
        effects={game.effects}
        selectedSeed={getItem(game.selectedSeed)}
        mapConfig={game.mapConfig}
        dayInfo={game.dayInfo}
        activeMap={game.activeMap}
        onInteract={game.interact}
      />

      <HeaderStats
        coins={game.coins}
        levelInfo={game.xpInfo}
        level={game.level}
        skillPoints={game.skillPoints}
        farmInfo={farmInfo}
        mapConfig={game.mapConfig}
        activeMap={game.activeMap}
        unlockedMaps={game.unlockedMaps}
        dayInfo={game.dayInfo}
        seeds={game.seeds}
        selectedSeedId={game.selectedSeed}
        onOpenSkills={() => setSkillsOpen(true)}
        onOpenSettings={() => setSettingsOpen(true)}
        onSwitchMap={game.switchMap}
      />

      <ToastStack effects={game.effects} />

      <ShopPanel
        coins={game.coins}
        level={game.level}
        seeds={game.seeds}
        produce={game.produce}
        selectedSeedId={game.selectedSeed}
        upgrades={game.upgrades}
        autoSell={game.settings.autoSell}
        mapConfig={game.mapConfig}
        onSelectSeed={game.selectSeed}
        onBuySeed={game.buySeed}
        onSellProduce={game.sellProduce}
        onSellAll={game.sellAllProduce}
        onToggleAutoSell={game.toggleAutoSell}
      />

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
