import { decadePalettes, neutralPalette, DURATION } from './constants'

export const normalizeGenre = (genre) => (genre ?? '').trim().toLowerCase()

export function speciesLabel(genre) {
  const name = normalizeGenre(genre)
  return name === 'jazz' ? 'Fern' : name === 'bossa nova' ? 'Bromeliad' : 'Flowering plant'
}

export function trackAppearance(track) {
  const duration = Number.isFinite(track.duration) && track.duration > 0
    ? track.duration : DURATION.fallback
  const clamped = Math.max(DURATION.min, Math.min(DURATION.max, duration))
  const heightScale = DURATION.minHeight + (clamped - DURATION.min)
    / (DURATION.max - DURATION.min) * (1 - DURATION.minHeight)
  const decade = Number.isInteger(track.year) && track.year > 0
    ? Math.floor(track.year / 10) * 10 : null
  return { heightScale, decade, palette: decadePalettes[decade] ?? neutralPalette }
}
