import { COLORS, MUSIC } from './constants'

export const normalizeGenre = (genre) => (genre ?? '').trim().toLowerCase()

export function speciesForGenre(genre) {
  const name = normalizeGenre(genre)
  return Object.hasOwn(MUSIC.species.byGenre, name)
    ? MUSIC.species.byGenre[name] : MUSIC.species.fallback
}

export const speciesLabel = (genre) => MUSIC.species.labels[speciesForGenre(genre)]

export function trackAppearance(track) {
  const duration = Number.isFinite(track.duration) && track.duration > 0
    ? track.duration : MUSIC.duration.fallback
  const clamped = Math.max(MUSIC.duration.min, Math.min(MUSIC.duration.max, duration))
  const heightScale = MUSIC.duration.minHeight + (clamped - MUSIC.duration.min)
    / (MUSIC.duration.max - MUSIC.duration.min) * (1 - MUSIC.duration.minHeight)
  const decade = Number.isInteger(track.year) && track.year > 0
    ? Math.floor(track.year / 10) * 10 : null
  return { heightScale, decade, palette: COLORS.palettes.decades[decade] ?? COLORS.palettes.fallback }
}
