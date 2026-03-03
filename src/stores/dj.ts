import { defineStore } from 'pinia'
import type { DeckState, MusicFile, DeckId, AutoplaySettings, DeckPlayState } from '../types'
import { createDefaultDeck, createDefaultMixer } from '../types'

export const useDjStore = defineStore('dj', {
  state: () => ({
    decks: [
      createDefaultDeck(1),
      createDefaultDeck(2),
      createDefaultDeck(3),
      createDefaultDeck(4)
    ] as DeckState[],
    mixer: createDefaultMixer(),
    autoPlay: false,
    isTransitioning: false,
    autoPlayPlaylist: [] as MusicFile[],
    autoPlayIndex: 0,
    autoplaySettings: {
      matchTimeSeconds: 15,
      overlapSeconds: 10,
      exitTimeSeconds: 5
    } as AutoplaySettings
  }),

  actions: {
    getDeck(id: DeckId) {
      return this.decks.find(d => d.id === id)!
    },
    getChannel(id: DeckId) {
      return this.mixer.channels.find(c => c.deckId === id)!
    },
    setPlayState(id: DeckId, state: DeckPlayState) {
      const deck = this.getDeck(id)
      deck.playState = state
    },
    setCurrentTime(id: DeckId, time: number) {
      this.getDeck(id).currentTime = time
    },
    setDuration(id: DeckId, duration: number) {
      this.getDeck(id).duration = duration
    },
    setTempo(id: DeckId, percent: number) {
      this.getDeck(id).tempoPercent = percent
    },
    setChannelVolume(id: DeckId, volume: number) {
      this.getChannel(id).volume = volume
    },
    setChannelLevel(id: DeckId, peak: number, hold: number) {
      const ch = this.getChannel(id)
      ch.peakLevel = peak
      ch.peakHold = hold
    },
    decayPeakHold() {
      this.mixer.channels.forEach(ch => {
        ch.peakLevel *= 0.8
        ch.peakHold *= 0.8
      })
    },
    loadTrack(id: DeckId, track: MusicFile) {
      const deck = this.getDeck(id)
      deck.track = track
      deck.playState = 'loading'
      deck.currentTime = 0
    }
  }
})
