/**
 * Shared canvas/drawing helpers for waveforms, meters, jog wheels etc.
 */

// ─── Canvas Setup ────────────────────────────────────────────────

export const setupHiDpiCanvas = (
  canvas: HTMLCanvasElement,
  width: number,
  height: number
): CanvasRenderingContext2D | null => {
  const dpr = window.devicePixelRatio || 1
  canvas.width = width * dpr
  canvas.height = height * dpr
  canvas.style.width = `${width}px`
  canvas.style.height = `${height}px`
  const ctx = canvas.getContext('2d')
  if (ctx) ctx.scale(dpr, dpr)
  return ctx
}

// ─── Waveform Drawing ────────────────────────────────────────────

export interface WaveformStyle {
  color: string
  playedColor: string
}

export const drawWaveform = (
  ctx: CanvasRenderingContext2D,
  peaks: Float32Array | number[],
  width: number,
  height: number,
  playProgress = 0,
  style: Partial<WaveformStyle> = {}
): void => {
  const color = style.color || '#4f46e5'
  const playedColor = style.playedColor || '#818cf8'
  const midY = height / 2

  ctx.clearRect(0, 0, width, height)

  const barWidth = 2
  const barGap = 1
  const totalBars = Math.floor(width / (barWidth + barGap))
  const samplesPerBar = peaks.length / totalBars

  for (let i = 0; i < totalBars; i++) {
    const start = Math.floor(i * samplesPerBar)
    const end = Math.floor((i + 1) * samplesPerBar)
    let sum = 0
    let count = 0
    for (let j = start; j < end && j < peaks.length; j++) {
      sum += Math.abs(peaks[j])
      count++
    }
    const avg = count > 0 ? sum / count : 0
    const barHeight = avg * midY * 0.95
    const x = i * (barWidth + barGap)
    const barProgress = x / width
    ctx.fillStyle = barProgress < playProgress ? playedColor : color
    ctx.fillRect(x, midY - barHeight, barWidth, barHeight)
    ctx.globalAlpha = 0.4
    ctx.fillRect(x, midY, barWidth, barHeight * 0.6)
    ctx.globalAlpha = 1
  }
}

// ─── Playhead Drawing ────────────────────────────────────────────

export const drawPlayhead = (
  ctx: CanvasRenderingContext2D,
  x: number,
  height: number,
  color = '#ffffff',
  lineWidth = 2
): void => {
  ctx.strokeStyle = color
  ctx.lineWidth = lineWidth
  ctx.shadowColor = color
  ctx.shadowBlur = 6
  ctx.beginPath()
  ctx.moveTo(x, 0)
  ctx.lineTo(x, height)
  ctx.stroke()
  ctx.shadowBlur = 0
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.moveTo(x - 5, 0)
  ctx.lineTo(x + 5, 0)
  ctx.lineTo(x, 6)
  ctx.closePath()
  ctx.fill()
}

// ─── Beat Grid Drawing ──────────────────────────────────────────

export const drawBeatGrid = (
  ctx: CanvasRenderingContext2D,
  bpm: number,
  duration: number,
  width: number,
  height: number,
  scrollOffset: number,
  visibleDuration: number,
  beatOffset = 0,
  beatMap: number[] | null = null
): void => {
  if (duration <= 0) return

  if (beatMap && beatMap.length > 0) {
    let startIdx = 0
    while (startIdx < beatMap.length && beatMap[startIdx] < scrollOffset) startIdx++
    for (let i = startIdx; i < beatMap.length; i++) {
      const beatTime = beatMap[i]
      if (beatTime > scrollOffset + visibleDuration) break
      const x = ((beatTime - scrollOffset) / visibleDuration) * width
      const isBar = i % 4 === 0
      const isPhrase = i % 16 === 0
      if (isPhrase) { ctx.strokeStyle = 'rgba(255,255,255,0.90)'; ctx.lineWidth = 2.5 }
      else if (isBar) { ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 1.5 }
      else { ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 1 }
      ctx.beginPath()
      if (!isBar) { ctx.moveTo(x, height * 0.2); ctx.lineTo(x, height * 0.8) }
      else { ctx.moveTo(x, 0); ctx.lineTo(x, height) }
      ctx.stroke()
      if (isBar) {
        const barNum = Math.floor(i / 4) + 1
        ctx.fillStyle = isPhrase ? 'rgba(255,255,255,0.90)' : 'rgba(255,255,255,0.55)'
        ctx.font = isPhrase ? 'bold 10px monospace' : '9px monospace'
        ctx.fillText(`${barNum}`, x + 3, 11)
      }
    }
  } else if (bpm > 0) {
    const beatLen = 60 / bpm
    const startBeat = Math.floor((scrollOffset - beatOffset) / beatLen)
    const endBeat = Math.ceil((scrollOffset + visibleDuration - beatOffset) / beatLen)
    for (let b = startBeat; b <= endBeat; b++) {
      const beatTime = beatOffset + b * beatLen
      const x = ((beatTime - scrollOffset) / visibleDuration) * width
      if (x < 0 || x > width) continue
      const isBar = b % 4 === 0
      const isPhrase = b % 16 === 0
      if (isPhrase) { ctx.strokeStyle = 'rgba(255,255,255,0.90)'; ctx.lineWidth = 2.5 }
      else if (isBar) { ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 1.5 }
      else { ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 1 }
      ctx.beginPath()
      if (!isBar) { ctx.moveTo(x, height * 0.2); ctx.lineTo(x, height * 0.8) }
      else { ctx.moveTo(x, 0); ctx.lineTo(x, height) }
      ctx.stroke()
      if (isBar) {
        const barNum = Math.floor(b / 4) + 1
        ctx.fillStyle = isPhrase ? 'rgba(255,255,255,0.90)' : 'rgba(255,255,255,0.55)'
        ctx.font = isPhrase ? 'bold 10px monospace' : '9px monospace'
        ctx.fillText(`${barNum}`, x + 3, 11)
      }
    }
  }
}

// ─── Meter Drawing ───────────────────────────────────────────────

export const drawMeter = (
  ctx: CanvasRenderingContext2D,
  level: number,
  peak = -1,
  style: { width?: number; height?: number } = {}
): void => {
  const w = style.width || 12
  const h = style.height || 120
  const segments = 30
  const segGap = 1
  const segH = (h - (segments - 1) * segGap) / segments

  ctx.clearRect(0, 0, w, h)
  ctx.fillStyle = '#1a1a2e'
  ctx.fillRect(0, 0, w, h)

  const activeSegments = Math.round(level * segments)
  for (let i = 0; i < segments; i++) {
    const segIndex = segments - 1 - i
    const y = i * (segH + segGap)
    const ratio = segIndex / segments
    if (segIndex < activeSegments) {
      if (ratio > 0.9) ctx.fillStyle = '#ef4444'
      else if (ratio > 0.75) ctx.fillStyle = '#f97316'
      else if (ratio > 0.5) ctx.fillStyle = '#eab308'
      else ctx.fillStyle = '#22c55e'
    } else {
      ctx.fillStyle = 'rgba(255,255,255,0.05)'
    }
    ctx.fillRect(0, y, w, segH)
  }

  if (peak >= 0) {
    const peakSeg = Math.round(peak * segments)
    if (peakSeg > 0) {
      const peakIndex = segments - peakSeg
      const peakY = peakIndex * (segH + segGap)
      ctx.fillStyle = peak > 0.9 ? '#ef4444' : '#ffffff'
      ctx.fillRect(0, peakY, w, segH)
    }
  }
}

// ─── Jog Wheel Drawing ──────────────────────────────────────────

export const drawJogWheel = (
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  rotation: number,
  isPlaying: boolean,
  primaryColor = '#4f46e5'
): void => {
  ctx.beginPath()
  ctx.arc(cx, cy, radius, 0, Math.PI * 2)
  ctx.fillStyle = '#1a1a2e'
  ctx.fill()
  ctx.strokeStyle = isPlaying ? primaryColor : '#333'
  ctx.lineWidth = 2
  ctx.stroke()

  ctx.beginPath()
  ctx.arc(cx, cy, radius * 0.75, 0, Math.PI * 2)
  ctx.fillStyle = '#0f0f1e'
  ctx.fill()
  ctx.strokeStyle = '#2a2a3e'
  ctx.lineWidth = 1
  ctx.stroke()

  ctx.save()
  ctx.translate(cx, cy)
  ctx.rotate(rotation)
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2
    ctx.beginPath()
    ctx.arc(0, 0, radius * 0.5, angle, angle + 0.15)
    ctx.strokeStyle = 'rgba(255,255,255,0.08)'
    ctx.lineWidth = 1
    ctx.stroke()
  }
  const markerX = Math.cos(0) * radius * 0.55
  const markerY = Math.sin(0) * radius * 0.55
  ctx.beginPath()
  ctx.arc(markerX, markerY, 4, 0, Math.PI * 2)
  ctx.fillStyle = isPlaying ? primaryColor : '#666'
  ctx.fill()
  ctx.restore()

  ctx.beginPath()
  ctx.arc(cx, cy, radius * 0.25, 0, Math.PI * 2)
  ctx.fillStyle = '#0a0a1a'
  ctx.fill()
  ctx.strokeStyle = '#2a2a3e'
  ctx.lineWidth = 1
  ctx.stroke()
}
