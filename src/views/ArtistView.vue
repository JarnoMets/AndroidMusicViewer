<template>
  <div class="detail-layout">
    <!-- Header -->
    <header class="detail-header safe-area-top">
      <button class="back-btn" @click="$router.back()">
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="m15 18-6-6 6-6"/>
        </svg>
      </button>
      <div class="header-info">
        <h1 class="header-title">{{ musicStore.currentArtistName }}</h1>
        <span class="header-subtitle">
          {{ musicStore.currentArtistTracks.length }} track{{ musicStore.currentArtistTracks.length !== 1 ? 's' : '' }}
        </span>
      </div>
    </header>

    <!-- Content -->
    <main class="detail-content">
      <div v-if="musicStore.loading" class="loading-state">
        <div class="spinner"></div>
      </div>

      <div v-else class="track-list">
        <!-- Play All Button -->
        <button 
          v-if="musicStore.currentArtistTracks.length > 0"
          class="play-all-btn"
          @click="playAll"
        >
          <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
            <path d="M8 5v14l11-7z"/>
          </svg>
          Play All
        </button>

        <TrackItem
          v-for="(track, index) in musicStore.currentArtistTracks"
          :key="track.id"
          :track="track"
          :index="index + 1"
          :is-playing="musicStore.currentTrack?.id === track.id && musicStore.isPlaying"
          @play="playTrack(track)"
        />
      </div>

      <div v-if="!musicStore.loading && musicStore.currentArtistTracks.length === 0" class="empty-state">
        <p>No tracks found</p>
      </div>

      <div class="bottom-spacer"></div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useMusicStore } from '@/stores/music'
import type { MusicFile } from '@/types'
import TrackItem from '@/components/TrackItem.vue'

const route = useRoute()
const musicStore = useMusicStore()

function playTrack(track: MusicFile) {
  musicStore.playTrack(track, musicStore.currentArtistTracks)
}

function playAll() {
  if (musicStore.currentArtistTracks.length > 0) {
    musicStore.playTrack(musicStore.currentArtistTracks[0], musicStore.currentArtistTracks)
  }
}

onMounted(() => {
  const name = decodeURIComponent(route.params.name as string)
  musicStore.fetchArtistMusic(name)
})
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

.header-info {
  flex: 1;
  min-width: 0;
}

.header-title {
  font-size: 1.125rem;
  font-weight: 700;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.header-subtitle {
  font-size: 0.8125rem;
  color: var(--text-muted);
}

.detail-content {
  flex: 1;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
}

.play-all-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  margin: 1rem;
  padding: 0.75rem;
  background: var(--accent);
  color: white;
  border: none;
  border-radius: var(--radius-lg);
  font-weight: 600;
  font-size: 0.9375rem;
  cursor: pointer;
  transition: background 0.2s;
}

.play-all-btn:hover {
  background: var(--accent-hover);
}

.loading-state {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 4rem 1rem;
}

.empty-state {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 4rem 1rem;
  color: var(--text-muted);
}

.bottom-spacer {
  height: calc(var(--player-height) + var(--safe-bottom) + 1rem);
}
</style>
