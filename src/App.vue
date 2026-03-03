<template>
  <div class="app">
    <div v-if="authStore.isAuthenticated" 
      class="nav-drawer" 
      :class="{ open: isMenuOpen }"
    >
      <div class="drawer-header safe-area-top">
        <h2 class="drawer-title">Music Server</h2>
        <button class="close-btn" @click="isMenuOpen = false">
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      </div>

      <nav class="drawer-nav">
        <router-link to="/library" class="nav-item" @click="isMenuOpen = false">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
          </svg>
          Library
        </router-link>
        <router-link to="/decks" class="nav-item" @click="isMenuOpen = false">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10"></circle>
            <circle cx="12" cy="12" r="3"></circle>
          </svg>
          Decks
        </router-link>
        <div class="drawer-divider"></div>
        <router-link to="/settings" class="nav-item" @click="isMenuOpen = false">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="3"></circle>
            <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"></path>
          </svg>
          Settings
        </router-link>
      </nav>

      <div class="drawer-footer" v-if="authStore.user">
        <div class="user-info">
          <img v-if="authStore.user.avatar_url" :src="authStore.user.avatar_url" :alt="authStore.user.name" class="user-avatar" />
          <div v-else class="avatar-ph">{{ authStore.user.name?.charAt(0) || '?' }}</div>
          <div class="user-details">
            <span class="user-name">{{ authStore.user.name }}</span>
            <span class="user-email text-muted">{{ authStore.user.email }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Click outside overlay -->
    <div 
      v-if="isMenuOpen" 
      class="drawer-overlay" 
      @click="isMenuOpen = false"
    ></div>

    <div class="main-content" :class="{ 'drawer-open': isMenuOpen }">
      <router-view @toggle-menu="isMenuOpen = !isMenuOpen" />
    </div>

    <!-- Global audio player at bottom -->
    <PlayerBar v-if="musicStore.currentTrack && authStore.isAuthenticated && $route.name !== 'decks'" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useMusicStore } from '@/stores/music'
import { getMe } from '@/api'
import PlayerBar from '@/components/PlayerBar.vue'

// const router = useRouter()
const authStore = useAuthStore()
const musicStore = useMusicStore()
const isMenuOpen = ref(false)

onMounted(async () => {
  if (authStore.token) {
    try {
      // Validate token and get fresh user data
      const user = await getMe()
      authStore.user = user
      localStorage.setItem('music_app_user', JSON.stringify(user))
    } catch (e) {
      // getMe() failure is handled by wrapInvoke in api/index.ts
      // which will logout and redirect to login
      console.error('Failed to validate session:', e)
    }
  }
})
</script>

<style scoped>
.app {
  min-height: 100vh;
  min-height: 100dvh;
  background: var(--bg-primary);
  color: var(--text-primary);
  display: flex;
  flex-direction: column;
  position: relative;
  overflow: hidden;
}

.main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

/* Drawer */
.nav-drawer {
  position: fixed;
  top: 0;
  left: 0;
  bottom: 0;
  width: 280px;
  background: var(--bg-secondary);
  z-index: 1000;
  display: flex;
  flex-direction: column;
  transform: translateX(-100%);
  transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 10px 0 30px rgba(0,0,0,0.5);
}

.nav-drawer.open {
  transform: translateX(0);
}

.drawer-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.5);
  z-index: 999;
  backdrop-filter: blur(2px);
}

.drawer-header {
  padding: 1.5rem 1rem 1rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid var(--border-primary);
}

.drawer-title {
  font-size: 1.25rem;
  font-weight: 800;
  color: var(--accent);
}

.close-btn {
  background: transparent;
  border: none;
  color: var(--text-muted);
  padding: 0.5rem;
}

.drawer-nav {
  padding: 1rem 0;
  flex: 1;
  overflow-y: auto;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.875rem 1rem;
  color: var(--text-secondary);
  text-decoration: none;
  font-weight: 600;
  transition: background 0.2s, color 0.2s;
}

.nav-item:hover {
  background: var(--bg-hover);
  color: var(--text-primary);
}

.nav-item.router-link-active {
  background: var(--accent-light);
  color: var(--accent);
}

.drawer-divider {
  height: 1px;
  background: var(--border-primary);
  margin: 1rem 0;
}

.drawer-footer {
  padding: 1rem;
  border-top: 1px solid var(--border-primary);
  background: var(--bg-tertiary);
}

.user-info {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.user-avatar, .avatar-ph {
  width: 36px;
  height: 36px;
  border-radius: 50%;
}

.avatar-ph {
  background: var(--accent);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
}

.user-details {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.user-name {
  font-size: 0.875rem;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.user-email {
  font-size: 0.75rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
