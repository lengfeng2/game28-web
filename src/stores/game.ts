import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { GameState, Direction, ItemType, MonsterType, TileType } from '../types'
import { GAME_CONFIG, LEVEL_CONFIGS } from '../constants'

export const useGameStore = defineStore('game', () => {
  const gameState = ref<GameState>(GameState.MENU)
  const currentLevel = ref(1)
  const score = ref(0)
  const mapDirty = ref(false)

  const gridWidth = ref(13)
  const gridHeight = ref(11)
  const grid = ref<TileType[][]>([])

  const player = ref({
    gridX: 1,
    gridY: 1,
    pixelX: 1 * GAME_CONFIG.tileSize,
    pixelY: 1 * GAME_CONFIG.tileSize,
    direction: Direction.NONE,
    isMoving: false,
    speed: GAME_CONFIG.playerBaseSpeed,
    bombCount: 0,
    maxBombs: GAME_CONFIG.playerBaseBombs,
    fireRange: GAME_CONFIG.playerBaseFireRange,
    lives: GAME_CONFIG.playerBaseLives,
    isInvincible: false,
    invincibleTimer: 0,
  })

  const bombs = ref<{ id: number; gridX: number; gridY: number; timer: number; fireRange: number; owner: string; isRemote: boolean }[]>([])
  const explosions = ref<{ id: number; gridX: number; gridY: number; timer: number; direction: Direction; isCenter: boolean }[]>([])
  const monsters = ref<{ id: number; gridX: number; gridY: number; pixelX: number; pixelY: number; direction: Direction; type: MonsterType; speed: number; isDead: boolean }[]>([])
  const items = ref<{ id: number; gridX: number; gridY: number; type: ItemType }[]>([])

  const bombIdCounter = ref(0)
  const explosionIdCounter = ref(0)
  const monsterIdCounter = ref(0)
  const itemIdCounter = ref(0)

  const isGameOver = computed(() => gameState.value === GameState.GAMEOVER)
  const isWin = computed(() => gameState.value === GameState.WIN)
  const isPlaying = computed(() => gameState.value === GameState.PLAYING)
  const isMenu = computed(() => gameState.value === GameState.MENU)

  const getLevelConfig = (level: number) => {
    const idx = Math.min(level - 1, LEVEL_CONFIGS.length - 1)
    return LEVEL_CONFIGS[idx]
  }

  const initLevel = (level: number) => {
    const config = getLevelConfig(level)
    currentLevel.value = level
    gridWidth.value = config.gridWidth
    gridHeight.value = config.gridHeight

    grid.value = []
    for (let y = 0; y < config.gridHeight; y++) {
      grid.value[y] = []
      for (let x = 0; x < config.gridWidth; x++) {
        if (y === 0 || y === config.gridHeight - 1 || x === 0 || x === config.gridWidth - 1) {
          grid.value[y][x] = TileType.WALL
        } else if (y % 2 === 0 && x % 2 === 0) {
          grid.value[y][x] = TileType.WALL
        } else {
          grid.value[y][x] = TileType.EMPTY
        }
      }
    }

    const safeZones = [
      { x: 1, y: 1 }, { x: 2, y: 1 }, { x: 1, y: 2 },
    ]

    let bricksPlaced = 0
    while (bricksPlaced < config.brickCount) {
      const x = Math.floor(Math.random() * (config.gridWidth - 2)) + 1
      const y = Math.floor(Math.random() * (config.gridHeight - 2)) + 1
      if (grid.value[y][x] === TileType.EMPTY && !safeZones.some(s => s.x === x && s.y === y)) {
        grid.value[y][x] = TileType.BRICK
        bricksPlaced++
      }
    }

    let chestsPlaced = 0
    while (chestsPlaced < config.chestCount) {
      const x = Math.floor(Math.random() * (config.gridWidth - 2)) + 1
      const y = Math.floor(Math.random() * (config.gridHeight - 2)) + 1
      if (grid.value[y][x] === TileType.EMPTY && !safeZones.some(s => s.x === x && s.y === y)) {
        grid.value[y][x] = TileType.CHEST
        chestsPlaced++
      }
    }

    player.value = {
      gridX: 1,
      gridY: 1,
      pixelX: 1 * GAME_CONFIG.tileSize,
      pixelY: 1 * GAME_CONFIG.tileSize,
      direction: Direction.NONE,
      isMoving: false,
      speed: GAME_CONFIG.playerBaseSpeed,
      bombCount: 0,
      maxBombs: GAME_CONFIG.playerBaseBombs,
      fireRange: GAME_CONFIG.playerBaseFireRange,
      lives: player.value.lives > 0 ? player.value.lives : GAME_CONFIG.playerBaseLives,
      isInvincible: false,
      invincibleTimer: 0,
    }

    bombs.value = []
    explosions.value = []
    monsters.value = []
    items.value = []

    let monstersPlaced = 0
    while (monstersPlaced < config.monsterCount) {
      const x = Math.floor(Math.random() * (config.gridWidth - 4)) + 2
      const y = Math.floor(Math.random() * (config.gridHeight - 4)) + 2
      if (grid.value[y][x] === TileType.EMPTY && (x > 3 || y > 3)) {
        monsters.value.push({
          id: monsterIdCounter.value++,
          gridX: x,
          gridY: y,
          pixelX: x * GAME_CONFIG.tileSize,
          pixelY: y * GAME_CONFIG.tileSize,
          direction: Direction.NONE,
          type: monstersPlaced % 2 === 0 ? MonsterType.BALL : MonsterType.GHOST,
          speed: 1.5 + Math.random() * 0.5,
          isDead: false,
        })
        monstersPlaced++
      }
    }

    gameState.value = GameState.PLAYING
  }

  const startGame = () => {
    score.value = 0
    player.value.lives = GAME_CONFIG.playerBaseLives
    initLevel(1)
  }

  const nextLevel = () => {
    score.value += 1000 * currentLevel.value
    initLevel(currentLevel.value + 1)
  }

  const resetGame = () => {
    gameState.value = GameState.MENU
    score.value = 0
    player.value.lives = GAME_CONFIG.playerBaseLives
  }

  const playerHit = () => {
    if (player.value.isInvincible) return
    player.value.lives--
    if (player.value.lives <= 0) {
      gameState.value = GameState.GAMEOVER
    } else {
      player.value.isInvincible = true
      player.value.invincibleTimer = GAME_CONFIG.invincibleDuration
    }
  }

  const collectItem = (itemType: ItemType) => {
    switch (itemType) {
      case ItemType.BOMB_COUNT:
        player.value.maxBombs++
        score.value += 100
        break
      case ItemType.FIRE_RANGE:
        player.value.fireRange++
        score.value += 100
        break
      case ItemType.SPEED:
        player.value.speed = Math.min(player.value.speed + 0.5, 8)
        score.value += 100
        break
      case ItemType.LIFE:
        player.value.lives++
        score.value += 500
        break
    }
  }

  const setGameState = (state: GameState) => {
    gameState.value = state
  }

  const placeBomb = () => {
    if (player.value.bombCount >= player.value.maxBombs) return false
    const gx = Math.floor((player.value.pixelX + GAME_CONFIG.tileSize / 2) / GAME_CONFIG.tileSize)
    const gy = Math.floor((player.value.pixelY + GAME_CONFIG.tileSize / 2) / GAME_CONFIG.tileSize)
    const existing = bombs.value.find(b => b.gridX === gx && b.gridY === gy)
    if (existing) return false
    bombs.value.push({
      id: bombIdCounter.value++,
      gridX: gx,
      gridY: gy,
      timer: GAME_CONFIG.bombTimer,
      fireRange: player.value.fireRange,
      owner: 'player',
      isRemote: false,
    })
    player.value.bombCount++
    return true
  }

  const updateBombs = (deltaTime: number) => {
    const toRemove: number[] = []
    for (let i = 0; i < bombs.value.length; i++) {
      bombs.value[i].timer -= deltaTime
      if (bombs.value[i].timer <= 0) {
        toRemove.push(i)
        triggerExplosion(bombs.value[i])
      }
    }
    for (let i = toRemove.length - 1; i >= 0; i--) {
      const idx = toRemove[i]
      if (bombs.value[idx].owner === 'player') {
        player.value.bombCount--
      }
      bombs.value.splice(idx, 1)
    }
  }

  const triggerExplosion = (bomb: { id: number; gridX: number; gridY: number; timer: number; fireRange: number; owner: string; isRemote: boolean }) => {
    const { gridX, gridY, fireRange } = bomb
    explosions.value.push({
      id: explosionIdCounter.value++,
      gridX,
      gridY,
      timer: GAME_CONFIG.explosionDuration,
      direction: Direction.NONE,
      isCenter: true,
    })
    const directions = [Direction.UP, Direction.DOWN, Direction.LEFT, Direction.RIGHT]
    for (const dir of directions) {
      for (let dist = 1; dist <= fireRange; dist++) {
        let nx = gridX
        let ny = gridY
        switch (dir) {
          case Direction.UP: ny -= dist; break
          case Direction.DOWN: ny += dist; break
          case Direction.LEFT: nx -= dist; break
          case Direction.RIGHT: nx += dist; break
        }
        if (nx < 0 || nx >= gridWidth.value || ny < 0 || ny >= gridHeight.value) break
        const tile = grid.value[ny]?.[nx]
        if (tile === TileType.WALL) break
        if (tile === TileType.BRICK || tile === TileType.CHEST) {
          explosions.value.push({
            id: explosionIdCounter.value++,
            gridX: nx,
            gridY: ny,
            timer: GAME_CONFIG.explosionDuration,
            direction: dir,
            isCenter: false,
          })
          grid.value[ny][nx] = TileType.EMPTY
          mapDirty.value = true
          score.value += 10
          const config = getLevelConfig(currentLevel.value)

          let dropChance = 0
          if (tile === TileType.CHEST) {
            dropChance = config.itemDropRate
          } else if (tile === TileType.BRICK) {
            dropChance = config.itemDropRate * 0.5
          }

          if (Math.random() < dropChance) {
            const r = Math.random()
            let selectedType: ItemType
            
            if (r < 0.35) {
              selectedType = ItemType.BOMB_COUNT
            } else if (r < 0.70) {
              selectedType = ItemType.FIRE_RANGE
            } else if (r < 0.90) {
              selectedType = ItemType.SPEED
            } else {
              selectedType = ItemType.LIFE
            }

            items.value.push({
              id: itemIdCounter.value++,
              gridX: nx,
              gridY: ny,
              type: selectedType,
            })
          }
          break
        }
        explosions.value.push({
          id: explosionIdCounter.value++,
          gridX: nx,
          gridY: ny,
          timer: GAME_CONFIG.explosionDuration,
          direction: dir,
          isCenter: false,
        })
        const chainedBomb = bombs.value.find(b => b.gridX === nx && b.gridY === ny)
        if (chainedBomb) {
          chainedBomb.timer = 0
        }
      }
    }
  }

  const updateExplosions = (deltaTime: number) => {
    const toRemove: number[] = []
    for (let i = 0; i < explosions.value.length; i++) {
      explosions.value[i].timer -= deltaTime
      if (explosions.value[i].timer <= 0) {
        toRemove.push(i)
      }
    }
    for (let i = toRemove.length - 1; i >= 0; i--) {
      explosions.value.splice(toRemove[i], 1)
    }
  }

  const isPositionInExplosion = (px: number, py: number): boolean => {
    const gx = Math.floor(px / GAME_CONFIG.tileSize)
    const gy = Math.floor(py / GAME_CONFIG.tileSize)
    return explosions.value.some(e => e.gridX === gx && e.gridY === gy)
  }

  const checkTileWalkable = (x: number, y: number, checkBombs: boolean = true, ignoreBombAtGridX?: number, ignoreBombAtGridY?: number): boolean => {
    if (x < 0 || x >= gridWidth.value || y < 0 || y >= gridHeight.value) return false
    const tile = grid.value[y]?.[x]
    if (tile === TileType.WALL || tile === TileType.BRICK || tile === TileType.CHEST) return false
    if (checkBombs) {
      const isIgnoredPos = ignoreBombAtGridX !== undefined && ignoreBombAtGridY !== undefined &&
                           x === ignoreBombAtGridX && y === ignoreBombAtGridY
      if (isIgnoredPos) {
        return true
      }
      const hasBomb = bombs.value.some(b => b.gridX === x && b.gridY === y)
      if (hasBomb) return false
    }
    return true
  }

  const checkPixelWalkable = (
    px: number, 
    py: number, 
    size: number = GAME_CONFIG.tileSize - 4, 
    checkBombs: boolean = true,
    isPlayer: boolean = false
  ): boolean => {
    const halfSize = size / 2
    const centerX = px + GAME_CONFIG.tileSize / 2
    const centerY = py + GAME_CONFIG.tileSize / 2
    
    const left = centerX - halfSize
    const right = centerX + halfSize - 1
    const top = centerY - halfSize
    const bottom = centerY + halfSize - 1

    let ignoreBombGridX: number | undefined
    let ignoreBombGridY: number | undefined

    if (isPlayer) {
      ignoreBombGridX = Math.floor(centerX / GAME_CONFIG.tileSize)
      ignoreBombGridY = Math.floor(centerY / GAME_CONFIG.tileSize)
    }

    const corners = [
      { x: left, y: top },
      { x: right, y: top },
      { x: left, y: bottom },
      { x: right, y: bottom },
    ]
    for (const corner of corners) {
      const gx = Math.floor(corner.x / GAME_CONFIG.tileSize)
      const gy = Math.floor(corner.y / GAME_CONFIG.tileSize)

      let currentIgnoreX: number | undefined
      let currentIgnoreY: number | undefined

      if (isPlayer && ignoreBombGridX !== undefined && ignoreBombGridY !== undefined) {
        if (gx === ignoreBombGridX && gy === ignoreBombGridY) {
          currentIgnoreX = ignoreBombGridX
          currentIgnoreY = ignoreBombGridY
        }
      }

      if (!checkTileWalkable(gx, gy, checkBombs, currentIgnoreX, currentIgnoreY)) {
        return false
      }
    }
    return true
  }

  const isMonsterOnTile = (gx: number, gy: number): boolean => {
    return monsters.value.some(m => {
      if (m.isDead) return false
      const mgx = Math.floor(m.pixelX / GAME_CONFIG.tileSize)
      const mgy = Math.floor(m.pixelY / GAME_CONFIG.tileSize)
      return mgx === gx && mgy === gy
    })
  }

  const checkPlayerMonsterCollision = (): boolean => {
    const px = player.value.pixelX
    const py = player.value.pixelY
    const psize = GAME_CONFIG.tileSize - 8
    for (const monster of monsters.value) {
      if (monster.isDead) continue
      const mx = monster.pixelX
      const my = monster.pixelY
      const msize = GAME_CONFIG.tileSize - 8
      if (
        px < mx + msize &&
        px + psize > mx &&
        py < my + msize &&
        py + psize > my
      ) {
        return true
      }
    }
    return false
  }

  const checkPlayerItemCollision = () => {
    const pgx = Math.floor((player.value.pixelX + GAME_CONFIG.tileSize / 2) / GAME_CONFIG.tileSize)
    const pgy = Math.floor((player.value.pixelY + GAME_CONFIG.tileSize / 2) / GAME_CONFIG.tileSize)
    const toRemove: number[] = []
    for (let i = 0; i < items.value.length; i++) {
      const item = items.value[i]
      if (item.gridX === pgx && item.gridY === pgy) {
        collectItem(item.type)
        toRemove.push(i)
      }
    }
    for (let i = toRemove.length - 1; i >= 0; i--) {
      items.value.splice(toRemove[i], 1)
    }
  }

  const checkExplosionDamage = () => {
    if (isPositionInExplosion(player.value.pixelX + GAME_CONFIG.tileSize / 2, player.value.pixelY + GAME_CONFIG.tileSize / 2)) {
      playerHit()
    }
    for (const monster of monsters.value) {
      if (monster.isDead) continue
      if (isPositionInExplosion(monster.pixelX + GAME_CONFIG.tileSize / 2, monster.pixelY + GAME_CONFIG.tileSize / 2)) {
        monster.isDead = true
        score.value += 200
      }
    }
  }

  const checkWinCondition = () => {
    const aliveMonsters = monsters.value.filter(m => !m.isDead).length
    if (aliveMonsters === 0 && gameState.value === GameState.PLAYING) {
      gameState.value = GameState.WIN
    }
  }

  const updateInvincibility = (deltaTime: number) => {
    if (player.value.isInvincible) {
      player.value.invincibleTimer -= deltaTime
      if (player.value.invincibleTimer <= 0) {
        player.value.isInvincible = false
        player.value.invincibleTimer = 0
      }
    }
  }

  return {
    gameState,
    currentLevel,
    score,
    gridWidth,
    gridHeight,
    grid,
    player,
    bombs,
    explosions,
    monsters,
    items,
    isGameOver,
    isWin,
    isPlaying,
    isMenu,
    getLevelConfig,
    initLevel,
    startGame,
    nextLevel,
    resetGame,
    playerHit,
    collectItem,
    setGameState,
    placeBomb,
    updateBombs,
    triggerExplosion,
    updateExplosions,
    isPositionInExplosion,
    checkTileWalkable,
    checkPixelWalkable,
    isMonsterOnTile,
    checkPlayerMonsterCollision,
    checkPlayerItemCollision,
    checkExplosionDamage,
    checkWinCondition,
    updateInvincibility,
    mapDirty,
    markMapClean: () => { mapDirty.value = false },
  }
})
