import type { GameConfig, LevelConfig } from '../types'

export const GAME_CONFIG: GameConfig = {
  tileSize: 48,
  bombTimer: 2000,
  explosionDuration: 400,
  playerBaseSpeed: 3,
  playerBaseBombs: 1,
  playerBaseFireRange: 2,
  playerBaseLives: 3,
  invincibleDuration: 3000,
}

export const LEVEL_CONFIGS: LevelConfig[] = [
  { level: 1, gridWidth: 13, gridHeight: 11, brickCount: 20, chestCount: 8, monsterCount: 3, itemDropRate: 0.6 },
  { level: 2, gridWidth: 15, gridHeight: 13, brickCount: 30, chestCount: 12, monsterCount: 5, itemDropRate: 0.65 },
  { level: 3, gridWidth: 17, gridHeight: 13, brickCount: 40, chestCount: 15, monsterCount: 7, itemDropRate: 0.7 },
  { level: 4, gridWidth: 19, gridHeight: 15, brickCount: 55, chestCount: 20, monsterCount: 10, itemDropRate: 0.7 },
  { level: 5, gridWidth: 19, gridHeight: 15, brickCount: 60, chestCount: 25, monsterCount: 12, itemDropRate: 0.75 },
]

export const COLORS = {
  background: 0x1a1a2e,
  wall: 0x4a4a6a,
  brick: 0x8b6914,
  chest: 0xd4af37,
  ground: 0x2d5a27,
  player: 0x3498db,
  bomb: 0x2c3e50,
  explosion: 0xe74c3c,
  monsterBall: 0xe67e22,
  monsterGhost: 0x9b59b6,
  itemBomb: 0xff6b6b,
  itemFire: 0xff4757,
  itemSpeed: 0x7bed9f,
  itemLife: 0xff6b81,
}

export const KEY_CODES = {
  ArrowUp: 'ArrowUp',
  ArrowDown: 'ArrowDown',
  ArrowLeft: 'ArrowLeft',
  ArrowRight: 'ArrowRight',
  Space: 'Space',
  Escape: 'Escape',
}
