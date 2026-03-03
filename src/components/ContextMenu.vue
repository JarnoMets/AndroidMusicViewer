<template>
  <Teleport to="body">
    <div 
      v-if="show" 
      class="context-menu-overlay" 
      @click="close"
      @contextmenu.prevent="close"
    >
      <div 
        class="context-menu" 
        :style="{ top: `${adjustedY}px`, left: `${adjustedX}px` }"
        @click.stop
      >
        <div class="menu-header" v-if="title">
          <span class="menu-title">{{ title }}</span>
        </div>
        
        <div class="menu-items">
          <slot></slot>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, watch, nextTick } from 'vue'

const props = defineProps<{
  show: boolean
  x: number
  y: number
  title?: string
}>()

const emit = defineEmits(['close'])

const adjustedX = ref(0)
const adjustedY = ref(0)

watch(() => props.show, async (newVal) => {
  if (newVal) {
    await nextTick()
    adjustPosition()
  }
})

function adjustPosition() {
  const menuWidth = 200
  const menuHeight = 300 // estimate
  
  let x = props.x
  let y = props.y
  
  if (x + menuWidth > window.innerWidth) {
    x = window.innerWidth - menuWidth - 10
  }
  
  if (y + menuHeight > window.innerHeight) {
    y = window.innerHeight - menuHeight - 10
  }
  
  adjustedX.value = Math.max(10, x)
  adjustedY.value = Math.max(10, y)
}

function close() {
  emit('close')
}
</script>

<style scoped>
.context-menu-overlay {
  position: fixed;
  inset: 0;
  z-index: 2000;
  background: rgba(0, 0, 0, 0.1);
}

.context-menu {
  position: absolute;
  min-width: 200px;
  background: var(--bg-secondary);
  border: 1px solid var(--border-primary);
  border-radius: var(--radius-lg);
  box-shadow: 0 10px 25px rgba(0,0,0,0.4);
  overflow: hidden;
  animation: scaleIn 0.15s ease-out;
}

@keyframes scaleIn {
  from { opacity: 0; transform: scale(0.95); }
  to { opacity: 1; transform: scale(1); }
}

.menu-header {
  padding: 0.75rem 1rem;
  border-bottom: 1px solid var(--border-primary);
  background: var(--bg-tertiary);
}

.menu-title {
  font-size: 0.8125rem;
  font-weight: 700;
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  display: block;
}

.menu-items {
  padding: 0.25rem;
}

:deep(.menu-item) {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  width: 100%;
  padding: 0.625rem 0.75rem;
  background: transparent;
  border: none;
  color: var(--text-primary);
  font-size: 0.9375rem;
  text-align: left;
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: background 0.2s;
}

:deep(.menu-item:hover) {
  background: var(--bg-hover);
}

:deep(.menu-item svg) {
  color: var(--text-muted);
}

:deep(.menu-item.danger) {
  color: var(--danger);
}

:deep(.menu-item.danger svg) {
  color: var(--danger);
}
</style>
