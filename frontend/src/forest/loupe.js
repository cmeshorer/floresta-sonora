import { COLORS, LOUPE, BROMELIAD_OFFSETS, LENS_SPECIMEN, TEXT, ANIMATION } from './constants'
import { normalizeGenre } from './trackAppearance'
import { drawPlant } from './plants'

export function drawLoupe(p, plant) {
  const track = plant.track
  const { decade, palette } = plant
  const radius = Math.max(1, Math.min(LOUPE.radius, (p.width - 2 * LOUPE.margin) / 2, (p.height - 2 * LOUPE.margin) / 2))
  // Anchor to the plant's crown, so moving within it doesn't move the lens.
  const crownY = plant.bounds.y - plant.bounds.height
  const x = p.constrain(plant.bounds.x, radius + LOUPE.margin, p.width - radius - LOUPE.margin)
  const y = p.constrain(crownY - radius - LOUPE.gap, radius + LOUPE.margin, p.height - radius - LOUPE.margin)

  p.push()
  p.translate(x, y)
  // Ease the lens open using the same progress as the plant's DNA reveal.
  p.scale((radius / LOUPE.radius) * (ANIMATION.lensInitialScale + plant.reveal * ANIMATION.lensGrowth))
  p.drawingContext.shadowColor = COLORS.lensShadow
  p.drawingContext.shadowBlur = LOUPE.shadowBlur
  p.fill(COLORS.glass)
  p.stroke(palette.leaf)
  p.strokeWeight(3)
  p.circle(0, 0, LOUPE.diameter)
  p.drawingContext.shadowBlur = 0

  drawLetterPlant(p, track, palette, decade)
  p.pop()
}

// Keep the species silhouette, but show complete values rather than repeated letters.
function drawLetterPlant(p, track, palette, decade) {
  const context = p.drawingContext
  const genre = normalizeGenre(track.genre)
  const leafText = decade == null ? 'Unknown' : `${decade}s`

  p.push()
  p.scale(LENS_SPECIMEN.scaleX, LENS_SPECIMEN.scaleY)
  p.translate(-LENS_SPECIMEN.originX, -LENS_SPECIMEN.originY)
  context.globalAlpha = ANIMATION.specimenOpacity
  drawPlant(p, track.genre, palette)
  p.pop()

  context.save()
  context.globalAlpha = 1
  context.textAlign = 'center'
  context.textBaseline = 'middle'

  // Wrap the title in full; decrease the font only when a long title needs it.
  function titleLines(size) {
    context.font = `bold ${size}px Georgia`
    const lines = ['']
    for (const word of String(track.name || 'Untitled').split(/\s+/)) {
      for (const character of Array.from((lines.at(-1) ? ' ' : '') + word)) {
        const last = lines.length - 1
        if (context.measureText(lines[last] + character).width > TEXT.titleWidth) lines.push(character)
        else lines[last] += character
      }
    }
    return lines
  }
  let fontSize = TEXT.titleSize
  let lines = titleLines(fontSize)
  while (lines.length > TEXT.titleMaxLines && fontSize > TEXT.titleMinSize) lines = titleLines(--fontSize)
  context.fillStyle = COLORS.ink
  lines.forEach((line, i) => context.fillText(line.trim(), 0, TEXT.titleY + i * (fontSize + TEXT.lineGap)))

  function leafLabel(x, y, width = TEXT.leafWidth) {
    context.font = TEXT.leafFont
    context.fillStyle = palette.leaf
    context.fillText(leafText, (x - LENS_SPECIMEN.originX) * LENS_SPECIMEN.scaleX, (y - LENS_SPECIMEN.originY) * LENS_SPECIMEN.scaleY, width)
  }
  if (genre === 'jazz') {
    for (let level = 0; level < 7; level++) {
      const length = 70 - level * 7
      for (const side of [-1, 1]) {
        leafLabel(300 + side * length * 0.58, 375 - level * 32 - 10,
          Math.max(28, length * 0.95))
      }
    }
  } else if (genre === 'bossa nova') {
    for (const offset of BROMELIAD_OFFSETS) {
      leafLabel(300 + offset * 0.8, 205 + Math.abs(offset) * 1.4, 48)
    }
  } else {
    leafLabel(255, 310)
    leafLabel(345, 250)
  }

  // A single complete phrase reads bottom-to-top along the stem.
  context.save()
  context.translate(0, 90)
  context.rotate(-Math.PI / 2)
  context.font = TEXT.durationFont
  const durationText = track.duration == null ? 'Duration unknown' : `${track.duration} seconds`
  const width = Math.min(166, context.measureText(durationText).width + 12)
  context.fillStyle = COLORS.glass
  context.fillRect(-width / 2, -11, width, 22)
  context.fillStyle = COLORS.stem
  context.fillText(durationText, 0, 0, 154)
  context.restore()
  context.restore()
}
