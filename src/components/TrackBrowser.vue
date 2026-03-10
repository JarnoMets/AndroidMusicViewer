<template>
  <div class="track-browser">
    <div class="browser-header">
      <div class="browser-source-tabs">
        <button
          v-for="tab in sourceTabs"
          :key="tab.value"
          class="source-tab"
          :class="{ active: source === tab.value }"
          @click="source = tab.value"
        >
          {{ tab.label }}
        </button>
      </div>
    </div>

    <!-- Filters -->
    <div class="browser-filters">
      <div class="search-box">
        <input
          type="text"
          v-model="searchQuery"
          placeholder="Search tracks..."
          class="search-input"
        />
      </div>

      <select v-if="source === 'playlist'" v-model="selectedPlaylistId" class="browser-select">
        <option value="">Select playlist...</option>
        <option v-for="pl in musicStore.playlists" :key="pl.id" :value="pl.id">{{ pl.name }}</option>
      </select>

      <select v-if="source === 'genre'" v-model="selectedGenre" class="browser-select">
        <option value="">All genres...</option>
        <option v-for="g in musicStore.genres" :key="g.name" :value="g.name">{{ g.name }}</option>
      </select>

      <button 
        v-if="tracks.length > 0"
        class="btn-add-autoplay" 
        :class="{ success: showSuccessFeedback }"
        @click="addAllToAutoplay"
      >
        {{ showSuccessFeedback ? 'Added to Queue' : 'Add all to Queue' }}
      </button>
    </div>

    <!-- Track List -->
    <div class="browser-track-list">
      <div v-if="loading" class="browser-loading">Loading...</div>
      <div v-else-if="tracks.length === 0" class="browser-empty">No tracks found</div>

      <div
        v-for="track in tracks"
        :key="track.id"
        class="browser-track"
        :class="{ 'is-loaded': isTrackLoaded(track.id) }"
        @dblclick="handleTrackDoubleClick(track)"
      >
        <div class="track-main">
          <div class="track-name">{{ track.title }}</div>
          <div class="track-meta">
            {{ track.artist || 'Unknown' }}
            <span v-if="track.genre" class="track-genre-badge">{{ track.genre }}</span>
          </div>
        </div>
        <div class="track-stats">
          <span v-if="track.bpm" class="track-bpm">{{ Math.round(track.bpm) }}</span>
          <span v-if="track.initial_key" class="track-key">{{ track.initial_key }}</span>
          <span class="track-duration">{{ formatTime(track.duration ? track.duration / 1000 : 0) }}</span>
        </div>
        <div class="track-load-btns">
          <button class="btn-add-queue" @click="addTrackToQueue(track)" title="Add to Queue">+</button>
          <template v-if="targetDeckId">
            <button class="btn-load-deck" @click="loadToDeck(targetDeckId, track)">Load</button>
          </template>
          <template v-else>
            <button v-for="d in ([1,2,3,4] as const)" :key="d" class="btn-load-deck" @click="loadToDeck(d, track)">{{ d }}</button>
          </template>
        </div>
      </div>

      <button v-if="hasMore" class="btn-load-more" @click="loadMore">Load more...</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted, computed } from 'vue'
import { useDjStore } from '@/stores/dj'
import { useMusicStore } from '@/stores/music'
import { useDjAudioEngine } from '@/composables/useDjAudioEngine'
import { formatTime } from '@/api/audioHelpers'
import type { MusicFile, DeckId, BrowserSource } from '@/types'
import * as api from '@/api'

const props = defineProps<{
  targetDeckId?: DeckId
}>()

const emit = defineEmits<{
  loaded: [track: MusicFile]
}>()

const djStore = useDjStore()
const musicStore = useMusicStore()
const engine = useDjAudioEngine()

const source = computed({
  get: () => djStore.browserState.source,
  set: (val) => djStore.browserState.source = val
})
const searchQuery = computed({
  get: () => djStore.browserState.searchQuery,
  set: (val) => djStore.browserState.searchQuery = val
})
const selectedPlaylistId = computed({
  get: () => djStore.browserState.playlistId || '',
  set: (val) => djStore.browserState.playlistId = val || null
})
const selectedGenre = computed({
  get: () => djStore.browserState.genreFilter,
  set: (val) => djStore.browserState.genreFilter = val
})

const loading = ref(false)
const tracks = ref<MusicFile[]>([])
const hasMore = ref(false)
const page = ref(1)
const limit = 50

const sourceTabs = [
  { value: 'all' as BrowserSource, label: 'All' },
  { value: 'playlist' as BrowserSource, label: 'Playlists' },
  { value: 'genre' as BrowserSource, label: 'Genres' },
]

const fetchTracks = async (reset = true) => {
  if (reset) {
    page.value = 1
    tracks.value = []
  }

  loading.value = true
  try {
    if (source.value === 'playlist' && selectedPlaylistId.value) {
      console.log(`[TrackBrowser] Fetching playlist for browser: ${selectedPlaylistId.value}`);
      const playlist = await api.getPlaylist(selectedPlaylistId.value)
      console.log(`[TrackBrowser] Decks playlist response:`, playlist);
      
      // The server returns tracks in an 'items' field for the playlist object.
      const playlistItems = playlist.items || (playlist as any).tracks || [];
      console.log(`[TrackBrowser] Loaded ${playlistItems.length} tracks into browser.`);
      tracks.value = playlistItems;
      hasMore.value = false
    } else {
      console.log(`[TrackBrowser] Fetching general tracks. Source: ${source.value}, Page: ${page.value}`);
      const result = await api.getMusicFiles({
        limit,
        offset: (page.value - 1) * limit,
        sort: 'title',
        order: 'asc',
        search: searchQuery.value || undefined,
        genre: (source.value === 'genre' && selectedGenre.value) ? selectedGenre.value : undefined,
      })
      if (reset) tracks.value = result
      else tracks.value = [...tracks.value, ...result]
      hasMore.value = result.length === limit
      console.log(`[TrackBrowser] General tracks fetched. New count: ${tracks.value.length}`);
    }
  } catch (e) {
    console.error('[TrackBrowser] Failed to fetch tracks:', e)
  } finally {
    loading.value = false
  }
}

const loadMore = () => {
  page.value++
  fetchTracks(false)
}

let searchTimeout: number | undefined
watch(searchQuery, () => {
  clearTimeout(searchTimeout)
  searchTimeout = window.setTimeout(() => fetchTracks(), 350)
})

watch(source, () => fetchTracks())
watch(selectedPlaylistId, () => { if (source.value === 'playlist') fetchTracks() })
watch(selectedGenre, () => { if (source.value === 'genre') fetchTracks() })

const loadToDeck = (deckId: DeckId, track: MusicFile) => {
  engine.loadTrackToDeck(deckId, track)
  emit('loaded', track)
}

const handleTrackDoubleClick = (track: MusicFile) => {
  if (props.targetDeckId) {
    loadToDeck(props.targetDeckId, track)
    return
  }
  for (const d of djStore.decks) {
    if (d.playState === 'empty') {
      loadToDeck(d.id, track)
      return
    }
  }
  loadToDeck(1, track)
}

const isTrackLoaded = (trackId: string): boolean => {
  return djStore.decks.some(d => d.track?.id === trackId)
}

const showSuccessFeedback = ref(false)
const addAllToAutoplay = () => {
  if (tracks.value.length === 0) return
  djStore.addTracksToQueue(tracks.value)
  showSuccessFeedback.value = true
  setTimeout(() => showSuccessFeedback.value = false, 2000)
}

const addTrackToQueue = (track: MusicFile) => {
  djStore.addToQueue(track)
}

onMounted(() => {
  fetchTracks()
  musicStore.fetchPlaylists()
  musicStore.fetchGenres()
})
</script>

<style scoped>
.track-browser {
  background: #111;
  border: 1px solid #222;
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  height: 100%;
}

.browser-header {
  padding: 8px;
  background: #1a1a1a;
  border-bottom: 1px solid #222;
}

.browser-source-tabs {
  display: flex;
  gap: 4px;
}

.source-tab {
  flex: 1;
  padding: 6px;
  background: #222;
  border: 1px solid #333;
  color: #aaa;
  font-size: 11px;
  font-weight: 700;
  border-radius: 4px;
  cursor: pointer;
}

.source-tab.active {
  background: #3b82f6;
  border-color: #3b82f6;
  color: white;
}

.browser-filters {
  padding: 8px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  background: #151515;
}

.search-input, .browser-select {
  width: 100%;
  background: #000;
  border: 1px solid #333;
  color: #fff;
  padding: 6px 10px;
  border-radius: 4px;
  font-size: 12px;
}

.btn-add-autoplay {
  background: rgba(34, 197, 94, 0.2);
  border: 1px solid rgba(34, 197, 94, 0.4);
  color: #22c55e;
  padding: 6px;
  border-radius: 4px;
  font-size: 11px;
  font-weight: 700;
  cursor: pointer;
}

.btn-add-autoplay.success {
  background: #22c55e;
  color: white;
}

.browser-track-list {
  flex: 1;
  overflow-y: auto;
  padding: 4px;
}

.browser-track {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px;
  border-bottom: 1px solid #1a1a1a;
}

.browser-track.is-loaded {
  background: rgba(59, 130, 246, 0.1);
  border-left: 2px solid #3b82f6;
}

.track-main {
  flex: 1;
  min-width: 0;
}

.track-name {
  font-size: 13px;
  font-weight: 600;
  color: #fff;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.track-meta {
  font-size: 11px;
  color: #888;
}

.track-genre-badge {
  font-size: 9px;
  background: #222;
  padding: 1px 4px;
  border-radius: 3px;
  margin-left: 4px;
}

.track-stats {
  display: flex;
  gap: 10px;
  font-size: 12px;
  font-family: monospace;
}

.track-bpm { color: #3b82f6; font-weight: bold; }
.track-key { color: #22c55e; }
.track-duration { color: #666; }

.track-load-btns {
  display: flex;
  gap: 4px;
}

.btn-add-queue, .btn-load-deck {
  padding: 4px 8px;
  background: #222;
  border: 1px solid #333;
  color: #fff;
  font-size: 10px;
  font-weight: 700;
  border-radius: 4px;
  cursor: pointer;
}

.btn-add-queue { color: #f59e0b; }

.btn-load-more {
  width: 100%;
  padding: 10px;
  background: transparent;
  border: none;
  color: #666;
  font-size: 12px;
  cursor: pointer;
}
</style>