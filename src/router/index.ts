import { createRouter, createWebHistory } from 'vue-router'
import Intro from '../views/intro.vue'
import Demo from '../views/demo.vue'
import { BASE_PATH } from '../config'

const router = createRouter({
  history: createWebHistory(BASE_PATH),
  routes: [
    {
      path: '/',
      redirect: '/intro'
    },
    {
      path: '/intro',
      name: 'Intro',
      component: Intro
    },
    {
      path: '/demo',
      name: 'Demo',
      component: Demo
    }
  ]
})

export default router 