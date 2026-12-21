export const grooveRadii = Array.from({ length: 41 }, (_, index) => 28 + index * 1.12)
export const trackBreaks = [30, 38, 48, 57, 65, 72] as const

export const waveLines = Array.from({ length: 21 }, (_, index) => {
  const phase = index / 20
  const crest = 50 + 34 * phase
  const trough = 101 + 40 * phase
  const high = 68 - 43 * phase
  const low = 124 - 42 * phase

  return {
    path: [
      `M-12 ${77 + 57 * phase}`,
      `C16 ${102 + 40 * phase} ${crest - 31} ${high} ${crest} ${high}`,
      `C${crest + 28} ${high} ${trough - 25} ${low} ${trough} ${low}`,
      `C${trough + 31} ${low} 142 ${24 + 26 * phase} 173 ${37 + 9 * phase}`,
    ].join(' '),
    weight: 0.75 + phase * 0.85,
  }
})
