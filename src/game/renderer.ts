import { Application, Graphics, Container, Text, TextStyle, BlurFilter } from 'pixi.js'
import { useGameStore } from '../stores/game'
import { TileType, Direction, MonsterType, ItemType, GameState } from '../types'
import { GAME_CONFIG, COLORS } from '../constants'
import { ref } from 'vue'

export function useGameRenderer() {
  const gameStore = useGameStore()
  const app = ref<Application | null>(null)
  const container = ref<Container | null>(null)
  const tileLayer = ref<Container | null>(null)
  const itemLayer = ref<Container | null>(null)
  const bombLayer = ref<Container | null>(null)
  const explosionLayer = ref<Container | null>(null)
  const monsterLayer = ref<Container | null>(null)
  const playerLayer = ref<Container | null>(null)
  const uiLayer = ref<Container | null>(null)

  const tileGraphics = ref<Map<string, Graphics>>(new Map())
  const bombGraphics = ref<Map<number, Graphics>>(new Map())
  const explosionGraphics = ref<Map<number, Graphics>>(new Map())
  const monsterGraphics = ref<Map<number, Graphics>>(new Map())
  const itemGraphics = ref<Map<number, Graphics>>(new Map())
  const playerGraphic = ref<Graphics | null>(null)
  const uiTexts = ref<Text[]>([])

  const init = async (canvasElement: HTMLCanvasElement) => {
    const config = gameStore.getLevelConfig(gameStore.currentLevel)
    const width = config.gridWidth * GAME_CONFIG.tileSize
    const height = config.gridHeight * GAME_CONFIG.tileSize + 60

    app.value = new Application({
      view: canvasElement,
      width,
      height,
      backgroundColor: COLORS.background,
      antialias: true,
    })

    container.value = new Container()
    app.value.stage.addChild(container.value)

    tileLayer.value = new Container()
    tileLayer.value.y = 60
    container.value.addChild(tileLayer.value)

    itemLayer.value = new Container()
    itemLayer.value.y = 60
    container.value.addChild(itemLayer.value)

    bombLayer.value = new Container()
    bombLayer.value.y = 60
    container.value.addChild(bombLayer.value)

    explosionLayer.value = new Container()
    explosionLayer.value.y = 60
    container.value.addChild(explosionLayer.value)

    monsterLayer.value = new Container()
    monsterLayer.value.y = 60
    container.value.addChild(monsterLayer.value)

    playerLayer.value = new Container()
    playerLayer.value.y = 60
    container.value.addChild(playerLayer.value)

    uiLayer.value = new Container()
    container.value.addChild(uiLayer.value)

    renderAll()
    startRenderLoop()
  }

  const destroy = () => {
    stopRenderLoop()
    if (app.value) {
      app.value.destroy(false)
      app.value = null
    }
    tileGraphics.value.clear()
    bombGraphics.value.clear()
    explosionGraphics.value.clear()
    monsterGraphics.value.clear()
    itemGraphics.value.clear()
    playerGraphic.value = null
    uiTexts.value = []
  }

  let renderLoopId: number | null = null

  const startRenderLoop = () => {
    const loop = () => {
      renderDynamic()
      renderLoopId = requestAnimationFrame(loop)
    }
    renderLoopId = requestAnimationFrame(loop)
  }

  const stopRenderLoop = () => {
    if (renderLoopId !== null) {
      cancelAnimationFrame(renderLoopId)
      renderLoopId = null
    }
  }

  const renderAll = () => {
    renderMap()
    renderUI()
  }

  const renderMap = () => {
    if (!tileLayer.value) return

    for (const graphic of tileGraphics.value.values()) {
      graphic.destroy()
    }
    tileGraphics.value.clear()
    tileLayer.value.removeChildren()

    const tileSize = GAME_CONFIG.tileSize

    for (let y = 0; y < gameStore.gridHeight; y++) {
      for (let x = 0; x < gameStore.gridWidth; x++) {
        const tile = gameStore.grid[y]?.[x] ?? TileType.EMPTY
        const key = `${x}_${y}`

        const ground = new Graphics()
        ground.beginFill(COLORS.ground)
        ground.drawRect(x * tileSize, y * tileSize, tileSize, tileSize)
        ground.endFill()
        tileLayer.value!.addChild(ground)

        const g = new Graphics()
        switch (tile) {
          case TileType.WALL:
            g.beginFill(COLORS.wall)
            g.lineStyle(2, 0x2a2a4a)
            g.drawRect(x * tileSize + 2, y * tileSize + 2, tileSize - 4, tileSize - 4)
            g.endFill()
            break
          case TileType.BRICK:
            g.beginFill(COLORS.brick)
            g.lineStyle(1, 0x5a4510)
            g.drawRect(x * tileSize + 3, y * tileSize + 3, tileSize - 6, tileSize - 6)
            g.endFill()
            break
          case TileType.CHEST:
            g.beginFill(COLORS.chest)
            g.lineStyle(2, 0x8b7355)
            g.drawRect(x * tileSize + 5, y * tileSize + 5, tileSize - 10, tileSize - 10)
            g.endFill()
            const lock = new Graphics()
            lock.beginFill(0x8b7355)
            lock.drawRect(x * tileSize + tileSize / 2 - 6, y * tileSize + tileSize / 2 - 4, 12, 8)
            lock.endFill()
            g.addChild(lock)
            break
        }

        tileGraphics.value.set(key, g)
        tileLayer.value.addChild(g)
      }
    }
  }

  const renderUI = () => {
    if (!uiLayer.value) return

    for (const text of uiTexts.value) {
      text.destroy()
    }
    uiTexts.value = []
    uiLayer.value.removeChildren()

    const bg = new Graphics()
    bg.beginFill(0x0a0a1a)
    bg.lineStyle(2, 0x333355)
    bg.drawRect(0, 0, gameStore.gridWidth * GAME_CONFIG.tileSize, 58)
    bg.endFill()
    uiLayer.value.addChild(bg)

    const style = new TextStyle({
      fontFamily: 'Arial',
      fontSize: 16,
      fill: '#ffffff',
      fontWeight: 'bold',
    })

    const levelText = new Text(`关卡: ${gameStore.currentLevel}`, style)
    levelText.x = 20
    levelText.y = 20
    uiLayer.value.addChild(levelText)
    uiTexts.value.push(levelText)

    const scoreText = new Text(`分数: ${gameStore.score}`, style)
    scoreText.x = 150
    scoreText.y = 20
    uiLayer.value.addChild(scoreText)
    uiTexts.value.push(scoreText)

    const livesContainer = new Container()
    livesContainer.x = 300
    livesContainer.y = 18

    const livesLabel = new Text('生命: ', style)
    livesContainer.addChild(livesLabel)

    for (let i = 0; i < gameStore.player.lives; i++) {
      const heart = new Graphics()
      const hx = livesLabel.width + 20 + i * 25
      const hy = 10
      heart.beginFill(0xff6b81)
      heart.moveTo(hx, hy)
      heart.bezierCurveTo(hx, hy - 10, hx - 15, hy - 10, hx - 15, hy)
      heart.bezierCurveTo(hx - 15, hy + 8, hx, hy + 18, hx, hy + 18)
      heart.bezierCurveTo(hx, hy + 18, hx + 15, hy + 8, hx + 15, hy)
      heart.bezierCurveTo(hx + 15, hy - 10, hx, hy - 10, hx, hy)
      heart.endFill()
      livesContainer.addChild(heart)
    }
    uiLayer.value.addChild(livesContainer)

    const bombText = new Text(
      `炸弹: ${gameStore.player.bombCount}/${gameStore.player.maxBombs}`,
      style
    )
    bombText.x = gameStore.gridWidth * GAME_CONFIG.tileSize - 200
    bombText.y = 20
    uiLayer.value.addChild(bombText)
    uiTexts.value.push(bombText)

    const fireText = new Text(`火力: ${gameStore.player.fireRange}`, style)
    fireText.x = gameStore.gridWidth * GAME_CONFIG.tileSize - 80
    fireText.y = 20
    uiLayer.value.addChild(fireText)
    uiTexts.value.push(fireText)
  }

  const renderDynamic = () => {
    if (!app.value || gameStore.gameState !== GameState.PLAYING) return

    if (gameStore.mapDirty) {
      renderMap()
      gameStore.markMapClean()
    }

    renderItems()
    renderBombs()
    renderExplosions()
    renderMonsters()
    renderPlayer()
    renderUI()
  }

  const renderItems = () => {
    if (!itemLayer.value) return

    const activeIds = new Set(gameStore.items.map(i => i.id))

    for (const [id, g] of itemGraphics.value) {
      if (!activeIds.has(id)) {
        g.destroy()
        itemGraphics.value.delete(id)
      }
    }

    const tileSize = GAME_CONFIG.tileSize

    for (const item of gameStore.items) {
      let g = itemGraphics.value.get(item.id)
      if (!g) {
        g = new Graphics()
        itemGraphics.value.set(item.id, g)
        itemLayer.value!.addChild(g)
      } else {
        g.clear()
      }

      const cx = item.gridX * tileSize + tileSize / 2
      const cy = item.gridY * tileSize + tileSize / 2
      const radius = 14

      switch (item.type) {
        case ItemType.BOMB_COUNT:
          g.beginFill(COLORS.itemBomb)
          g.drawCircle(cx, cy, radius)
          g.endFill()
          const bText = new Text('B', new TextStyle({ fontSize: 14, fill: '#ffffff', fontWeight: 'bold' }))
          bText.x = cx - 5
          bText.y = cy - 7
          g.addChild(bText)
          break
        case ItemType.FIRE_RANGE:
          g.beginFill(COLORS.itemFire)
          g.drawCircle(cx, cy, radius)
          g.endFill()
          g.beginFill(0xffff00)
          g.moveTo(cx, cy - 8)
          g.lineTo(cx - 6, cy + 8)
          g.lineTo(cx, cy + 4)
          g.lineTo(cx + 6, cy + 8)
          g.closePath()
          g.endFill()
          break
        case ItemType.SPEED:
          g.beginFill(COLORS.itemSpeed)
          g.drawCircle(cx, cy, radius)
          g.endFill()
          g.lineStyle(3, 0xffffff)
          g.moveTo(cx - 6, cy + 6)
          g.lineTo(cx + 6, cy - 6)
          g.lineStyle(0)
          break
        case ItemType.LIFE:
          g.beginFill(COLORS.itemLife)
          g.moveTo(cx, cy - 4)
          g.bezierCurveTo(cx, cy - 12, cx - 10, cy - 12, cx - 10, cy - 4)
          g.bezierCurveTo(cx - 10, cy + 4, cx, cy + 12, cx, cy + 12)
          g.bezierCurveTo(cx, cy + 12, cx + 10, cy + 4, cx + 10, cy - 4)
          g.bezierCurveTo(cx + 10, cy - 12, cx, cy - 12, cx, cy - 4)
          g.endFill()
          break
      }
    }
  }

  const renderBombs = () => {
    if (!bombLayer.value) return

    const activeIds = new Set(gameStore.bombs.map(b => b.id))

    for (const [id, g] of bombGraphics.value) {
      if (!activeIds.has(id)) {
        g.destroy()
        bombGraphics.value.delete(id)
      }
    }

    const tileSize = GAME_CONFIG.tileSize

    for (const bomb of gameStore.bombs) {
      let g = bombGraphics.value.get(bomb.id)
      if (!g) {
        g = new Graphics()
        bombGraphics.value.set(bomb.id, g)
        bombLayer.value!.addChild(g)
      } else {
        g.clear()
      }

      const cx = bomb.gridX * tileSize + tileSize / 2
      const cy = bomb.gridY * tileSize + tileSize / 2
      const radius = 18

      const pulse = Math.sin(Date.now() / 100) * 2
      g.beginFill(COLORS.bomb)
      g.lineStyle(2, 0x1a252f)
      g.drawCircle(cx, cy, radius + pulse)
      g.endFill()

      const fuse = new Graphics()
      fuse.lineStyle(3, 0x8b4513)
      fuse.moveTo(cx, cy - radius)
      fuse.quadraticCurveTo(cx + 5, cy - radius - 10, cx + 3, cy - radius - 15)
      fuse.lineStyle(0)
      g.addChild(fuse)

      const spark = new Graphics()
      spark.beginFill(0xff4500)
      spark.drawCircle(cx + 3, cy - radius - 15, 4 + Math.sin(Date.now() / 50) * 2)
      spark.endFill()
      g.addChild(spark)
    }
  }

  const renderExplosions = () => {
    if (!explosionLayer.value) return

    const activeIds = new Set(gameStore.explosions.map(e => e.id))

    for (const [id, g] of explosionGraphics.value) {
      if (!activeIds.has(id)) {
        g.destroy()
        explosionGraphics.value.delete(id)
      }
    }

    const tileSize = GAME_CONFIG.tileSize

    for (const explosion of gameStore.explosions) {
      let g = explosionGraphics.value.get(explosion.id)
      if (!g) {
        g = new Graphics()
        explosionGraphics.value.set(explosion.id, g)
        explosionLayer.value!.addChild(g)
      } else {
        g.clear()
      }

      const cx = explosion.gridX * tileSize + tileSize / 2
      const cy = explosion.gridY * tileSize + tileSize / 2

      const progress = 1 - explosion.timer / GAME_CONFIG.explosionDuration
      const alpha = 1 - progress
      const size = (18 + progress * 8) * (1 - progress * 0.3)

      g.beginFill(COLORS.explosion, alpha)
      g.drawCircle(cx, cy, size)
      g.endFill()

      g.beginFill(0xff6b35, alpha)
      g.drawCircle(cx, cy, size * 0.6)
      g.endFill()

      g.beginFill(0xffff00, alpha)
      g.drawCircle(cx, cy, size * 0.3)
      g.endFill()
    }
  }

  const renderMonsters = () => {
    if (!monsterLayer.value) return

    const activeIds = new Set(gameStore.monsters.filter(m => !m.isDead).map(m => m.id))

    for (const [id, g] of monsterGraphics.value) {
      if (!activeIds.has(id)) {
        g.destroy()
        monsterGraphics.value.delete(id)
      }
    }

    const tileSize = GAME_CONFIG.tileSize

    for (const monster of gameStore.monsters) {
      if (monster.isDead) continue

      let g = monsterGraphics.value.get(monster.id)
      if (!g) {
        g = new Graphics()
        monsterGraphics.value.set(monster.id, g)
        monsterLayer.value!.addChild(g)
      } else {
        g.clear()
      }

      const cx = monster.pixelX + tileSize / 2
      const cy = monster.pixelY + tileSize / 2
      const radius = 18

      const bob = Math.sin(Date.now() / 200 + monster.id) * 2

      if (monster.type === MonsterType.BALL) {
        g.beginFill(COLORS.monsterBall)
        g.lineStyle(2, 0xc0392b)
        g.drawCircle(cx, cy + bob, radius)
        g.endFill()

        const eyeOffset = 6
        g.beginFill(0xffffff)
        g.drawCircle(cx - eyeOffset, cy - 4 + bob, 5)
        g.drawCircle(cx + eyeOffset, cy - 4 + bob, 5)
        g.endFill()

        g.beginFill(0x000000)
        g.drawCircle(cx - eyeOffset + 1, cy - 4 + bob, 2)
        g.drawCircle(cx + eyeOffset + 1, cy - 4 + bob, 2)
        g.endFill()
      } else {
        g.beginFill(COLORS.monsterGhost, 0.8)
        g.moveTo(cx - radius, cy + radius + bob)
        g.lineTo(cx - radius, cy - radius + bob)
        g.arc(cx, cy - radius + bob, radius, Math.PI, 0)
        g.lineTo(cx + radius, cy + radius + bob)
        for (let i = 0; i < 4; i++) {
          const waveX = cx + radius - i * (radius / 2)
          const waveY = cy + radius + bob
          const waveDir = i % 2 === 0 ? -1 : 1
          g.quadraticCurveTo(
            waveX - radius / 4, waveY + 8 * waveDir,
            waveX - radius / 2, waveY
          )
        }
        g.closePath()
        g.endFill()

        const eyeOffset = 8
        g.beginFill(0xffffff)
        g.drawCircle(cx - eyeOffset, cy - 2 + bob, 6)
        g.drawCircle(cx + eyeOffset, cy - 2 + bob, 6)
        g.endFill()

        g.beginFill(0x000000)
        g.drawCircle(cx - eyeOffset + 2, cy - 2 + bob, 3)
        g.drawCircle(cx + eyeOffset + 2, cy - 2 + bob, 3)
        g.endFill()
      }
    }
  }

  const renderPlayer = () => {
    if (!playerLayer.value) return

    if (!playerGraphic.value) {
      playerGraphic.value = new Graphics()
      playerLayer.value.addChild(playerGraphic.value)
    }

    const g = playerGraphic.value
    g.clear()

    const tileSize = GAME_CONFIG.tileSize
    const cx = gameStore.player.pixelX + tileSize / 2
    const cy = gameStore.player.pixelY + tileSize / 2
    const radius = 18

    if (gameStore.player.isInvincible) {
      const blink = Math.floor(Date.now() / 150) % 2
      if (blink === 0) return
    }

    g.beginFill(COLORS.player)
    g.lineStyle(3, 0x2980b9)
    g.drawCircle(cx, cy, radius)
    g.endFill()

    const eyeOffset = 5
    g.beginFill(0xffffff)
    g.drawCircle(cx - eyeOffset, cy - 3, 4)
    g.drawCircle(cx + eyeOffset, cy - 3, 4)
    g.endFill()

    let lookDir = { x: 0, y: 0 }
    switch (gameStore.player.direction) {
      case Direction.UP: lookDir = { x: 0, y: -1 }; break
      case Direction.DOWN: lookDir = { x: 0, y: 1 }; break
      case Direction.LEFT: lookDir = { x: -1, y: 0 }; break
      case Direction.RIGHT: lookDir = { x: 1, y: 0 }; break
    }

    g.beginFill(0x000000)
    g.drawCircle(cx - eyeOffset + lookDir.x * 1.5, cy - 3 + lookDir.y * 1.5, 2)
    g.drawCircle(cx + eyeOffset + lookDir.x * 1.5, cy - 3 + lookDir.y * 1.5, 2)
    g.endFill()
  }

  const refreshMap = () => {
    renderMap()
  }

  return {
    init,
    destroy,
    refreshMap,
  }
}
