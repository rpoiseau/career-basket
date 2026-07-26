import { createRouter, createWebHashHistory } from 'vue-router'
import Home from './views/Home.vue'

export const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', name: 'home', component: Home },
    { path: '/create', name: 'create', component: () => import('./views/Create.vue') },
    { path: '/season', name: 'season', component: () => import('./views/Season.vue') },
    { path: '/pantheon', name: 'pantheon', component: () => import('./views/Pantheon.vue') },
    { path: '/end', name: 'end', component: () => import('./views/CareerEnd.vue') },
  ],
})
