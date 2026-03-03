import { invoke } from '@tauri-apps/api/core'
import type { AuthResponse, MusicFile, Playlist, PlaylistWithTracks, ArtistSummary, GenreSummary, MusicStats, InternetStream } from '@/types'
import router from '@/router'
import { useAuthStore } from '@/stores/auth'

async function wrapInvoke<T>(command: string, args?: any): Promise<T> {
  try {
    return await invoke<T>(command, args)
  } catch (error: any) {
    if (error === 'Not authenticated' || (typeof error === 'string' && error.includes('Not authenticated'))) {
      const authStore = useAuthStore()
      authStore.logout()
      router.push('/login')
    }
    throw error
  }
}

// ============ Auth ============

export async function googleAuth(idToken: string): Promise<AuthResponse> {
  return wrapInvoke('google_auth', { idToken })
}

export async function getGoogleAuthUrl(): Promise<string> {
  return wrapInvoke('get_google_auth_url')
}

export async function googleAuthCode(code: string): Promise<AuthResponse> {
  return wrapInvoke('google_auth_code', { code })
}

export async function getMe(): Promise<AuthResponse['user']> {
  return wrapInvoke('get_me')
}

// ============ Music Files ============

export async function getMusicFiles(params: {
  search?: string
  genre?: string
  artist?: string
  sort?: string
  order?: string
  limit?: number
  offset?: number
}): Promise<MusicFile[]> {
  return wrapInvoke('get_music_files', { params })
}

export async function getAllCachedTracks(): Promise<MusicFile[]> {
  return wrapInvoke('get_all_cached_tracks')
}

export async function getMusicStats(params?: {
  search?: string
  genre?: string
  artist?: string
}): Promise<MusicStats> {
  return wrapInvoke('get_music_stats', { params: params || {} })
}

export async function getMusicFile(id: string): Promise<MusicFile> {
  return wrapInvoke('get_music_file', { id })
}

export async function getStreamUrl(id: string): Promise<string> {
  return wrapInvoke('get_stream_url', { id })
}

export async function detectBpm(id: string): Promise<any> {
    return wrapInvoke('detect_bpm', { id })
}

export async function getAutoplayConfig(): Promise<any> {
    return wrapInvoke('get_autoplay_config')
}

export async function updateAutoplayConfig(matchTime: number, overlap: number, exitTime: number): Promise<void> {
    return wrapInvoke('update_autoplay_config', { matchTime, overlap, exitTime })
}

// ============ Playlists ============

export async function getPlaylists(): Promise<Playlist[]> {
  return wrapInvoke('get_playlists')
}

export async function getPlaylist(id: string): Promise<PlaylistWithTracks> {
  return wrapInvoke('get_playlist', { id })
}

// ============ Artists ============

export async function getArtistsCached(): Promise<ArtistSummary[]> {
  return wrapInvoke('get_artists_cached')
}

export async function getArtistMusic(artist: string): Promise<MusicFile[]> {
  return wrapInvoke('get_artist_music', { artist })
}

// ============ Genres ============

export async function getGenres(): Promise<GenreSummary[]> {
  return wrapInvoke('get_genres')
}

// ============ Streams ============

export async function getStreams(): Promise<InternetStream[]> {
  return wrapInvoke('get_streams')
}

// ============ Settings ============

export async function getApiUrl(): Promise<string> {
  return wrapInvoke('get_api_url')
}
