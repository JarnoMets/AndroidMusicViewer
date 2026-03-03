import { ref } from 'vue'
import { useDjStore } from '../stores/dj'
import { useDjAudioEngine } from './useDjAudioEngine'
import type { DeckId } from '../types'

const POLL_INTERVAL = 500

const timer = ref<number | null>(null)
const currentActiveDeck = ref<DeckId>(1)
const nextTargetDeck = ref<DeckId>(4)
const transitionType = ref<'bpm-match' | 'echo-fade' | null>(null)

const SEQUENCE: DeckId[] = [1, 4, 2, 3]

export const useDjAutomation = () => {
  const store = useDjStore()
  const engine = useDjAudioEngine()

  const getMatchTimeSeconds = () => store.autoplaySettings.matchTimeSeconds
  const getOverlapSeconds = () => store.autoplaySettings.overlapSeconds

  const startAutoplay = async () => {
    if (timer.value) return
    store.autoPlay = true
    await setupInitialDecks()
    timer.value = window.setInterval(checkTransition, POLL_INTERVAL)
  }

  const stopAutoplay = () => {
    if (timer.value) {
      clearInterval(timer.value)
      timer.value = null
    }
    store.autoPlay = false
    transitionType.value = null
  }

  const setupInitialDecks = async () => {
    let playingDeck = SEQUENCE.find(id => store.getDeck(id).playState === 'playing')
    if (!playingDeck) {
      playingDeck = SEQUENCE.find(id => store.getDeck(id).playState === 'cued')
    }

    if (!playingDeck) {
      playingDeck = 1
      if (!store.getDeck(1).track && store.autoPlayPlaylist.length > 0) {
        const track = store.autoPlayPlaylist[store.autoPlayIndex % store.autoPlayPlaylist.length]
        await engine.loadTrackToDeck(1, track)
        store.autoPlayIndex++
      }
      engine.play(1)
    }
    
    currentActiveDeck.value = playingDeck
    const idx = SEQUENCE.indexOf(playingDeck)
    nextTargetDeck.value = SEQUENCE[(idx + 1) % SEQUENCE.length]
    
    if (!store.getDeck(nextTargetDeck.value).track && store.autoPlayPlaylist.length > 0) {
      const track = store.autoPlayPlaylist[store.autoPlayIndex % store.autoPlayPlaylist.length]
      await engine.loadTrackToDeck(nextTargetDeck.value, track)
      store.autoPlayIndex++
    }
  }

  const checkTransition = () => {
    if (!store.autoPlay || store.isTransitioning) return
    const deck = store.getDeck(currentActiveDeck.value)
    if (!deck.track || deck.duration === 0) return

    const remaining = deck.duration - deck.currentTime
    if (remaining <= getMatchTimeSeconds() && remaining > 0) {
      triggerTransition()
    }
  }

  const triggerTransition = async () => {
    store.isTransitioning = true
    const fromDeckId = currentActiveDeck.value
    const toDeckId = nextTargetDeck.value
    
    // Simplification for mobile: Always do a basic crossfade for now
    // In a more advanced version, we'd port the BPM matching and Echo Fade logic
    transitionType.value = 'bpm-match'
    
    const toDeck = store.getDeck(toDeckId)
    if (!toDeck.track && store.autoPlayPlaylist.length > 0) {
      const track = store.autoPlayPlaylist[store.autoPlayIndex % store.autoPlayPlaylist.length]
      await engine.loadTrackToDeck(toDeckId, track)
      store.autoPlayIndex++
    }

    engine.play(toDeckId)
    startCrossfade(fromDeckId, toDeckId)
  }

  const startCrossfade = (fromDeckId: DeckId, toDeckId: DeckId) => {
    const overlapSec = getOverlapSeconds()
    const steps = 50
    const interval = (overlapSec * 1000) / steps
    
    let step = 0
    const fadeTimer = window.setInterval(() => {
      step++
      const progress = step / steps
      
      // Update volumes based on progress
      engine.updateChannelVolume(fromDeckId, 0.8 * (1 - progress))
      engine.updateChannelVolume(toDeckId, 0.8 * progress)

      if (step >= steps) {
        clearInterval(fadeTimer)
        finalizeTransition(fromDeckId, toDeckId)
      }
    }, interval)
  }

  const finalizeTransition = (fromDeckId: DeckId, toDeckId: DeckId) => {
    engine.pause(fromDeckId)
    
    currentActiveDeck.value = toDeckId
    const idx = SEQUENCE.indexOf(toDeckId)
    nextTargetDeck.value = SEQUENCE[(idx + 1) % SEQUENCE.length]
    
    store.isTransitioning = false
    transitionType.value = null
    
    preloadNext(nextTargetDeck.value)
  }

  const preloadNext = async (deckId: DeckId) => {
    if (store.autoPlayPlaylist.length === 0) return
    const track = store.autoPlayPlaylist[store.autoPlayIndex % store.autoPlayPlaylist.length]
    await engine.loadTrackToDeck(deckId, track)
    store.autoPlayIndex++
  }

  return {
    startAutoplay,
    stopAutoplay,
    currentActiveDeck,
    nextTargetDeck,
    transitionType,
  }
}
