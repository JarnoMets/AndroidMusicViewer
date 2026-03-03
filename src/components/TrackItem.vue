<template>
  <div 
    class="track-item" 
    :class="{ playing: isPlaying }"
    @click="handleClick"
    @touchstart="start"
    @touchend="cancel"
    @touchmove="stop"
    @mousedown="start"
    @mouseup="stop"
    @mouseleave="stop"
    @contextmenu.prevent="handleLongClick"
  >
    <!-- Index or Play indicator -->
    <div class="track-number">
      <span v-if="isPlaying" class="playing-indicator">
        <span class="bar"></span>
        <span class="bar"></span>
        <span class="bar"></span>
      </span>
      <span v-else-if="index" class="index">{{ index }}</span>
      <svg v-else class="play-icon" viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
        <path d="M8 5v14l11-7z"/>
      </svg>
    </div>

    <!-- Track Info -->
    <div class="track-info">
      <span class="track-title" :class="{ 'accent-text': isPlaying }">{{ track.title }}</span>
      <span class="track-meta">
        <template v-if="track.artist">{{ track.artist }}</template>
        <template v-if="track.artist && track.album"> · </template>
        <template v-if="track.album">{{ track.album }}</template>
      </span>
    </div>

    <!-- Duration -->
    <span class="track-duration" v-if="track.duration">
      {{ formatDuration(track.duration) }}
    </span>
  </div>
</template>

<script setup lang="ts">
import type { MusicFile } from '@/types'
import { useLongClick } from '@/composables/useLongClick'

const props = defineProps<{
  track: MusicFile
  index?: number
  isPlaying?: boolean
}>()

const emit = defineEmits<{
  play: []
  contextmenu: [event: MouseEvent | TouchEvent, track: MusicFile]
}>()

const { start, stop, cancel } = useLongClick((event) => {
  handleLongClick(event)
})

function handleClick() {
  emit('play')
}

function handleLongClick(event: MouseEvent | TouchEvent) {
  emit('contextmenu', event, props.track)
}

function formatDuration(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000)
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${minutes}:${seconds.toString().padStart(2, '0')}`
}
</script>

<style scoped>
.track-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.625rem 1rem;
  cursor: pointer;
  transition: background 0.15s;
  user-select: none;
  -webkit-tap-highlight-color: transparent;
}

.track-item:hover {
  background: var(--bg-hover);
}

.track-item:active {
  background: var(--bg-active);
}

.track-item.playing {
  background: var(--accent-light);
}

.track-number {
  width: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.index {
  font-size: 0.8125rem;
  color: var(--text-muted);
  font-variant-numeric: tabular-nums;
}

.play-icon {
  color: var(--text-muted);
  opacity: 0;
  transition: opacity 0.15s;
}

.track-item:hover .play-icon {
  opacity: 1;
}

/* Playing indicator (animated bars) */
.playing-indicator {
  display: flex;
  align-items: flex-end;
  gap: 2px;
  height: 14px;
}

.playing-indicator .bar {
  width: 3px;
  background: var(--accent);
  border-radius: 1px;
  animation: equalizer 0.6s ease-in-out infinite alternate;
}

.playing-indicator .bar:nth-child(1) {
  height: 60%;
  animation-delay: 0s;
}

.playing-indicator .bar:nth-child(2) {
  height: 100%;
  animation-delay: 0.2s;
}

.playing-indicator .bar:nth-child(3) {
  height: 40%;
  animation-delay: 0.4s;
}

@keyframes equalizer {
  0% { height: 20%; }
  100% { height: 100%; }
}

.track-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
}

.track-title {
  font-size: 0.9375rem;
  font-weight: 500;
  color: var(--text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.track-title.accent-text {
  color: var(--accent);
}

.track-meta {
  font-size: 0.8125rem;
  color: var(--text-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.track-duration {
  font-size: 0.8125rem;
  color: var(--text-muted);
  font-variant-numeric: tabular-nums;
  flex-shrink: 0;
}

/* Responsive */
@media (min-width: 900px) {
  .track-item {
    padding: 0.625rem 1.5rem;
  }
}
</style>
