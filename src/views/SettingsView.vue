<template>
  <div class="detail-layout">
    <!-- Header -->
    <header class="detail-header safe-area-top">
      <button class="back-btn" @click="$router.back()">
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="m15 18-6-6 6-6"/>
        </svg>
      </button>
      <h1 class="header-title">Settings</h1>
    </header>

    <!-- Content -->
    <main class="settings-content">
      <!-- Account Section -->
      <section class="settings-section">
        <h2 class="section-title">Account</h2>
        <div class="settings-card">
          <div class="user-info" v-if="authStore.user">
            <div class="user-avatar">
              <img v-if="authStore.user.avatar_url" :src="authStore.user.avatar_url" :alt="authStore.user.name" />
              <span v-else>{{ authStore.user.name?.charAt(0)?.toUpperCase() || '?' }}</span>
            </div>
            <div class="user-details">
              <span class="user-name">{{ authStore.user.name }}</span>
              <span class="user-email">{{ authStore.user.email }}</span>
            </div>
          </div>
        </div>
      </section>

      <!-- Sign Out -->
      <section class="settings-section">
        <button class="sign-out-btn" @click="handleSignOut">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
            <polyline points="16 17 21 12 16 7"/>
            <line x1="21" y1="12" x2="9" y2="12"/>
          </svg>
          Sign Out
        </button>
      </section>
    </main>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const authStore = useAuthStore()

function handleSignOut() {
  authStore.logout()
  router.push('/login')
}
</script>

<style scoped>
.detail-layout {
  display: flex;
  flex-direction: column;
  height: 100vh;
  height: 100dvh;
}

.detail-header {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1rem;
  background: var(--bg-secondary);
  border-bottom: 1px solid var(--border-primary);
}

.back-btn {
  background: transparent;
  border: none;
  color: var(--text-secondary);
  padding: 0.5rem;
  border-radius: var(--radius-md);
  display: flex;
}

.back-btn:hover {
  color: var(--text-primary);
  background: var(--bg-hover);
}

.header-title {
  font-size: 1.125rem;
  font-weight: 700;
}

.settings-content {
  flex: 1;
  overflow-y: auto;
  padding: 1rem;
  -webkit-overflow-scrolling: touch;
}

.settings-section {
  margin-bottom: 1.5rem;
}

.section-title {
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin-bottom: 0.5rem;
  padding-left: 0.25rem;
}

.settings-card {
  background: var(--bg-secondary);
  border: 1px solid var(--border-primary);
  border-radius: var(--radius-lg);
  overflow: hidden;
}

/* User Info */
.user-info {
  display: flex;
  align-items: center;
  gap: 0.875rem;
  padding: 1rem;
}

.user-avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--accent), #a78bfa);
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 1.25rem;
  color: white;
  overflow: hidden;
  flex-shrink: 0;
}

.user-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.user-details {
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
  min-width: 0;
}

.user-name {
  font-weight: 600;
  color: var(--text-primary);
}

.user-email {
  font-size: 0.8125rem;
  color: var(--text-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* Setting Items */
.setting-item {
  padding: 0.875rem 1rem;
}

.setting-label {
  display: block;
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--text-secondary);
  margin-bottom: 0.5rem;
}

.setting-input {
  width: 100%;
  padding: 0.625rem 0.75rem;
  background: var(--bg-tertiary);
  border: 1px solid var(--border-primary);
  border-radius: var(--radius-md);
  color: var(--text-primary);
  font-size: 0.875rem;
}

.setting-input:focus {
  outline: none;
  border-color: var(--accent);
}

/* About */
.about-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.75rem 1rem;
  border-bottom: 1px solid var(--border-primary);
}

.about-row:last-child {
  border-bottom: none;
}

.about-label {
  color: var(--text-secondary);
  font-size: 0.875rem;
}

.about-value {
  color: var(--text-primary);
  font-size: 0.875rem;
  font-weight: 500;
}

/* Sign Out */
.sign-out-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  width: 100%;
  padding: 0.875rem;
  background: transparent;
  border: 1px solid var(--danger);
  color: var(--danger);
  border-radius: var(--radius-lg);
  font-weight: 600;
  font-size: 0.9375rem;
  cursor: pointer;
  transition: all 0.2s;
}

.sign-out-btn:hover {
  background: rgba(239, 68, 68, 0.1);
}

@media (min-width: 600px) {
  .settings-content {
    max-width: 480px;
    margin: 0 auto;
    padding: 1.5rem;
  }
}
</style>
