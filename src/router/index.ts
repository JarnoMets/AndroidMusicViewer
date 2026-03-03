import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const routes: RouteRecordRaw[] = [
  { path: '/', redirect: '/library' },
  { 
    path: '/login', 
    name: 'login', 
    component: () => import('@/views/LoginView.vue'), 
    meta: { guest: true } 
  },
  { 
    path: '/library', 
    name: 'library', 
    component: () => import('@/views/LibraryView.vue'), 
    meta: { requiresAuth: true } 
  },
  { 
    path: '/playlist/:id', 
    name: 'playlist', 
    component: () => import('@/views/PlaylistView.vue'), 
    meta: { requiresAuth: true } 
  },
  { 
    path: '/artist/:name', 
    name: 'artist', 
    component: () => import('@/views/ArtistView.vue'), 
    meta: { requiresAuth: true } 
  },
  { 
    path: '/settings', 
    name: 'settings', 
    component: () => import('@/views/SettingsView.vue'), 
    meta: { requiresAuth: true } 
  },
  { 
    path: '/decks', 
    name: 'decks', 
    component: () => import('@/views/DecksView.vue'), 
    meta: { requiresAuth: true } 
  },
]

const router = createRouter({ history: createWebHistory(), routes })

router.beforeEach((to, _from, next) => {
  const authStore = useAuthStore()
  if (to.meta.requiresAuth && !authStore.isAuthenticated) next('/login')
  else if (to.meta.guest && authStore.isAuthenticated) next('/library')
  else next()
})

export default router
