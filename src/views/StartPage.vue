<template>
  <div class="start-page">
    <div class="start-container">
      <h1 class="title">💣 经典炸弹人</h1>
      <p class="subtitle">Bomberman</p>

      <div class="instructions">
        <h3>游戏说明</h3>
        <div class="instruction-item">
          <span class="key">↑↓←→</span>
          <span>移动角色</span>
        </div>
        <div class="instruction-item">
          <span class="key">空格键</span>
          <span>放置炸弹</span>
        </div>
        <div class="instruction-item">
          <span class="icon">🧱</span>
          <span>炸开砖块获得道具</span>
        </div>
        <div class="instruction-item">
          <span class="icon">📦</span>
          <span>宝箱更可能掉落稀有道具</span>
        </div>
      </div>

      <div class="items-info">
        <h3>道具说明</h3>
        <div class="items-grid">
          <div class="item-info">
            <div class="item-circle bomb-item">B</div>
            <span>炸弹数量+1</span>
          </div>
          <div class="item-info">
            <div class="item-circle fire-item">🔥</div>
            <span>爆炸范围+1</span>
          </div>
          <div class="item-info">
            <div class="item-circle speed-item">⚡</div>
            <span>移动速度+1</span>
          </div>
          <div class="item-info">
            <div class="item-circle life-item">❤️</div>
            <span>生命值+1</span>
          </div>
        </div>
      </div>

      <button class="start-btn" @click="startGame">
        开始游戏
      </button>

      <p class="hint">消灭所有怪物即可通关！</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useGameStore } from '../stores/game'
import { useRouter } from 'vue-router'

const gameStore = useGameStore()
const router = useRouter()

const startGame = () => {
  gameStore.startGame()
  router.push('/game')
}
</script>

<style scoped>
.start-page {
  width: 100vw;
  height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
  font-family: 'Arial', sans-serif;
}

.start-container {
  text-align: center;
  padding: 40px 60px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 20px;
  border: 2px solid rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  max-width: 600px;
}

.title {
  font-size: 48px;
  color: #ffd700;
  margin: 0 0 10px 0;
  text-shadow: 0 0 20px rgba(255, 215, 0, 0.5);
}

.subtitle {
  font-size: 24px;
  color: #e74c3c;
  margin: 0 0 40px 0;
  font-weight: bold;
}

.instructions,
.items-info {
  margin-bottom: 30px;
  text-align: left;
}

.instructions h3,
.items-info h3 {
  color: #3498db;
  margin: 0 0 15px 0;
  font-size: 18px;
}

.instruction-item {
  display: flex;
  align-items: center;
  margin-bottom: 10px;
  color: #ecf0f1;
}

.key {
  display: inline-block;
  padding: 6px 12px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 6px;
  margin-right: 15px;
  font-family: 'Courier New', monospace;
  font-weight: bold;
  min-width: 80px;
  text-align: center;
}

.icon {
  display: inline-block;
  font-size: 24px;
  margin-right: 15px;
  min-width: 30px;
  text-align: center;
}

.items-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 15px;
}

.item-info {
  display: flex;
  flex-direction: column;
  align-items: center;
  color: #ecf0f1;
  font-size: 12px;
}

.item-circle {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
  margin-bottom: 8px;
  font-weight: bold;
  font-size: 14px;
}

.bomb-item {
  background: #ff6b6b;
  color: white;
}

.fire-item {
  background: #ff4757;
  color: white;
  font-size: 18px;
}

.speed-item {
  background: #7bed9f;
  color: white;
  font-size: 18px;
}

.life-item {
  background: #ff6b81;
  color: white;
  font-size: 18px;
}

.start-btn {
  padding: 15px 50px;
  font-size: 24px;
  font-weight: bold;
  color: white;
  background: linear-gradient(135deg, #e74c3c 0%, #c0392b 100%);
  border: none;
  border-radius: 50px;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 5px 20px rgba(231, 76, 60, 0.4);
  margin: 20px 0;
}

.start-btn:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 30px rgba(231, 76, 60, 0.6);
}

.start-btn:active {
  transform: translateY(0);
}

.hint {
  color: #95a5a6;
  margin: 20px 0 0 0;
  font-size: 14px;
}
</style>
