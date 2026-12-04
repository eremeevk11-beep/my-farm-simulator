import { useEffect, useState } from 'react'
import { getItem, getItemType } from './data/items.js'
import { hasAutosave } from './game/saveSlots.js'
import useBackgroundMusic from './hooks/useBackgroundMusic.js'
import { useGameEngine } from './hooks/useGameEngine.js'
import useGameSounds from './hooks/useGameSounds.js'
import AchievementsModal from './components/AchievementsModal.jsx'
import FarmScene from './components/FarmScene.jsx'
import HeaderStats from './components/HeaderStats.jsx'
import MainMenu from './components/MainMenu.jsx'
import ShopPanel from './components/ShopPanel.jsx'
import SkillsModal from './components/SkillsModal.jsx'
import ToastStack from './components/ToastStack.jsx'

export default function App() {
  const game = useGameEngine()
  const { harvestAll, plantAll } = game
  const { musicEnabled, setMusicEnabled } = useBackgroundMusic()
  const { soundEnabled, setSoundEnabled } = useGameSounds({
    effects: game.effects,
    stats: game.stats,
  })
  const [skillsOpen, setSkillsOpen] = useState(false)
  const [achievementsOpen, setAchievementsOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(() => !hasAutosave())

  useEffect(() => {
    document.title =
      game.totalReady > 0 ? `(${game.totalReady}) Уютная ферма` : 'Уютная ферма'
  }, [game.totalReady])

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        // Модальные окна сами закрываются по Esc и не должны открывать меню под собой.
        if (skillsOpen || achievementsOpen) return
        setMenuOpen((open) => !open)
        return
      }
      if (menuOpen || skillsOpen || achievementsOpen) return
      const target = event.target
      if (
        target instanceof HTMLElement &&
        target.closest('input, textarea, select, [contenteditable="true"]')
      ) {
        return
      }
      const key = event.key.toLowerCase()
      if (key === 'h') {
        event.preventDefault()
        harvestAll()
      } else if (key === 'p') {
        event.preventDefault()
        plantAll()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [skillsOpen, achievementsOpen, menuOpen, harvestAll, plantAll])

  const startNewGame = () => {
    game.resetGame()
    setMenuOpen(false)
  }

  const loadSlot = (index) => {
    const loaded = game.loadFromSlot(index)
    if (loaded) setMenuOpen(false)
    return loaded
  }

  const farmInfo = {
    unlocked: game.plots.filter((plot) => plot.unlocked).length,
    total: game.plots.length,
    ready:
      game.plots.filter((plot) => plot.ready).length +
      game.treeSlots.filter((slot) => slot.ready).length,
  }

  // Сколько семян реально уйдёт в землю по кнопке «Посадить всё».
  const selectedItem = getItem(game.selectedSeed)
  const selectedType = getItemType(game.selectedSeed)
  const selectedSeeds = game.seeds[game.selectedSeed] ?? 0
  const emptySlots = selectedType
    ? (selectedType === 'tree' ? game.treeSlots : game.plots).filter(
        (cell) => cell.unlocked && !cell.cropId,
      ).length
    : 0
  const plantAllCount = selectedItem ? Math.min(selectedSeeds, emptySlots) : 0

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
        onHarvestAll={game.harvestAll}
        onPlantAll={game.plantAll}
        readyCount={farmInfo.ready}
        plantAllCount={plantAllCount}
        interactive={!menuOpen}
      />

      {!menuOpen && (
        <>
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
            onOpenAchievements={() => setAchievementsOpen(true)}
            claimableAchievements={game.claimableAchievements}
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
            market={game.market}
            now={game.now}
            isNight={!game.dayInfo.isDay}
            onSelectSeed={game.selectSeed}
            onBuySeed={game.buySeed}
            onSellProduce={game.sellProduce}
            onSellAll={game.sellAllProduce}
            onToggleAutoSell={game.toggleAutoSell}
          />
        </>
      )}

      {menuOpen && (
        <MainMenu
          open
          slots={game.slots}
          onClose={() => setMenuOpen(false)}
          onNewGame={startNewGame}
          onSaveSlot={game.saveToSlot}
          onLoadSlot={loadSlot}
          onDownloadSlot={game.downloadSlot}
          onDownloadCurrent={game.downloadCurrent}
          level={game.level}
          activeMap={game.activeMap}
          unlockedMaps={game.unlockedMaps}
          onSelectMap={game.switchMap}
          lastSavedAt={game.lastSavedAt}
          stats={game.stats}
          musicEnabled={musicEnabled}
          onSetMusicEnabled={setMusicEnabled}
          soundEnabled={soundEnabled}
          onSetSoundEnabled={setSoundEnabled}
          onImportGame={game.importGame}
          onSaveNow={game.saveNow}
          onResetGame={game.resetGame}
        />
      )}

      <SkillsModal
        open={skillsOpen}
        onClose={() => setSkillsOpen(false)}
        playerLevel={game.level}
        skillPoints={game.skillPoints}
        coins={game.coins}
        upgrades={game.upgrades}
        onBuyUpgrade={game.buyUpgrade}
      />

      <AchievementsModal
        open={achievementsOpen}
        onClose={() => setAchievementsOpen(false)}
        achievements={game.achievements}
        onClaim={game.claimAchievement}
      />
    </div>
  )
}
