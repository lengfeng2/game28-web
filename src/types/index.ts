export enum TileType {
  EMPTY = 0,
  WALL = 1,
  BRICK = 2,
  CHEST = 3,
}

export enum ItemType {
  BOMB_COUNT = 'bomb_count',
  FIRE_RANGE = 'fire_range',
  SPEED = 'speed',
  LIFE = 'life',
}

export enum Direction {
  NONE = 0,
  UP = 1,
  DOWN = 2,
  LEFT = 3,
  RIGHT = 4,
}

export enum GameState {
  MENU = 'menu',
  PLAYING = 'playing',
  PAUSED = 'paused',
  WIN = 'win',
  GAMEOVER = 'gameover',
}

export enum MonsterType {
  BALL = 'ball',
  GHOST = 'ghost',
}

export interface Position {
  x: number
  y: number
}

export interface Tile {
  type: TileType
  hasItem?: boolean
  itemType?: ItemType
  isDestroyed?: boolean
}

export interface Player {
  gridX: number
  gridY: number
  pixelX: number
  pixelY: number
  direction: Direction
  isMoving: boolean
  speed: number
  bombCount: number
  maxBombs: number
  fireRange: number
  lives: number
  isInvincible: boolean
  invincibleTimer: number
}

export interface Bomb {
  id: number
  gridX: number
  gridY: number
  timer: number
  fireRange: number
  owner: string
  isRemote: boolean
}

export interface Explosion {
  id: number
  gridX: number
  gridY: number
  timer: number
  direction: Direction
  isCenter: boolean
}

export interface Monster {
  id: number
  gridX: number
  gridY: number
  pixelX: number
  pixelY: number
  direction: Direction
  type: MonsterType
  speed: number
  isDead: boolean
}

export interface Item {
  id: number
  gridX: number
  gridY: number
  type: ItemType
}

export interface LevelConfig {
  level: number
  gridWidth: number
  gridHeight: number
  brickCount: number
  chestCount: number
  monsterCount: number
  itemDropRate: number
}

export interface GameConfig {
  tileSize: number
  bombTimer: number
  explosionDuration: number
  playerBaseSpeed: number
  playerBaseBombs: number
  playerBaseFireRange: number
  playerBaseLives: number
  invincibleDuration: number
}
