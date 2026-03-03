
<template>
  <div class="decks-view detail-layout safe-area-top safe-area-bottom">
    <header class="detail-header">
      <button class="menu-btn" @click="$emit('toggle-menu')">
        <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2">
          <line x1="3" y1="12" x2="21" y2="12"></line>
          <line x1="3" y1="6" x2="21" y2="6"></line>
          <line x1="3" y1="18" x2="21" y2="18"></line>
        </svg>
      </button>
      <h1 class="header-title">DJ Decks</h1>
      <button v-if="!store.autoPlay" class="load-btn" @click="toggleAutoplay">START AUTO</button>
      <button v-else class="load-btn danger" @click="toggleAutoplay">STOP AUTO</button>
      <div v-if="store.autoPlay" class="autoplay-badge">AUTOPLAY</div>
    </header>
    
    <main class="decks-content">
      <!-- Portrait Warning -->
      <div v-if="!isLandscape" class="portrait-warning">
        <svg viewBox="0 0 24 24" width="48" height="48" fill="none" stroke="currentColor" stroke-width="1.5">
          <rect x="5" y="2" width="14" height="20" rx="2" ry="2"></rect>
          <line x1="12" y1="18" x2="12" y2="18.01"></line>
          <path d="M17 2l3 3-3 3M7 22l-3-3 3-3"></path>
        </svg>
        <h2>Landscape Recommended</h2>
        <p>Please rotate your device for the full DJ Mixer experience.</p>
        <button class="load-btn" @click="isLandscape = true">OVERRIDE</button>
      </div>

      <div v-else class="decks-layout-container">
        <!-- Decks Grid -->
        <div class="decks-grid">
          <div v-for="id in ([1, 2, 3, 4] as const)" :key="id" class="deck-unit" :class="{ 'is-playing': store.getDeck(id).playState === 'playing' }">
            <div class="deck-header">
              <div class="deck-id">DECK {{ id }}</div>
              <div class="track-info" v-if="store.getDeck(id).track">
                <div class="track-title">{{ store.getDeck(id).track?.title }}</div>
                <div class="track-meta">{{ store.getDeck(id).track?.artist }} | {{ store.getDeck(id).track?.bpm }} BPM</div>
              </div>
              <button class="load-btn" @click="openLoadModal(id)">LOAD</button>
            </div>

            <div class="deck-body" v-if="store.getDeck(id).track">
              <div class="time-display">
                <span class="current-time">{{ formatTime(store.getDeck(id).currentTime) }}</span>
                <span class="duration">/ {{ formatTime(store.getDeck(id).duration) }}</span>
              </div>

              <div class="main-controls">
                <button class="cue-btn" @click="engine.pause(id); engine.seekTo(id, 0)">CUE</button>
                <button class="play-btn" @click="engine.togglePlay(id)">
                  <svg v-if="store.getDeck(id).playState !== 'playing'" viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
                  <svg v-else viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect></svg>
                </button>
              </div>

              <div class="tempo-slider-container">
                <div class="tempo-label">TEMPO: {{ store.getDeck(id).tempoPercent.toFixed(2) }}%</div>
                <input 
                  type="range" 
                  min="-16" 
                  max="16" 
                  step="0.01" 
                  class="tempo-slider"
                  :value="store.getDeck(id).tempoPercent"
                  @input="engine.updateTempo(id, parseFloat(($event.target as HTMLInputElement).value))"
                />
              </div>
            </div>
            <div class="deck-empty" v-else>
              <p>Deck Empty</p>
            </div>
          </div>
        </div>

        <!-- Central Mixer -->
        <div class="mixer-unit">
          <div class="mixer-channels">
            <div v-for="id in ([1, 2, 3, 4] as const)" :key="id" class="mixer-ch">
              <div class="knob-group">
                <div class="knob-label">GAIN</div>
                <div class="knob-placeholder"></div>
              </div>
              <div class="knob-group">
                <div class="knob-label">HI</div>
                <div class="knob-placeholder"></div>
              </div>
              <div class="knob-group">
                <div class="knob-label">MID</div>
                <div class="knob-placeholder"></div>
              </div>
              <div class="knob-group">
                <div class="knob-label">LOW</div>
                <div class="knob-placeholder"></div>
              </div>
              <div class="knob-group">
                <div class="knob-label">FILTER</div>
                <div class="knob-placeholder"></div>
              </div>
              <button class="cue-headphone-btn">
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M3 18v-6a9 9 0 0 1 18 0v6"></path>
                  <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"></path>
                </svg>
              </button>
              <div class="fader-track">
                <div class="meter-container">
                  <div class="meter-bar" :style="{ height: (store.getChannel(id).peakLevel * 100) + '%' }"></div>
                </div>
                <input 
                  type="range" 
                  min="0" 
                  max="1" 
                  step="0.01" 
                  orient="vertical"
                  class="volume-fader"
                  :value="store.getChannel(id).volume"
                  @input="engine.updateChannelVolume(id, parseFloat(($event.target as HTMLInputElement).value))"
                />
              </div>
              <div class="ch-assign">
                <button :class="{ active: id % 2 !== 0 }">A</button>
                <button :class="{ active: id % 2 === 0 }">B</button>
              </div>
            </div>
          </div>
          <div class="mixer-footer">
            <div class="master-meter-section">
              <!-- Placeholder for master section -->
            </div>
            <div class="crossfader-container">
              <input 
                type="range" 
                min="0" 
                max="1" 
                step="0.01" 
                class="crossfader"
                :value="store.mixer.crossfader"
                @input="store.mixer.crossfader = parseFloat(($event.target as HTMLInputElement).value)"
              />
            </div>
          </div>
        </div>
      </div>
    </main>

    <!-- Track Selection Overlay -->
    <div v-if="showLoadModal" class="modal-overlay" @click.self="showLoadModal = false">
      <div class="modal-content">
        <div class="modal-header">
          <h3>Load Deck {{ loadTargetDeck }}</h3>
          <button class="close-btn" @click="showLoadModal = false">✕</button>
        </div>
        <div class="modal-body">
          <input type="text" v-model="searchQuery" placeholder="Search tracks..." class="search-input" />
          <div class="track-list">
            <div v-for="track in filteredTracks" :key="track.id" class="track-item" @click="loadTrack(track)">
              <div class="item-title">{{ track.title }}</div>
              <div class="item-artist">{{ track.artist }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useDjStore } from '../stores/dj'
import { useDjAudioEngine } from '../composables/useDjAudioEngine'
import { useDjAutomation } from '../composables/useDjAutomation'
import * as api from '../api'
import type { DeckId, MusicFile } from '../types'

defineEmits(['toggle-menu'])

const store = useDjStore()
const engine = useDjAudioEngine()
const { startAutoplay, stopAutoplay } = useDjAutomation()

const isLandscape = ref(window.innerWidth > window.innerHeight)

const handleResize = () => {
  isLandscape.value = window.innerWidth > window.innerHeight
}

const toggleAutoplay = () => {
  if (store.autoPlay) stopAutoplay()
  else startAutoplay()
}

const showLoadModal = ref(false)
const loadTargetDeck = ref<DeckId>(1)
const tracks = ref<MusicFile[]>([])
const searchQuery = ref('')

const filteredTracks = computed(() => {
  if (!searchQuery.value) return tracks.value
  const q = searchQuery.value.toLowerCase()
  return tracks.value.filter(t => 
    t.title.toLowerCase().includes(q) || 
    (t.artist && t.artist.toLowerCase().includes(q))
  )
})

const openLoadModal = async (deckId: DeckId) => {
  loadTargetDeck.value = deckId
  if (tracks.value.length === 0) {
    tracks.value = await api.getMusicFiles({ limit: 100 })
  }
  showLoadModal.value = true
}

const loadTrack = (track: MusicFile) => {
  engine.loadTrackToDeck(loadTargetDeck.value, track)
  showLoadModal.value = false
}

const formatTime = (seconds: number) => {
  const m = Math.floor(seconds / 60)
  const s = Math.floor(seconds % 60)
  return `${m}:${s.toString().padStart(2, '0')}`
}

onMounted(() => {
  engine.init()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
})

</script>

<style scoped>
.detail-layout {
  display: flex;
  flex-direction: column;
  height: 100vh;
  height: 100dvh;
  background: #000;
  color: #fff;
}

.detail-header {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.75rem 1rem;
  background: #111;
  border-bottom: 1px solid #222;
}

.autoplay-badge {
  margin-left: auto;
  background: #4f46e5;
  color: #fff;
  font-size: 0.7rem;
  font-weight: 800;
  padding: 2px 6px;
  border-radius: 4px;
  letter-spacing: 0.05em;
}

.decks-content {
  flex: 1;
  padding: 10px;
  overflow-y: hidden; /* Important for landscape */
  display: flex;
}

.portrait-warning {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 40px;
}

.portrait-warning h2 {
  margin: 20px 0 10px;
  font-size: 1.5rem;
}

.portrait-warning p {
  color: #888;
  margin-bottom: 30px;
}

.decks-layout-container {
  flex: 1;
  display: grid;
  grid-template-columns: 1fr 180px 1fr;
  grid-template-rows: 1fr 1fr;
  gap: 12px;
  height: 100%;
}

.decks-grid {
  display: contents; /* Let units flow into the parent grid */
}

/* Arrange decks around the central mixer */
.deck-unit:nth-child(1) { grid-column: 1; grid-row: 1; }
.deck-unit:nth-child(2) { grid-column: 3; grid-row: 1; }
.deck-unit:nth-child(3) { grid-column: 1; grid-row: 2; }
.deck-unit:nth-child(4) { grid-column: 3; grid-row: 2; }

.mixer-unit {
  grid-column: 2;
  grid-row: 1 / span 2;
  background: #111b27; /* Darker blue-ish tint like screenshot */
  border: 1px solid #1e293b;
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  padding: 10px;
  gap: 8px;
  box-shadow: inset 0 0 20px rgba(0,0,0,0.5);
}

.mixer-channels {
  flex: 1;
  display: flex;
  gap: 4px;
}

.mixer-ch {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  border-right: 1px solid rgba(255,255,255,0.05);
}

.mixer-ch:last-child { border-right: none; }

.knob-group {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
}

.knob-label {
  font-size: 0.5rem;
  font-weight: 800;
  color: #64748b;
  text-transform: uppercase;
}

.knob-placeholder {
  width: 18px;
  height: 18px;
  background: radial-gradient(circle at center, #334155 30%, #1e293b 100%);
  border-radius: 50%;
  border: 1px solid #0f172a;
  position: relative;
}

.knob-placeholder::after {
  content: '';
  position: absolute;
  top: 2px;
  left: 50%;
  width: 2px;
  height: 4px;
  background: #3b82f6;
  transform: translateX(-50%);
}

.cue-headphone-btn {
  background: transparent;
  border: 1px solid #2d3748;
  color: #4a5568;
  padding: 4px;
  border-radius: 4px;
  margin: 4px 0;
}

.cue-headphone-btn.active {
  background: #2b6cb0;
  color: #fff;
  border-color: #3182ce;
}

.fader-track {
  flex: 1;
  display: flex;
  align-items: stretch;
  gap: 4px;
  width: 100%;
  padding: 4px 0;
}

.meter-container {
  width: 3px;
  background: #0f172a;
  border-radius: 1px;
  overflow: hidden;
  position: relative;
  height: 100%;
}

.meter-bar {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: linear-gradient(to top, #3b82f6 0%, #06b6d4 100%);
  transition: height 0.05s linear;
}

.volume-fader {
  flex: 1;
  appearance: none;
  width: 14px;
  background: #0f172a;
  border-radius: 2px;
  margin: 0;
  -webkit-appearance: slider-vertical;
}

.ch-assign {
  display: flex;
  gap: 2px;
  background: #0f172a;
  padding: 2px;
  border-radius: 4px;
  font-size: 0.5rem;
  font-weight: 900;
}

.ch-assign button {
  background: transparent;
  border: none;
  color: #475569;
  padding: 1px 3px;
  border-radius: 2px;
}

.ch-assign button.active {
  background: #1e293b;
  color: #cbd5e1;
}

.mixer-footer {
  height: 80px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  border-top: 1px solid #1e293b;
  padding-top: 8px;
}

.crossfader-container {
  height: 24px;
  display: flex;
  align-items: center;
  padding: 4px 10px;
  background: #0f172a;
  border-radius: 6px;
}

.crossfader {
  flex: 1;
  height: 14px;
  appearance: none;
  background: transparent;
}

.crossfader::-webkit-slider-thumb {
  appearance: none;
  width: 24px;
  height: 18px;
  background: #334155;
  border: 1px solid #475569;
  border-radius: 3px;
  cursor: pointer;
}

.master-meter-section {
  display: flex;
  justify-content: center;
  gap: 12px;
}

.deck-unit {
  background: #0d1117; /* Darker like GitHub/Screenshot */
  border: 1px solid #1e293b;
  border-radius: 8px;
  padding: 6px;
  display: flex;
  flex-direction: column;
  transition: border-color 0.2s;
  overflow: hidden;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
}

.deck-unit.is-playing {
  border-color: #4f46e5;
}

.deck-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.deck-id {
  font-size: 0.65rem;
  font-weight: 900;
  color: #666;
  background: #000;
  padding: 2px 6px;
  border-radius: 4px;
}

.track-info {
  flex: 1;
  min-width: 0;
}

.track-title {
  font-weight: 700;
  font-size: 0.9rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.track-meta {
  font-size: 0.7rem;
  color: #888;
}

.load-btn {
  background: #333;
  color: #fff;
  border: none;
  font-size: 0.7rem;
  padding: 4px 8px;
  border-radius: 4px;
  font-weight: 700;
}

.time-display {
  font-family: monospace;
  font-size: 1.1rem; /* Slightly smaller for landscape */
  margin-bottom: 8px;
  text-align: center;
}

.duration {
  font-size: 0.8rem;
  color: #666;
}

.main-controls {
  display: flex;
  justify-content: center;
  gap: 12px;
  margin-bottom: 12px;
}

.play-btn {
  width: 44px;
  height: 44px;
  border-radius: 22px;
  background: #4f46e5;
  color: #fff;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
}

.cue-btn {
  width: 44px;
  height: 44px;
  border-radius: 10px;
  background: #333;
  color: #fff;
  border: none;
  font-weight: 900;
  font-size: 0.7rem;
}

.tempo-slider-container {
  padding: 0 10px;
}

.tempo-label {
  font-size: 0.7rem;
  color: #888;
  margin-bottom: 4px;
  text-align: center;
}

.tempo-slider {
  width: 100%;
  height: 4px;
  background: #333;
  appearance: none;
  border-radius: 2px;
}

.tempo-slider::-webkit-slider-thumb {
  appearance: none;
  width: 16px;
  height: 16px;
  background: #fff;
  border-radius: 8px;
  cursor: pointer;
}

.deck-empty {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #444;
  font-style: italic;
  font-size: 0.9rem;
  min-height: 120px;
}

/* Modal Styles */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0,0,0,0.85);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
  padding: 20px;
}

.modal-content {
  background: #1e1e1e;
  width: 100%;
  max-width: 500px;
  max-height: 80vh;
  border-radius: 16px;
  display: flex;
  flex-direction: column;
}

.modal-header {
  padding: 16px;
  border-bottom: 1px solid #222;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.modal-body {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
}

.search-input {
  width: 100%;
  background: #000;
  border: 1px solid #333;
  color: #fff;
  padding: 10px;
  border-radius: 8px;
  margin-bottom: 12px;
}

.track-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.track-item {
  padding: 12px;
  background: #252525;
  border-radius: 8px;
}

.item-title {
  font-weight: 700;
  font-size: 0.9rem;
}

.item-artist {
  font-size: 0.75rem;
  color: #888;
}

.close-btn {
  background: none;
  border: none;
  color: #888;
  font-size: 1.25rem;
}
</style>
