import { MUSIC, FOREST, ANIMATION } from './constants'
import { normalizeGenre, trackAppearance } from './trackAppearance'

export function layoutCommunities(tracks, aspectRatio) {
  if (!tracks.length) return []
  // Fill the whole scene with staggered slots, then let each genre choose the
  // nearest available slot. This keeps neighborhoods without leaving large gaps.
  const columns = Math.ceil(Math.sqrt(tracks.length * aspectRatio))
  const rows = Math.ceil(tracks.length / columns)
  const slots = []
  for (let row = 0; row < rows; row++) {
    const count = Math.min(columns, tracks.length - row * columns)
    for (let column = 0; column < count; column++) {
      slots.push({
        x: count === 1 ? 0.5 : column / (count - 1),
        y: rows === 1 ? 0.5 : Math.max(0, Math.min(1,
          (row + Math.sin(column * FOREST.layout.columnPhase + row * FOREST.layout.rowPhase) * FOREST.layout.jitter) / (rows - 1))),
      })
    }
  }
  const groups = new Map()
  for (const track of tracks) {
    const genre = normalizeGenre(track.genre)
    const community = MUSIC.communities.positions[genre] ?? MUSIC.communities.fallback
    if (!groups.has(community)) groups.set(community, [])
    groups.get(community).push(track)
  }
  const plants = []
  for (const [community, members] of groups) {
    members.forEach((track) => {
      slots.sort((a, b) =>
        Math.hypot(a.x - community.x, a.y - community.y)
        - Math.hypot(b.x - community.x, b.y - community.y))
      const slot = slots.shift()
      const depth = slot.y < 0.33 ? 0 : slot.y < 0.66 ? 0.5 : 1
      plants.push({
        track,
        x: slot.x,
        y: slot.y,
        depth,
        scale: FOREST.plant.scale * (ANIMATION.depth.farScale
          + (ANIMATION.depth.nearScale - ANIMATION.depth.farScale)
            * depth),
        ...trackAppearance(track),
        reveal: 0,
      })
    })
  }
  // Paint plants farther down the canvas last, giving overlaps a sense of depth.
  return plants.sort((a, b) => a.y - b.y)
}
