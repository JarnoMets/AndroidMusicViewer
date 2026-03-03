<template>
  <div class="player-bar safe-area-bottom" v-if="musicStore.currentTrack">
    <!-- Progress bar -->
    <div class="progress-bar" @click="seek">
      <div class="progress-fill" :style="{ width: progressPercent + '%' }"></div>
    </div>

    <div class="player-content">
      <!-- Track Info -->
      <div class="player-info">
        <span class="player-title">{{ musicStore.currentTrack.title }}</span>
        <span class="player-artist">{{ musicStore.currentTrack.artist || 'Unknown Artist' }}</span>
      </div>

      <!-- Controls -->
      <div class="player-controls">
        <button class="control-btn" @click="musicStore.playPrev" title="Previous">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
            <path d="M6 6h2v12H6V6zm3.5 6 8.5 6V6l-8.5 6z"/>
          </svg>
        </button>

        <button class="control-btn play-btn" @click="togglePlay" :title="musicStore.isPlaying ? 'Pause' : 'Play'">
          <svg v-if="musicStore.isPlaying" viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
            <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z"/>
          </svg>
          <svg v-else viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
            <path d="M8 5v14l11-7z"/>
          </svg>
        </button>

        <button class="control-btn" @click="musicStore.playNext" title="Next">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
            <path d="M16 18h2V6h-2v12zM6 18l8.5-6L6 6v12z"/>
          </svg>
        </button>
      </div>

      <!-- Time -->
      <div class="player-time">
        {{ formatTime(musicStore.currentTime) }} / {{ formatTime(musicStore.duration) }}
      </div>
    </div>

    <!-- Hidden Audio Element -->
    <audio
      ref="audioRef"
      :src="audioSrc"
      @timeupdate="onTimeUpdate"
      @loadedmetadata="onLoaded"
      @ended="onEnded"
      @error="onError"
    ></audio>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, computed, nextTick } from 'vue'
import { useMusicStore } from '@/stores/music'
import * as api from '@/api'

const musicStore = useMusicStore()
const audioRef = ref<HTMLAudioElement | null>(null)
const audioSrc = ref('')

const progressPercent = computed(() => {
  if (musicStore.duration <= 0) return 0
  return (musicStore.currentTime / musicStore.duration) * 100
})

watch(() => musicStore.currentTrack, async (track) => {
  if (track) {
    try {
      audioSrc.value = await api.getStreamUrl(track.id)
      await nextTick()
      if (audioRef.value) {
        audioRef.value.load()
        audioRef.value.play().catch(() => {})
      }
    } catch (e) {
      console.error('Failed to get stream URL:', e)
    }
  }
}, { immediate: true })

watch(() => musicStore.isPlaying, (playing) => {
  if (!audioRef.value) return
  if (playing) {
    audioRef.value.play().catch(() => {})
  } else {
    audioRef.value.pause()
  }
})

function togglePlay() {
  musicStore.togglePlayPause()
}

function onTimeUpdate() {
  if (audioRef.value) {
    musicStore.currentTime = audioRef.value.currentTime
  }
}

function onLoaded() {
  if (audioRef.value) {
    musicStore.duration = audioRef.value.duration
  }
}

function onEnded() {
  musicStore.playNext()
}

function onError() {
  console.error('Audio playback error')
}

function seek(e: MouseEvent) {
  if (!audioRef.value || !musicStore.duration) return
  const rect = (e.currentTarget as HTMLElement).getBoundingClientRect()
  const ratio = (e.clientX - rect.left) / rect.width
  audioRef.value.currentTime = ratio * musicStore.duration
}

function formatTime(seconds: number): string {
  if (!seconds || isNaN(seconds)) return '0:00'
  const m = Math.floor(seconds / 60)
  const s = Math.floor(seconds % 60)
  return `${m}:${s.toString().padStart(2, '0')}`
}
</script>

<style scoped>
.player-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: var(--bg-secondary);
  border-top: 1px solid var(--border-primary);
  z-index: 100;
  box-shadow: 0 -4px 20px rgba(0, 0, 0, 0.3);
}

.progress-bar {
  height: 3px;
  background: var(--border-primary);
  cursor: pointer;
  position: relative;
}

.progress-fill {
  height: 100%;
  background: var(--accent);
  transition: width 0.1s linear;
  border-radius: 0 2px 2px 0;
}

.player-content {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.625rem 1rem;
  min-height: calc(var(--player-height) - 3px);
}

.player-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
}

.player-title {
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.player-artist {
  font-size: 0.75rem;
  color: var(--text-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.player-controls {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  flex-shrink: 0;
}

.control-btn {
  background: transparent;
  border: none;
  color: var(--text-secondary);
  padding: 0.5rem;
  border-radius: var(--radius-full);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.15s;
}

.control-btn:hover {
  color: var(--text-primary);
  background: var(--bg-hover);
}

.play-btn {
  color: var(--text-primary);
  background: var(--accent);
  width: 40px;
  height: 40px;
  border-radius: 50%;
}

.play-btn:hover {
  background: var(--accent-hover);
  color: white;
}

.play-btn svg {
  color: white;
}

.player-time {
  font-size: 0.6875rem;
  color: var(--text-muted);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  flex-shrink: 0;
  min-width: 70px;
  text-align: right;
}

/* Responsive - larger screens get more spacing */
@media (min-width: 600px) {
  .player-content {
    padding: 0.625rem 1.5rem;
  }
  
  .player-controls {
    gap: 0.5rem;
  }
}

/* Compact mode for very small screens */
@media (max-width: 360px) {
  .player-time {
    display: none;
  }
  
  .player-content {
    gap: 0.5rem;
    padding: 0.5rem 0.75rem;
  }
}
</style>
