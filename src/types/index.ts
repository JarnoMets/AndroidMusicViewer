export interface User {
  id: string
  email: string
  name: string
  avatar_url?: string
  is_admin: boolean
}

export interface AuthResponse {
  token: string
  user: User
}

export interface MusicFile {
  id: string
  title: string
  artist?: string | null
  album?: string | null
  genre?: string | null
  guessed_genre?: string | null
  release_date?: string | null
  duration?: number | null
  file_path: string
  bpm?: number | null
  initial_key?: string | null
  metadata_analyzed?: boolean
  created_at: string
  updated_at: string
  beat_grid_offset?: number | null
  beat_map?: number[] | null
}

export interface Playlist {
  id: string
  name: string
  description?: string | null
  track_count?: number
  created_at: string
  updated_at: string
}

export interface PlaylistWithTracks extends Playlist {
  tracks: MusicFile[]
}

export interface ArtistSummary {
  name: string
  genre?: string | null
  song_count: number
}

export interface GenreSummary {
  name: string
  track_count: number
  id?: string | null
  description?: string | null
}

export interface MusicStats {
  total_count: number
  total_duration: number
}

export interface InternetStream {
  id: string
  name: string
  url: string
  genre?: string | null
  description?: string | null
  created_at: string
  updated_at: string
}

export type SortField = 'title' | 'artist' | 'album' | 'created_at' | 'updated_at' | 'release_date' | 'duration' | 'genre' | 'initial_key' | 'bpm'
export type SortOrder = 'asc' | 'desc'

export type TabId = 'tracks' | 'playlists' | 'artists' | 'genres'

// ─── Deck Types ─────────────────────────────────────────────────

export type DeckId = 1 | 2 | 3 | 4

export interface CuePoint {
  id: string
  position: number // seconds
  color: string
  label: string
}

export interface LoopState {
  active: boolean
  inPoint: number | null  // seconds
  outPoint: number | null // seconds
}

export type DeckPlayState = 'empty' | 'loading' | 'playing' | 'paused' | 'cued'

export interface DeckState {
  id: DeckId
  track: MusicFile | null
  playState: DeckPlayState
  currentTime: number    // seconds
  duration: number       // seconds
  tempoPercent: number   // -50 to +50 percent
  tempoRange: number     // ±6, ±10, ±16, ±50
  masterTempo: boolean   // key lock (pitch remains same while tempo changes)
  waveformPeaks: Float32Array | null
  cuePoints: CuePoint[]
  loop: LoopState
  slip: boolean          // slip mode: continues playing underneath while scratching/looping
  beatGridOffset: number // first downbeat position in seconds
  beatMap: number[] | null // detailed beat positions in seconds
  jogWheelRotation: number // radians
  syncActive: boolean     // whether sync is currently engaged for this deck
}

// ─── Mixer Types ─────────────────────────────────────────────────

export interface EqState {
  hi: number   // -26 to +6 dB (mapped to 0-1 for fader display)
  mid: number  // -26 to +6 dB
  low: number  // -26 to +6 dB
}

export interface ChannelState {
  deckId: DeckId
  volume: number        // 0-1 (channel fader)
  eq: EqState
  gain: number          // trim/gain knob: -12 to +12 dB
  filter: number        // -1 to +1 (left = LP, 0 = off, right = HP)
  cueMix: boolean       // headphone cue active
  mute: boolean
  peakLevel: number     // 0-1 current output level (for meter)
  peakHold: number      // 0-1 peak hold level (for meter)
}

export type CrossfaderCurve = 'smooth' | 'sharp' | 'through'
export type CrossfaderAssign = 'A' | 'B' | 'THRU'

export interface MixerState {
  channels: [ChannelState, ChannelState, ChannelState, ChannelState]
  crossfader: number    // -1 (A) to +1 (B)
  crossfaderCurve: CrossfaderCurve
  crossfaderAssign: [CrossfaderAssign, CrossfaderAssign, CrossfaderAssign, CrossfaderAssign]
  masterVolume: number  // 0-1
  boothVolume: number   // 0-1
  headphoneVolume: number // 0-1
  headphoneMix: number  // 0 (cue) to 1 (master)
  masterLevel: number   // 0-1 current output level
  masterPeakHold: number
}

// ─── Autoplay Settings ───────────────────────────────────────────

export interface AutoplaySettings {
  matchTimeSeconds: number  // time before end of track both songs start playing to match BPM
  overlapSeconds: number    // time both songs play together (crossfade / overlap)
  exitTimeSeconds: number   // time the new song takes to return to its original BPM after transition
}

export const createDefaultAutoplaySettings = (): AutoplaySettings => ({
  matchTimeSeconds: 60,
  overlapSeconds: 45,
  exitTimeSeconds: 30,
})

// ─── Browser Types ───────────────────────────────────────────────

export type BrowserSource = 'all' | 'playlist' | 'genre' | 'search'

export interface BrowserState {
  source: BrowserSource
  playlistId: string | null
  genreFilter: string
  searchQuery: string
}

// ─── Helper factories ────────────────────────────────────────────

export const createDefaultEq = (): EqState => ({
  hi: 0,
  mid: 0,
  low: 0,
})

export const createDefaultLoop = (): LoopState => ({
  active: false,
  inPoint: null,
  outPoint: null,
})

export const createDefaultDeck = (id: DeckId): DeckState => ({
  id,
  track: null,
  playState: 'empty',
  currentTime: 0,
  duration: 0,
  tempoPercent: 0,
  tempoRange: 6,
  masterTempo: false,
  waveformPeaks: null,
  cuePoints: [],
  loop: createDefaultLoop(),
  slip: false,
  beatGridOffset: 0,
  beatMap: null,
  jogWheelRotation: 0,
  syncActive: false,
})

export const createDefaultChannel = (deckId: DeckId): ChannelState => ({
  deckId,
  volume: 0.8,
  eq: createDefaultEq(),
  gain: 0,
  filter: 0,
  cueMix: false,
  mute: false,
  peakLevel: 0,
  peakHold: 0,
})

export const createDefaultMixer = (): MixerState => ({
  channels: [
    createDefaultChannel(1),
    createDefaultChannel(2),
    createDefaultChannel(3),
    createDefaultChannel(4),
  ],
  crossfader: 0,
  crossfaderCurve: 'smooth',
  crossfaderAssign: ['A', 'A', 'B', 'B'],
  masterVolume: 0.8,
  boothVolume: 0.5,
  headphoneVolume: 0.5,
  headphoneMix: 0.5,
  masterLevel: 0,
  masterPeakHold: 0,
})
