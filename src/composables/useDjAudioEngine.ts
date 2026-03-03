/**
 * DJ Audio Engine composable for AndroidMusicViewer.
 */
import { ref } from 'vue'
import type { DeckId, MusicFile } from '../types'
import { useDjStore } from '../stores/dj'
import { tempoToPlaybackRate } from '../api/audioHelpers'
import * as api from '../api'

interface DeckAudioNodes {
  audio: HTMLAudioElement
  source: MediaElementAudioSourceNode | null
  gainTrim: GainNode
  eqHi: BiquadFilterNode
  eqMid: BiquadFilterNode
  eqLow: BiquadFilterNode
  filterNode: BiquadFilterNode
  fader: GainNode
  analyser: AnalyserNode
  syncHandled?: boolean
}

let audioCtx: AudioContext | null = null
let masterGain: GainNode | null = null
let masterAnalyser: AnalyserNode | null = null
const deckNodes: Map<DeckId, DeckAudioNodes> = new Map()
let initialized = false

const getAudioContext = (): AudioContext => {
  if (!audioCtx) {
    audioCtx = new AudioContext()
  }
  return audioCtx
}

const createDeckNodes = (_deckId: DeckId, ctx: AudioContext): DeckAudioNodes => {
  const audio = new Audio()
  audio.crossOrigin = 'anonymous'
  audio.preload = 'auto'

  const gainTrim = ctx.createGain()
  gainTrim.gain.value = 1

  const eqHi = ctx.createBiquadFilter()
  eqHi.type = 'highshelf'
  eqHi.frequency.value = 3200
  eqHi.gain.value = 0

  const eqMid = ctx.createBiquadFilter()
  eqMid.type = 'peaking'
  eqMid.frequency.value = 1000
  eqMid.Q.value = 0.7
  eqMid.gain.value = 0

  const eqLow = ctx.createBiquadFilter()
  eqLow.type = 'lowshelf'
  eqLow.frequency.value = 250
  eqLow.gain.value = 0

  const filterNode = ctx.createBiquadFilter()
  filterNode.type = 'allpass'
  filterNode.frequency.value = 1000
  filterNode.Q.value = 1

  const fader = ctx.createGain()
  fader.gain.value = 0.8

  const analyser = ctx.createAnalyser()
  analyser.fftSize = 256
  analyser.smoothingTimeConstant = 0.5

  gainTrim.connect(eqHi)
  eqHi.connect(eqMid)
  eqMid.connect(eqLow)
  eqLow.connect(filterNode)
  filterNode.connect(fader)
  fader.connect(analyser)

  return {
    audio,
    source: null,
    gainTrim,
    eqHi,
    eqMid,
    eqLow,
    filterNode,
    fader,
    analyser,
  }
}

export const useDjAudioEngine = () => {
  const store = useDjStore()
  const isInitialized = ref(initialized)

  const init = async () => {
    if (initialized) return

    const ctx = getAudioContext()

    masterGain = ctx.createGain()
    masterGain.gain.value = store.mixer.masterVolume

    const limiter = ctx.createDynamicsCompressor()
    limiter.threshold.value = -0.5
    limiter.knee.value = 0
    limiter.ratio.value = 20
    limiter.attack.value = 0.003
    limiter.release.value = 0.1

    masterAnalyser = ctx.createAnalyser()
    masterAnalyser.fftSize = 1024
    masterAnalyser.smoothingTimeConstant = 0.6

    masterGain.connect(limiter)
    limiter.connect(masterAnalyser)
    masterAnalyser.connect(ctx.destination)

    for (const deckId of [1, 2, 3, 4] as DeckId[]) {
      const nodes = createDeckNodes(deckId, ctx)
      nodes.analyser.connect(masterGain)
      deckNodes.set(deckId, nodes)
      setupAudioEvents(deckId, nodes)
    }

    initialized = true
    isInitialized.value = true

    if (ctx.state === 'suspended') {
      await ctx.resume().catch(() => {})
    }

    startMeterLoop()
  }

  const setupAudioEvents = (deckId: DeckId, nodes: DeckAudioNodes) => {
    const { audio } = nodes

    audio.addEventListener('loadedmetadata', () => {
      store.setDuration(deckId, audio.duration)
      store.setPlayState(deckId, 'cued')

      if (!nodes.source) {
        const ctx = getAudioContext()
        nodes.source = ctx.createMediaElementSource(audio)
        nodes.source.connect(nodes.gainTrim)
      }
    })

    audio.addEventListener('timeupdate', () => {
      store.setCurrentTime(deckId, audio.currentTime)
    })

    audio.addEventListener('ended', () => {
      store.setPlayState(deckId, 'cued')
      store.setCurrentTime(deckId, 0)
    })

    audio.addEventListener('playing', () => {
      store.setPlayState(deckId, 'playing')
    })

    audio.addEventListener('pause', () => {
      const deck = store.getDeck(deckId)
      if (deck.playState !== 'empty' && deck.playState !== 'loading') {
        store.setPlayState(deckId, 'paused')
      }
    })
  }

  const loadTrackToDeck = async (deckId: DeckId, track: MusicFile) => {
    const nodes = deckNodes.get(deckId)
    if (!nodes) return

    nodes.audio.pause()
    nodes.audio.currentTime = 0

    store.loadTrack(deckId, track)

    const url = await api.getStreamUrl(track.id)
    nodes.audio.src = url
    nodes.audio.load()

    if (!track.bpm || track.bpm <= 0) {
      api.detectBpm(track.id).then(data => {
          if (data && data.bpm) {
              const deck = store.getDeck(deckId)
              if (deck.track && deck.track.id === track.id) {
                  deck.track.bpm = data.bpm
              }
          }
      }).catch(() => {})
    }
  }

  const play = (deckId: DeckId) => {
    const nodes = deckNodes.get(deckId)
    if (!nodes || !nodes.audio.src) return
    nodes.audio.play().catch(() => {})
  }

  const pause = (deckId: DeckId) => {
    const nodes = deckNodes.get(deckId)
    if (!nodes) return
    nodes.audio.pause()
  }

  const togglePlay = (deckId: DeckId) => {
    const deck = store.getDeck(deckId)
    if (deck.playState === 'playing') pause(deckId)
    else play(deckId)
  }

  const updateTempo = (deckId: DeckId, percent: number) => {
    store.setTempo(deckId, percent)
    const nodes = deckNodes.get(deckId)
    if (!nodes) return
    const deck = store.getDeck(deckId)
    nodes.audio.playbackRate = tempoToPlaybackRate(deck.tempoPercent)
    nodes.audio.preservesPitch = deck.masterTempo
  }

  const updateChannelVolume = (deckId: DeckId, volume: number) => {
    const nodes = deckNodes.get(deckId)
    if (!nodes) return
    const ch = store.getChannel(deckId)
    nodes.fader.gain.value = ch.mute ? 0 : volume
  }

  const setDeckGain = (deckId: DeckId, gain: number) => {
    const nodes = deckNodes.get(deckId)
    if (nodes) {
      nodes.gainTrim.gain.value = gain
    }
  }

  const seekTo = (deckId: DeckId, time: number) => {
    const nodes = deckNodes.get(deckId)
    if (nodes) {
      nodes.audio.currentTime = time
    }
  }

  const startMeterLoop = () => {
    const tick = () => {
      for (const deckId of [1, 2, 3, 4] as DeckId[]) {
        const nodes = deckNodes.get(deckId)
        if (nodes) {
          const data = new Uint8Array(nodes.analyser.frequencyBinCount)
          nodes.analyser.getByteTimeDomainData(data)
          let maxVal = 0
          for (let i = 0; i < data.length; i++) {
            const val = Math.abs(data[i] - 128) / 128
            if (val > maxVal) maxVal = val
          }
          store.setChannelLevel(deckId, maxVal, maxVal)
        }
      }
      store.decayPeakHold()
      requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  }

  return {
    isInitialized,
    init,
    loadTrackToDeck,
    play,
    pause,
    togglePlay,
    updateTempo,
    updateChannelVolume,
    setDeckGain,
    seekTo,
  }
}
