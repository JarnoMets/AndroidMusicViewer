import { ref, onUnmounted } from 'vue'

export function useLongClick(callback: (event: TouchEvent | MouseEvent) => void, delay = 500) {
  const timer = ref<ReturnType<typeof setTimeout> | null>(null)
  const isLongPress = ref(false)

  const start = (event: TouchEvent | MouseEvent) => {
    isLongPress.value = false
    if (timer.value) clearTimeout(timer.value)
    
    timer.value = setTimeout(() => {
      isLongPress.value = true
      callback(event)
    }, delay)
  }

  const stop = () => {
    if (timer.value) {
      clearTimeout(timer.value)
      timer.value = null
    }
  }

  const cancel = (event: TouchEvent | MouseEvent) => {
    // If it was a long press, prevent the subsequent click event
    if (isLongPress.value) {
      event.preventDefault()
      event.stopPropagation()
    }
    stop()
  }

  onUnmounted(() => {
    stop()
  })

  return {
    start,
    stop,
    cancel
  }
}
