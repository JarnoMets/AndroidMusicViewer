import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { MusicFile, Playlist, ArtistSummary, GenreSummary, MusicStats, PlaylistWithTracks, TabId, SortField, SortOrder } from '@/types'
import * as api from '@/api'

export const useMusicStore = defineStore('music', () => {
  // Library data
  const tracks = ref<MusicFile[]>([])
  const playlists = ref<Playlist[]>([])
  const artists = ref<ArtistSummary[]>([])
  const genres = ref<GenreSummary[]>([])
  const stats = ref<MusicStats>({ total_count: 0, total_duration: 0 })

  // UI state
  const activeTab = ref<TabId>('tracks')
  const searchQuery = ref('')
  const sortField = ref<SortField>('title')
  const sortOrder = ref<SortOrder>('asc')
  const loading = ref(false)
  const error = ref<string | null>(null)

  // Pagination
  const offset = ref(0)
  const limit = ref(50)
  const hasMore = ref(true)

  // Player state
  const currentTrack = ref<MusicFile | null>(null)
  const isPlaying = ref(false)
  const currentTime = ref(0)
  const duration = ref(0)
  const queue = ref<MusicFile[]>([])
  const queueIndex = ref(-1)

  // Current playlist detail
  const currentPlaylist = ref<PlaylistWithTracks | null>(null)

  // Current artist tracks
  const currentArtistTracks = ref<MusicFile[]>([])
  const currentArtistName = ref<string>('')

  const filteredTracks = computed(() => {
    if (!searchQuery.value) return tracks.value
    const q = searchQuery.value.toLowerCase()
    return tracks.value.filter(t =>
      t.title.toLowerCase().includes(q) ||
      (t.artist && t.artist.toLowerCase().includes(q)) ||
      (t.album && t.album.toLowerCase().includes(q))
    )
  })

  async function fetchTracks(reset = false) {
    if (reset) {
      offset.value = 0
      hasMore.value = true
      tracks.value = []
    }
    if (!hasMore.value) return

    loading.value = true
    error.value = null
    try {
      const result = await api.getMusicFiles({
        search: searchQuery.value || undefined,
        sort: sortField.value,
        order: sortOrder.value,
        limit: limit.value,
        offset: offset.value,
      })
      if (reset) {
        tracks.value = result
      } else {
        tracks.value = [...tracks.value, ...result]
      }
      hasMore.value = result.length >= limit.value
      offset.value += result.length
    } catch (e: any) {
      error.value = typeof e === 'string' ? e : e.message || 'Failed to fetch tracks'
    } finally {
      loading.value = false
    }
  }

  async function fetchAllCachedTracks() {
    loading.value = true
    error.value = null
    try {
      tracks.value = await api.getAllCachedTracks()
    } catch (e: any) {
      error.value = typeof e === 'string' ? e : e.message || 'Failed to fetch tracks'
    } finally {
      loading.value = false
    }
  }

  async function fetchStats() {
    try {
      stats.value = await api.getMusicStats({
        search: searchQuery.value || undefined,
      })
    } catch {
      // silently fail
    }
  }

  async function fetchPlaylists() {
    loading.value = true
    error.value = null
    try {
      playlists.value = await api.getPlaylists()
    } catch (e: any) {
      error.value = typeof e === 'string' ? e : e.message || 'Failed to fetch playlists'
    } finally {
      loading.value = false
    }
  }

  async function fetchPlaylist(id: string) {
    loading.value = true
    error.value = null
    try {
      currentPlaylist.value = await api.getPlaylist(id)
    } catch (e: any) {
      error.value = typeof e === 'string' ? e : e.message || 'Failed to fetch playlist'
    } finally {
      loading.value = false
    }
  }

  async function fetchArtists() {
    loading.value = true
    error.value = null
    try {
      artists.value = await api.getArtistsCached()
    } catch (e: any) {
      error.value = typeof e === 'string' ? e : e.message || 'Failed to fetch artists'
    } finally {
      loading.value = false
    }
  }

  async function fetchArtistMusic(name: string) {
    loading.value = true
    error.value = null
    currentArtistName.value = name
    try {
      currentArtistTracks.value = await api.getArtistMusic(name)
    } catch (e: any) {
      error.value = typeof e === 'string' ? e : e.message || 'Failed to fetch artist music'
    } finally {
      loading.value = false
    }
  }

  async function fetchGenres() {
    loading.value = true
    error.value = null
    try {
      genres.value = await api.getGenres()
    } catch (e: any) {
      error.value = typeof e === 'string' ? e : e.message || 'Failed to fetch genres'
    } finally {
      loading.value = false
    }
  }

  // Player functions
  function playTrack(track: MusicFile, trackList?: MusicFile[]) {
    currentTrack.value = track
    isPlaying.value = true
    currentTime.value = 0
    if (trackList) {
      queue.value = trackList
      queueIndex.value = trackList.findIndex(t => t.id === track.id)
    }
  }

  function togglePlayPause() {
    isPlaying.value = !isPlaying.value
  }

  function playNext() {
    if (queue.value.length === 0) return
    const nextIdx = (queueIndex.value + 1) % queue.value.length
    queueIndex.value = nextIdx
    currentTrack.value = queue.value[nextIdx]
    currentTime.value = 0
    isPlaying.value = true
  }

  function playPrev() {
    if (queue.value.length === 0) return
    const prevIdx = queueIndex.value <= 0 ? queue.value.length - 1 : queueIndex.value - 1
    queueIndex.value = prevIdx
    currentTrack.value = queue.value[prevIdx]
    currentTime.value = 0
    isPlaying.value = true
  }

  function stopPlayback() {
    currentTrack.value = null
    isPlaying.value = false
    currentTime.value = 0
    duration.value = 0
  }

  return {
    tracks,
    playlists,
    artists,
    genres,
    stats,
    activeTab,
    searchQuery,
    sortField,
    sortOrder,
    loading,
    error,
    offset,
    limit,
    hasMore,
    currentTrack,
    isPlaying,
    currentTime,
    duration,
    queue,
    queueIndex,
    currentPlaylist,
    currentArtistTracks,
    currentArtistName,
    filteredTracks,
    fetchTracks,
    fetchAllCachedTracks,
    fetchStats,
    fetchPlaylists,
    fetchPlaylist,
    fetchArtists,
    fetchArtistMusic,
    fetchGenres,
    playTrack,
    togglePlayPause,
    playNext,
    playPrev,
    stopPlayback,
  }
})
