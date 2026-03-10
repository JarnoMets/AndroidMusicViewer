<template>
  <div class="queue-panel">
    <div class="queue-header">
      <div class="queue-title">
        DJ Queue ({{ djStore.autoPlayPlaylist.length }} tracks)
      </div>
      <div class="queue-actions">
        <button class="btn-clear" @click="djStore.clearPendingQueue">Clear Pending</button>
        <button class="btn-close" @click="emit('close')">X</button>
      </div>
    </div>

    <div class="queue-list">
      <div v-if="djStore.autoPlayPlaylist.length === 0" class="queue-empty">
        Queue is empty. Add tracks from browser.
      </div>
      
      <div
        v-for="(track, index) in djStore.autoPlayPlaylist"
        :key="track.id + index"
        class="queue-item"
        :class="{
          'played': index < djStore.autoPlayIndex,
          'active': index === djStore.autoPlayIndex && djStore.autoPlay,
          'loaded': isTrackLoaded(track.id)
        }"
      >
        <div class="item-index">{{ index + 1 }}</div>
        <div class="item-main">
          <div class="item-title">{{ track.title }}</div>
          <div class="item-artist">{{ track.artist || 'Unknown' }}</div>
        </div>
        <div class="item-meta">
          <span v-if="track.bpm" class="item-bpm">{{ Math.round(track.bpm) }}</span>
          <span class="item-duration">{{ formatTime(track.duration ? track.duration / 1000 : 0) }}</span>
        </div>
        <div class="item-actions">
          <button class="btn-remove" @click="djStore.removeFromQueue(index)">-</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useDjStore } from '@/stores/dj'
import { formatTime } from '@/api/audioHelpers'

const emit = defineEmits<{
  close: []
}>()

const djStore = useDjStore()

const isTrackLoaded = (trackId: string): boolean => {
  return djStore.decks.some(d => d.track?.id === trackId)
}
</script>

<style scoped>
.queue-panel {
  position: absolute;
  top: 10px;
  right: 10px;
  bottom: 0px; 
  width: 320px;
  background: rgba(10, 10, 20, 0.95);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255,255,255,0.1);
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  z-index: 4500;
  box-shadow: 0 10px 40px rgba(0,0,0,0.8);
}

.queue-header {
  padding: 12px 16px;
  border-bottom: 1px solid rgba(255,255,255,0.1);
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: rgba(255,255,255,0.03);
  border-radius: 12px 12px 0 0;
}

.queue-title {
  font-size: 13px;
  font-weight: 700;
  color: #fff;
}

.queue-actions {
  display: flex;
  gap: 10px;
  align-items: center;
}

.btn-clear {
  background: rgba(239, 68, 68, 0.1);
  border: 1px solid rgba(239, 68, 68, 0.3);
  color: #ef4444;
  font-size: 10px;
  padding: 4px 8px;
  border-radius: 4px;
  cursor: pointer;
  font-weight: 700;
}

.btn-close {
  background: none;
  border: none;
  color: #aaa;
  cursor: pointer;
  font-weight: bold;
}

.queue-list {
  flex: 1;
  overflow-y: auto;
  padding: 8px;
}

.queue-empty {
  padding: 40px 20px;
  text-align: center;
  color: #555;
  font-size: 12px;
}

.queue-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 10px;
  border-bottom: 1px solid rgba(255,255,255,0.03);
  border-radius: 6px;
  margin-bottom: 2px;
}

.queue-item.played { opacity: 0.35; filter: grayscale(1); }
.queue-item.active { background: rgba(59, 130, 246, 0.15); border: 1px solid rgba(59, 130, 246, 0.3); }
.queue-item.active .item-index { color: #3b82f6; }
.queue-item.loaded { border-left: 2px solid #3b82f6; }

.item-index {
  font-size: 10px;
  font-weight: 800;
  color: #444;
  width: 14px;
}

.item-main {
  flex: 1;
  min-width: 0;
}

.item-title {
  font-size: 11px;
  font-weight: 700;
  color: #eee;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.item-artist {
  font-size: 9px;
  color: #888;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.item-meta {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 2px;
}

.item-bpm {
  font-size: 9px;
  font-weight: 800;
  color: #3b82f6;
  font-family: monospace;
}

.item-duration {
  font-size: 9px;
  color: #555;
  font-family: monospace;
}

.item-actions {
  display: flex;
  margin-left: 4px;
}

.btn-remove {
  background: rgba(255,255,255,0.05);
  border: 1px solid rgba(255,255,255,0.1);
  color: #888;
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  cursor: pointer;
  font-size: 12px;
}

.btn-remove:hover {
  background: rgba(239, 68, 68, 0.2);
  border-color: #ef4444;
  color: white;
}
</style>