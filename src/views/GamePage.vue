<template>
  <div class="game-page">
    <div class="game-container" :style="containerStyle">
      <canvas ref="canvasRef"></canvas>

      <div v-if="gameStore.isWin" class="overlay win-overlay">
        <div class="overlay-content">
          <h2>🎉 恭喜通关！</h2>
          <p>关卡 {{ gameStore.currentLevel }} 完成</p>
          <p class="score-text">得分: {{ gameStore.score }}</p>
          <div class="overlay-buttons">
            <button class="btn primary" @click="nextLevel">
              下一关
            </button>
            <button class="btn secondary" @click="goToMenu">
              返回菜单
            </button>
          </div>
        </div>
      </div>

      <div v-if="gameStore.isGameOver" class="overlay gameover-overlay">
        <div class="overlay-content">
          <h2>💀 游戏结束</h2>
          <p>最终关卡: {{ gameStore.currentLevel }}</p>
          <p class="score-text">最终得分: {{ gameStore.score }}</p>
          <div class="overlay-buttons">
            <button class="btn primary" @click="restartGame">
              重新开始
            </button>
            <button class="btn secondary" @click="goToMenu">
              返回菜单
            </button>
          </div>
        </div>
      </div>

      <div v-if="gameStore.isMenu" class="overlay loading-overlay">
        <div class="overlay-content">
          <h2>加载中...</h2>
          <p>正在准备游戏</p>
        </div>
      </div>
    </div>

    <div class="controls-hint">
      <span class="hint-item">
        <span class="hint-key">↑↓←→</span> 移动
      </span>
      <span class="hint-item">
        <span class="hint-key">空格</span> 放置炸弹
      </span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useGameStore } from '../stores/game'
import { useGameEngine } from '../game/engine'
import { useGameRenderer } from '../game/renderer'
import { GAME_CONFIG } from '../constants'

const canvasRef = ref<HTMLCanvasElement | null>(null)
const gameStore = useGameStore()
const router = useRouter()

const engine = useGameEngine()
const renderer = useGameRenderer()

let isInitialized = false

const containerStyle = computed(() => {
  const config = gameStore.getLevelConfig(gameStore.currentLevel)
  const width = config.gridWidth * GAME_CONFIG.tileSize
  const height = config.gridHeight * GAME_CONFIG.tileSize + 60
  return {
    width: `${width}px`,
    height: `${height}px`,
  }
})

onMounted(async () => {
  if (gameStore.isMenu) {
    gameStore.startGame()
  }

  if (canvasRef.value) {
    await renderer.init(canvasRef.value)
    engine.start()
    isInitialized = true
  }
})

onUnmounted(() => {
  if (isInitialized) {
    engine.stop()
    renderer.destroy()
  }
})

const nextLevel = () => {
  gameStore.nextLevel()
  renderer.refreshMap()
}

const restartGame = () => {
  gameStore.startGame()
  renderer.refreshMap()
}

const goToMenu = () => {
  gameStore.resetGame()
  router.push('/')
}
</script>

<style scoped>
.game-page {
  width: 100vw;
  height: 100vh;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
  font-family: 'Arial', sans-serif;
}

.game-container {
  position: relative;
  border: 4px solid #333355;
  border-radius: 8px;
  box-shadow: 0 0 30px rgba(0, 0, 0, 0.5);
}

canvas {
  display: block;
  border-radius: 4px;
}

.overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  justify-content: center;
  align-items: center;
  background: rgba(0, 0, 0, 0.8);
  backdrop-filter: blur(5px);
  border-radius: 4px;
}

.overlay-content {
  text-align: center;
  padding: 40px 50px;
  background: rgba(30, 30, 50, 0.95);
  border-radius: 16px;
  border: 2px solid rgba(255, 255, 255, 0.1);
}

.win-overlay h2 {
  color: #ffd700;
  font-size: 36px;
  margin: 0 0 15px 0;
}

.gameover-overlay h2 {
  color: #e74c3c;
  font-size: 36px;
  margin: 0 0 15px 0;
}

.loading-overlay h2 {
  color: #3498db;
  font-size: 28px;
  margin: 0 0 15px 0;
}

.overlay-content p {
  color: #bdc3c7;
  font-size: 18px;
  margin: 8px 0;
}

.score-text {
  color: #f1c40f !important;
  font-weight: bold;
  font-size: 20px !important;
  margin: 15px 0 !important;
}

.overlay-buttons {
  display: flex;
  gap: 15px;
  justify-content: center;
  margin-top: 25px;
}

.btn {
  padding: 12px 30px;
  font-size: 16px;
  font-weight: bold;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn.primary {
  color: white;
  background: linear-gradient(135deg, #27ae60 0%, #2ecc71 100%);
}

.btn.primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(46, 204, 113, 0.4);
}

.btn.secondary {
  color: white;
  background: linear-gradient(135deg, #34495e 0%, #2c3e50 100%);
}

.btn.secondary:hover {
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(52, 73, 94, 0.4);
}

.controls-hint {
  margin-top: 20px;
  display: flex;
  gap: 30px;
  color: #95a5a6;
  font-size: 14px;
}

.hint-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.hint-key {
  padding: 4px 10px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 4px;
  font-family: 'Courier New', monospace;
  font-size: 12px;
}
</style>
