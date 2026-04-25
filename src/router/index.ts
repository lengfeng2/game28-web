import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'
import StartPage from '../views/StartPage.vue'
import GamePage from '../views/GamePage.vue'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'Start',
    component: StartPage,
  },
  {
    path: '/game',
    name: 'Game',
    component: GamePage,
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router
