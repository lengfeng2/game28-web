import { ref } from 'vue'
import { useGameStore } from '../stores/game'
import { Direction, GameState } from '../types'
import { GAME_CONFIG, KEY_CODES } from '../constants'

export function useInputHandler() {
  const keysPressed = ref<Set<string>>(new Set())

  const handleKeyDown = (e: KeyboardEvent) => {
    keysPressed.value.add(e.code)
  }

  const handleKeyUp = (e: KeyboardEvent) => {
    keysPressed.value.delete(e.code)
  }

  const init = () => {
    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)
  }

  const destroy = () => {
    window.removeEventListener('keydown', handleKeyDown)
    window.removeEventListener('keyup', handleKeyUp)
  }

  const isKeyPressed = (key: string): boolean => {
    return keysPressed.value.has(key)
  }

  const getMovementDirection = (): Direction => {
    if (isKeyPressed(KEY_CODES.ArrowUp)) return Direction.UP
    if (isKeyPressed(KEY_CODES.ArrowDown)) return Direction.DOWN
    if (isKeyPressed(KEY_CODES.ArrowLeft)) return Direction.LEFT
    if (isKeyPressed(KEY_CODES.ArrowRight)) return Direction.RIGHT
    return Direction.NONE
  }

  const shouldPlaceBomb = (): boolean => {
    return isKeyPressed(KEY_CODES.Space)
  }

  return {
    keysPressed,
    init,
    destroy,
    isKeyPressed,
    getMovementDirection,
    shouldPlaceBomb,
  }
}

export function usePlayerController() {
  const gameStore = useGameStore()
  const bombCooldown = ref(0)
  const lastBombPress = ref(false)

  const update = (direction: Direction, placeBomb: boolean, deltaTime: number) => {
    if (gameStore.gameState !== GameState.PLAYING) return

    const player = gameStore.player
    const tileSize = GAME_CONFIG.tileSize

    const targetGridX = Math.floor((player.pixelX + tileSize / 2) / tileSize)
    const targetGridY = Math.floor((player.pixelY + tileSize / 2) / tileSize)

    let dx = 0
    let dy = 0
    let newDirection = direction

    if (direction !== Direction.NONE) {
      const speed = player.speed * (deltaTime / 16)

      switch (direction) {
        case Direction.UP: dy = -speed; break
        case Direction.DOWN: dy = speed; break
        case Direction.LEFT: dx = -speed; break
        case Direction.RIGHT: dx = speed; break
      }

      const newPx = player.pixelX + dx
      const newPy = player.pixelY + dy

      const oldGx = Math.floor(player.pixelX / tileSize)
      const oldGy = Math.floor(player.pixelY / tileSize)

      const canMoveX = gameStore.checkPixelWalkable(newPx, player.pixelY, GAME_CONFIG.tileSize - 4, true, true)
      const canMoveY = gameStore.checkPixelWalkable(player.pixelX, newPy, GAME_CONFIG.tileSize - 4, true, true)

      if (dx !== 0 && canMoveX) {
        player.pixelX = newPx
        player.isMoving = true
      } else if (dy !== 0 && canMoveY) {
        player.pixelY = newPy
        player.isMoving = true
      } else {
        player.isMoving = false
        newDirection = Direction.NONE
      }
    } else {
      player.isMoving = false
    }

    player.direction = newDirection
    player.gridX = Math.floor((player.pixelX + tileSize / 2) / tileSize)
    player.gridY = Math.floor((player.pixelY + tileSize / 2) / tileSize)

    if (bombCooldown.value > 0) {
      bombCooldown.value -= deltaTime
    }

    if (placeBomb && !lastBombPress.value && bombCooldown.value <= 0) {
      gameStore.placeBomb()
      bombCooldown.value = 200
    }
    lastBombPress.value = placeBomb

    gameStore.checkPlayerItemCollision()
  }

  return {
    update,
  }
}

export function useMonsterController() {
  const gameStore = useGameStore()

  const getRandomDirection = (current: Direction): Direction => {
    const dirs = [Direction.UP, Direction.DOWN, Direction.LEFT, Direction.RIGHT]
    const available = dirs.filter(d => d !== current)
    return available[Math.floor(Math.random() * available.length)]
  }

  const update = (deltaTime: number) => {
    if (gameStore.gameState !== GameState.PLAYING) return

    const tileSize = GAME_CONFIG.tileSize

    for (const monster of gameStore.monsters) {
      if (monster.isDead) continue

      const speed = monster.speed * (deltaTime / 16)

      if (monster.direction === Direction.NONE) {
        monster.direction = getRandomDirection(Direction.NONE)
      }

      let dx = 0
      let dy = 0

      switch (monster.direction) {
        case Direction.UP: dy = -speed; break
        case Direction.DOWN: dy = speed; break
        case Direction.LEFT: dx = -speed; break
        case Direction.RIGHT: dx = speed; break
      }

      const newPx = monster.pixelX + dx
      const newPy = monster.pixelY + dy

      const canMoveX = gameStore.checkPixelWalkable(newPx, monster.pixelY, tileSize - 8, true)
      const canMoveY = gameStore.checkPixelWalkable(monster.pixelX, newPy, tileSize - 8, true)

      if (dx !== 0 && canMoveX) {
        monster.pixelX = newPx
      } else if (dy !== 0 && canMoveY) {
        monster.pixelY = newPy
      } else {
        monster.direction = getRandomDirection(monster.direction)
      }

      monster.gridX = Math.floor((monster.pixelX + tileSize / 2) / tileSize)
      monster.gridY = Math.floor((monster.pixelY + tileSize / 2) / tileSize)
    }

    if (gameStore.checkPlayerMonsterCollision()) {
      gameStore.playerHit()
    }
  }

  return {
    update,
  }
}

export function useGameEngine() {
  const gameStore = useGameStore()
  const inputHandler = useInputHandler()
  const playerController = usePlayerController()
  const monsterController = useMonsterController()

  let lastTime = 0
  let animationFrameId: number | null = null

  const gameLoop = (currentTime: number) => {
    if (lastTime === 0) lastTime = currentTime
    const deltaTime = Math.min(currentTime - lastTime, 50)
    lastTime = currentTime

    if (gameStore.gameState === GameState.PLAYING) {
      const direction = inputHandler.getMovementDirection()
      const placeBomb = inputHandler.shouldPlaceBomb()

      playerController.update(direction, placeBomb, deltaTime)
      monsterController.update(deltaTime)
      gameStore.updateBombs(deltaTime)
      gameStore.updateExplosions(deltaTime)
      gameStore.checkExplosionDamage()
      gameStore.updateInvincibility(deltaTime)
      gameStore.checkWinCondition()
    }

    animationFrameId = requestAnimationFrame(gameLoop)
  }

  const start = () => {
    inputHandler.init()
    lastTime = 0
    animationFrameId = requestAnimationFrame(gameLoop)
  }

  const stop = () => {
    inputHandler.destroy()
    if (animationFrameId !== null) {
      cancelAnimationFrame(animationFrameId)
      animationFrameId = null
    }
  }

  return {
    start,
    stop,
  }
}
