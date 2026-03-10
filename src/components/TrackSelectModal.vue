<template>
  <Teleport to="body">
    <div v-if="show" class="modal-backdrop" @click.self="handleClose">
      <div class="modal-content">
        <div class="modal-header">
          <h3>Load to Deck {{ deckId }}</h3>
          <button class="btn-close" @click="handleClose">X</button>
        </div>
        <div class="modal-body">
          <TrackBrowser :target-deck-id="deckId" @loaded="handleLoaded" />
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import TrackBrowser from './TrackBrowser.vue'
import type { DeckId } from '@/types'

defineProps<{
  show: boolean
  deckId: DeckId
}>()

const emit = defineEmits<{
  close: []
}>()

const handleClose = () => {
  emit('close')
}

const handleLoaded = () => {
  handleClose()
}
</script>

<style scoped>
.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.85);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 5000;
  padding: 10px;
}

.modal-content {
  background: #111;
  border: 1px solid #333;
  border-radius: 12px;
  width: 100%;
  max-width: 900px;
  height: min(80vh, 100%);
  display: flex;
  flex-direction: column;
  box-shadow: 0 20px 60px rgba(0,0,0,0.5);
}

.modal-header {
  padding: 12px 16px;
  border-bottom: 1px solid #222;
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #1a1a1a;
  border-radius: 12px 12px 0 0;
}

.modal-header h3 {
  margin: 0;
  font-size: 16px;
  color: #fff;
  font-weight: 700;
}

.btn-close {
  background: none;
  border: none;
  color: #888;
  cursor: pointer;
  padding: 8px;
  font-size: 18px;
  font-weight: bold;
}

.modal-body {
  flex: 1;
  overflow: hidden;
  padding: 8px;
  display: flex;
  flex-direction: column;
}
</style>