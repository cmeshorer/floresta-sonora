import { COLORS, LOUPE, PLANT } from './constants'
import { fernLeaves, flowerLeaves } from './geometry'
import { speciesForGenre } from './trackAppearance'

export function formatDuration(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '?'
  const total = Math.round(seconds)
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`
}

// Upright characters trace botanical contours, without a solid illustration behind them.
export function drawMetadataPlant(context, track, palette, decade, top) {
  const settings = LOUPE.text.plant
  const bottom = settings.bottom
  const mapPoint = (x, y) => ({
    x: (x - PLANT.root.x) * settings.widthScale,
    y: top + (y - settings.sourceTop) / (PLANT.root.y - settings.sourceTop) * (bottom - top),
  })
  context.save()
  context.font = settings.font
  context.textAlign = 'center'
  context.textBaseline = 'middle'

  function trace(text, color, point, count) {
    const letters = Array.from(text)
    context.fillStyle = color
    for (let i = 0; i < count; i++) {
      const position = point(i / count)
      context.fillText(letters[i % letters.length], position.x, position.y)
    }
  }
  function ellipse(text, color, x, y, width, height, angle = 0) {
    const count = Math.max(text.length, Math.floor(Math.PI * (width + height) / 2 / settings.spacing))
    trace(text, color, (t) => {
      const dx = Math.cos(t * Math.PI * 2) * width / 2
      const dy = Math.sin(t * Math.PI * 2) * height / 2
      return mapPoint(x + dx * Math.cos(angle) - dy * Math.sin(angle),
        y + dx * Math.sin(angle) + dy * Math.cos(angle))
    }, count)
  }

  const duration = `${formatDuration(track.duration)} · `
  trace(duration, COLORS.plant.stem, (t) => mapPoint(PLANT.root.x, 170 + t * 250),
    Math.max(duration.length, Math.floor((bottom - top) / settings.spacing)))
  const leafText = decade == null ? '? · ' : `${decade}s · `
  const species = speciesForGenre(track.genre)
  if (species === 'fern') {
    for (const leaf of fernLeaves) {
      ellipse(leafText, palette.leaf,
        PLANT.root.x + leaf.side * leaf.length / 2 * Math.cos(leaf.angle),
        leaf.y + leaf.side * leaf.length / 2 * Math.sin(leaf.angle),
        leaf.length, PLANT.fern.leaf.height, leaf.angle)
    }
  } else if (species === 'bromeliad') {
    for (const offset of PLANT.bromeliad.offsets) {
      const tipY = 190 + Math.abs(offset) * 1.4
      ellipse(leafText, palette.leaf, PLANT.root.x + offset / 2,
        (PLANT.root.y + tipY) / 2, 22, PLANT.root.y - tipY,
        Math.atan2(offset, PLANT.root.y - tipY))
    }
  } else {
    for (const leaf of flowerLeaves) ellipse(leafText, palette.leaf, leaf.x, leaf.y, leaf.width, leaf.height)
  }
  if (species !== 'fern') {
    const text = `${track.name || 'Untitled'} · ${track.artist || 'Unknown artist'} · `
    trace(text, palette.flower, (t) => {
      const angle = t * Math.PI * 2
      const radius = 30 + 12 * Math.cos(angle * 5)
      return mapPoint(PLANT.root.x + Math.cos(angle) * radius, 160 + Math.sin(angle) * radius)
    }, settings.flowerLetters)
  }
  context.restore()
}
