<template>
  <div class="library-layout">
    <!-- Header -->
    <header class="header safe-area-top">
      <div class="header-content">
        <button class="menu-btn" @click="$emit('toggle-menu')" title="Menu">
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="3" y1="12" x2="21" y2="12"></line>
            <line x1="3" y1="6" x2="21" y2="6"></line>
            <line x1="3" y1="18" x2="21" y2="18"></line>
          </svg>
        </button>
        <h1 class="header-title">Music</h1>
        <div class="header-actions">
        </div>
      </div>

      <!-- Search Bar -->
      <div class="search-bar">
        <svg class="search-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="11" cy="11" r="8"/>
          <path d="m21 21-4.35-4.35"/>
        </svg>
        <input
          v-model="musicStore.searchQuery"
          type="text"
          placeholder="Search music..."
          class="search-input"
          @input="handleSearch"
        />
        <button v-if="musicStore.searchQuery" class="search-clear" @click="clearSearch">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M18 6 6 18M6 6l12 12"/>
          </svg>
        </button>
      </div>

      <!-- Tabs -->
      <nav class="tabs">
        <button
          v-for="tab in tabs"
          :key="tab.id"
          class="tab"
          :class="{ active: musicStore.activeTab === tab.id }"
          @click="switchTab(tab.id)"
        >
          {{ tab.label }}
        </button>
      </nav>
    </header>

    <!-- Content -->
    <main class="content" ref="contentRef" @scroll="handleScroll">
      <!-- Loading -->
      <div v-if="musicStore.loading && !hasData" class="loading-state">
        <div class="spinner"></div>
        <p>Loading...</p>
      </div>

      <!-- Error -->
      <div v-else-if="musicStore.error && !hasData" class="empty-state">
        <p class="error-text">{{ musicStore.error }}</p>
        <button class="retry-btn" @click="loadCurrentTab">Retry</button>
      </div>

      <!-- Tracks Tab -->
      <div v-else-if="musicStore.activeTab === 'tracks'" class="track-list">
        <div class="list-header">
          <span class="track-count">{{ musicStore.stats.total_count }} tracks</span>
          <button class="sort-btn" @click="toggleSort">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="m3 16 4 4 4-4M7 20V4M21 8l-4-4-4 4M17 4v16"/>
            </svg>
            {{ musicStore.sortField }}
          </button>
        </div>
        <TrackItem
          v-for="track in musicStore.filteredTracks"
          :key="track.id"
          :track="track"
          :is-playing="musicStore.currentTrack?.id === track.id && musicStore.isPlaying"
          @play="playTrack(track)"
          @contextmenu="showContextMenu"
        />
        <div v-if="musicStore.loading" class="loading-more">
          <div class="spinner spinner-sm"></div>
        </div>
        <div v-if="!musicStore.loading && musicStore.filteredTracks.length === 0" class="empty-state">
          <p>No tracks found</p>
        </div>
      </div>

      <!-- Playlists Tab -->
      <div v-else-if="musicStore.activeTab === 'playlists'" class="playlist-list">
        <div
          v-for="playlist in musicStore.playlists"
          :key="playlist.id"
          class="playlist-card"
          @click="$router.push(`/playlist/${playlist.id}`)"
        >
          <div class="playlist-icon">
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M21 15V6M18.5 18a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM12 12H3M16 6H3M12 18H3"/>
            </svg>
          </div>
          <div class="playlist-info">
            <span class="playlist-name">{{ playlist.name }}</span>
            <span class="playlist-meta">{{ playlist.track_count || 0 }} tracks</span>
          </div>
          <svg class="chevron" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2">
            <path d="m9 18 6-6-6-6"/>
          </svg>
        </div>
        <div v-if="musicStore.playlists.length === 0 && !musicStore.loading" class="empty-state">
          <p>No playlists yet</p>
        </div>
      </div>

      <!-- Artists Tab -->
      <div v-else-if="musicStore.activeTab === 'artists'" class="artist-list">
        <div
          v-for="artist in filteredArtists"
          :key="artist.name"
          class="artist-card"
          @click="$router.push(`/artist/${encodeURIComponent(artist.name)}`)"
        >
          <div class="artist-avatar">
            {{ artist.name.charAt(0).toUpperCase() }}
          </div>
          <div class="artist-info">
            <span class="artist-name">{{ artist.name }}</span>
            <span class="artist-meta">
              {{ artist.song_count }} song{{ artist.song_count !== 1 ? 's' : '' }}
              <template v-if="artist.genre"> · {{ artist.genre }}</template>
            </span>
          </div>
          <svg class="chevron" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2">
            <path d="m9 18 6-6-6-6"/>
          </svg>
        </div>
        <div v-if="filteredArtists.length === 0 && !musicStore.loading" class="empty-state">
          <p>No artists found</p>
        </div>
      </div>

      <!-- Genres Tab -->
      <div v-else-if="musicStore.activeTab === 'genres'" class="genre-list">
        <div
          v-for="genre in filteredGenres"
          :key="genre.name"
          class="genre-card"
          @click="filterByGenre(genre.name)"
        >
          <div class="genre-badge">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M9 18V5l12-2v13"/>
              <circle cx="6" cy="18" r="3"/>
              <circle cx="18" cy="16" r="3"/>
            </svg>
          </div>
          <div class="genre-info">
            <span class="genre-name">{{ genre.name }}</span>
            <span class="genre-meta">{{ genre.track_count }} track{{ genre.track_count !== 1 ? 's' : '' }}</span>
          </div>
        </div>
        <div v-if="filteredGenres.length === 0 && !musicStore.loading" class="empty-state">
          <p>No genres found</p>
        </div>
      </div>

      <!-- Bottom spacer for player bar -->
      <div class="bottom-spacer"></div>
    </main>

    <ContextMenu
      :show="contextMenuState.show"
      :x="contextMenuState.x"
      :y="contextMenuState.y"
      :title="contextMenuState.track?.title || 'Actions'"
      @close="contextMenuState.show = false"
    >
      <button class="menu-item" @click="handlePlay">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
          <path d="M8 5v14l11-7z"/>
        </svg>
        Play
      </button>
      <button class="menu-item" @click="handlePlayNext">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2">
          <line x1="8" y1="5" x2="8" y2="19"></line>
          <path d="M2 12h18"></path>
          <polyline points="13 5 20 12 13 19"></polyline>
        </svg>
        Play Next
      </button>
      <button class="menu-item" @click="handleAddToQueue">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2">
          <line x1="12" y1="5" x2="12" y2="19"></line>
          <line x1="5" y1="12" x2="19" y2="12"></line>
        </svg>
        Add to Queue
      </button>
      <div class="drawer-divider"></div>
      <button class="menu-item" @click="handleCopyPath">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2">
          <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
        </svg>
        Copy Path
      </button>
    </ContextMenu>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch, reactive } from 'vue'
import { useMusicStore } from '@/stores/music'
import type { MusicFile, TabId } from '@/types'
import TrackItem from '@/components/TrackItem.vue'
import ContextMenu from '@/components/ContextMenu.vue'

const musicStore = useMusicStore()
const contentRef = ref<HTMLElement | null>(null)
let searchDebounce: ReturnType<typeof setTimeout> | null = null

defineEmits(['toggle-menu'])

const contextMenuState = reactive({
  show: false,
  x: 0,
  y: 0,
  track: null as MusicFile | null
})

const tabs = [
  { id: 'tracks' as TabId, label: 'Tracks' },
  { id: 'playlists' as TabId, label: 'Playlists' },
  { id: 'artists' as TabId, label: 'Artists' },
  { id: 'genres' as TabId, label: 'Genres' },
]

const hasData = computed(() => {
  switch (musicStore.activeTab) {
    case 'tracks': return musicStore.tracks.length > 0
    case 'playlists': return musicStore.playlists.length > 0
    case 'artists': return musicStore.artists.length > 0
    case 'genres': return musicStore.genres.length > 0
    default: return false
  }
})

const filteredArtists = computed(() => {
  if (!musicStore.searchQuery) return musicStore.artists
  const query = musicStore.searchQuery.toLowerCase()
  return musicStore.artists.filter(a => a.name.toLowerCase().includes(query))
})

const filteredGenres = computed(() => {
  if (!musicStore.searchQuery) return musicStore.genres
  const query = musicStore.searchQuery.toLowerCase()
  return musicStore.genres.filter(g => g.name.toLowerCase().includes(query))
})

function loadCurrentTab() {
  switch (musicStore.activeTab) {
    case 'tracks': musicStore.fetchTracks(); break
    case 'playlists': musicStore.fetchPlaylists(); break
    case 'artists': musicStore.fetchArtists(); break
    case 'genres': musicStore.fetchGenres(); break
  }
}

function switchTab(tabId: TabId) {
  musicStore.activeTab = tabId
  musicStore.searchQuery = ''
  loadCurrentTab()
}

function handleSearch() {
  if (searchDebounce) clearTimeout(searchDebounce)
  searchDebounce = setTimeout(() => {
    if (musicStore.activeTab === 'tracks') {
      musicStore.fetchTracks(true)
    }
  }, 300)
}

function clearSearch() {
  musicStore.searchQuery = ''
  handleSearch()
}

function handleScroll(e: Event) {
  const target = e.target as HTMLElement
  if (target.scrollHeight - target.scrollTop - target.clientHeight < 100) {
    if (musicStore.activeTab === 'tracks' && !musicStore.loading && musicStore.hasMore) {
      musicStore.fetchTracks()
    }
  }
}

function toggleSort() {
  musicStore.sortOrder = musicStore.sortOrder === 'asc' ? 'desc' : 'asc'
  musicStore.fetchTracks(true)
}

function playTrack(track: MusicFile) {
  musicStore.playTrack(track, musicStore.filteredTracks)
}

function showContextMenu(event: MouseEvent | TouchEvent, track: MusicFile) {
  event.preventDefault()
  
  const clientX = 'touches' in event ? event.touches[0].clientX : event.clientX
  const clientY = 'touches' in event ? event.touches[0].clientY : event.clientY
  
  contextMenuState.x = clientX
  contextMenuState.y = clientY
  contextMenuState.track = track
  contextMenuState.show = true
}

function handlePlay() {
  if (contextMenuState.track) {
    musicStore.playTrack(contextMenuState.track, musicStore.filteredTracks)
    contextMenuState.show = false
  }
}

function handlePlayNext() {
  if (contextMenuState.track) {
    const queue = [...musicStore.queue]
    const currentIdx = musicStore.queueIndex
    queue.splice(currentIdx + 1, 0, contextMenuState.track)
    musicStore.queue = queue
    contextMenuState.show = false
  }
}

function handleAddToQueue() {
  if (contextMenuState.track) {
    musicStore.queue = [...musicStore.queue, contextMenuState.track]
    contextMenuState.show = false
  }
}

function handleCopyPath() {
  if (contextMenuState.track) {
    navigator.clipboard.writeText(contextMenuState.track.file_path)
    contextMenuState.show = false
  }
}

function filterByGenre(genre: string) {
  musicStore.searchQuery = genre
  musicStore.activeTab = 'tracks'
  musicStore.fetchTracks(true)
  musicStore.fetchStats()
}

onMounted(() => {
  loadCurrentTab()
})

watch(() => musicStore.activeTab, () => {
  if (contentRef.value) contentRef.value.scrollTop = 0
})
</script>

<style scoped>
.library-layout {
  display: flex;
  flex-direction: column;
  height: 100vh;
  height: 100dvh;
}

/* Header */
.header {
  flex-shrink: 0;
  background: var(--bg-secondary);
  border-bottom: 1px solid var(--border-primary);
  z-index: 10;
}

.header-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.75rem 1rem 0;
}

.header-title {
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--text-primary);
  flex: 1;
}

.menu-btn {
  background: transparent;
  border: none;
  color: var(--text-primary);
  padding: 0.5rem;
  margin-left: -0.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
}

.header-actions {
  display: flex;
  gap: 0.5rem;
}

.icon-btn {
  background: transparent;
  border: none;
  color: var(--text-secondary);
  padding: 0.5rem;
  border-radius: var(--radius-md);
  transition: all 0.2s;
}

.icon-btn:hover {
  color: var(--text-primary);
  background: var(--bg-hover);
}

/* Search */
.search-bar {
  display: flex;
  align-items: center;
  margin: 0.5rem 1rem;
  padding: 0.625rem 0.75rem;
  background: var(--bg-tertiary);
  border-radius: var(--radius-lg);
  border: 1px solid var(--border-primary);
  transition: border-color 0.2s;
}

.search-bar:focus-within {
  border-color: var(--accent);
}

.search-icon {
  color: var(--text-muted);
  flex-shrink: 0;
}

.search-input {
  flex: 1;
  background: transparent;
  border: none;
  outline: none;
  color: var(--text-primary);
  font-size: 0.9375rem;
  margin-left: 0.5rem;
}

.search-clear {
  background: transparent;
  border: none;
  color: var(--text-muted);
  padding: 0.125rem;
  display: flex;
  cursor: pointer;
}

/* Tabs */
.tabs {
  display: flex;
  padding: 0 1rem;
  gap: 0;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none;
}

.tabs::-webkit-scrollbar {
  display: none;
}

.tab {
  flex: 1;
  min-width: fit-content;
  background: transparent;
  border: none;
  color: var(--text-muted);
  font-size: 0.875rem;
  font-weight: 600;
  padding: 0.75rem 0.5rem;
  border-bottom: 2px solid transparent;
  transition: all 0.2s;
  white-space: nowrap;
}

.tab.active {
  color: var(--accent);
  border-bottom-color: var(--accent);
}

.tab:hover:not(.active) {
  color: var(--text-secondary);
}

/* Content */
.content {
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
  -webkit-overflow-scrolling: touch;
}

.bottom-spacer {
  height: calc(var(--player-height) + var(--safe-bottom) + 1rem);
}

/* Loading / Empty States */
.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 4rem 1rem;
  gap: 1rem;
  color: var(--text-secondary);
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 3rem 1rem;
  gap: 1rem;
  color: var(--text-muted);
}

.error-text {
  color: var(--danger);
}

.retry-btn {
  background: var(--accent);
  color: white;
  border: none;
  padding: 0.5rem 1.5rem;
  border-radius: var(--radius-md);
  font-weight: 600;
}

.loading-more {
  display: flex;
  justify-content: center;
  padding: 1rem;
}

/* List Header */
.list-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.75rem 1rem;
  color: var(--text-secondary);
  font-size: 0.8125rem;
}

.track-count {
  color: var(--text-muted);
}

.sort-btn {
  display: flex;
  align-items: center;
  gap: 0.375rem;
  background: transparent;
  border: 1px solid var(--border-primary);
  color: var(--text-secondary);
  padding: 0.25rem 0.625rem;
  border-radius: var(--radius-full);
  font-size: 0.75rem;
  text-transform: capitalize;
}

/* Playlist Cards */
.playlist-card {
  display: flex;
  align-items: center;
  gap: 0.875rem;
  padding: 0.875rem 1rem;
  cursor: pointer;
  transition: background 0.15s;
}

.playlist-card:hover {
  background: var(--bg-hover);
}

.playlist-card:active {
  background: var(--bg-active);
}

.playlist-icon {
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--accent-light);
  color: var(--accent);
  border-radius: var(--radius-md);
  flex-shrink: 0;
}

.playlist-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
}

.playlist-name {
  font-weight: 600;
  font-size: 0.9375rem;
  color: var(--text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.playlist-meta {
  font-size: 0.8125rem;
  color: var(--text-muted);
}

.chevron {
  color: var(--text-muted);
  flex-shrink: 0;
}

/* Artist Cards */
.artist-card {
  display: flex;
  align-items: center;
  gap: 0.875rem;
  padding: 0.75rem 1rem;
  cursor: pointer;
  transition: background 0.15s;
}

.artist-card:hover {
  background: var(--bg-hover);
}

.artist-card:active {
  background: var(--bg-active);
}

.artist-avatar {
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, var(--accent), #a78bfa);
  color: white;
  border-radius: 50%;
  font-weight: 700;
  font-size: 1.125rem;
  flex-shrink: 0;
}

.artist-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
}

.artist-name {
  font-weight: 600;
  font-size: 0.9375rem;
  color: var(--text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.artist-meta {
  font-size: 0.8125rem;
  color: var(--text-muted);
}

/* Genre Cards */
.genre-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
  gap: 0.75rem;
  padding: 0.75rem 1rem;
}

.genre-card {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.875rem;
  background: var(--bg-secondary);
  border-radius: var(--radius-lg);
  border: 1px solid var(--border-primary);
  cursor: pointer;
  transition: all 0.15s;
}

.genre-card:hover {
  border-color: var(--accent);
  background: var(--bg-tertiary);
}

.genre-card:active {
  background: var(--bg-active);
}

.genre-badge {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--accent-light);
  color: var(--accent);
  border-radius: var(--radius-md);
  flex-shrink: 0;
}

.genre-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
}

.genre-name {
  font-weight: 600;
  font-size: 0.875rem;
  color: var(--text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.genre-meta {
  font-size: 0.75rem;
  color: var(--text-muted);
}

/* Responsive */
@media (min-width: 600px) {
  .genre-list {
    grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  }
}

@media (min-width: 900px) {
  .header-content {
    padding: 1rem 1.5rem 0;
  }
  
  .search-bar {
    margin: 0.75rem 1.5rem;
  }
  
  .tabs {
    padding: 0 1.5rem;
  }
  
  .genre-list {
    padding: 1rem 1.5rem;
  }
  
  .list-header {
    padding: 0.75rem 1.5rem;
  }
  
  .playlist-card,
  .artist-card {
    padding-left: 1.5rem;
    padding-right: 1.5rem;
  }
}
</style>
