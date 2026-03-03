export const tempoToPlaybackRate = (percent: number): number => {
  return 1 + (percent / 100)
}

export const dbToLinear = (db: number): number => {
  return Math.pow(10, db / 20)
}
