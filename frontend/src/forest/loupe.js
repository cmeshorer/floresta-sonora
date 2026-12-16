import { COLORS, PLANT, LOUPE, ANIMATION } from './constants'
import { normalizeGenre } from './trackAppearance'
import { drawPlant } from './plants'

export function drawLoupe(p, plant) {
  const track = plant.track
  const { decade, palette } = plant
  const radius = Math.max(1, Math.min(LOUPE.circle.radius, (p.width - 2 * LOUPE.placement.margin) / 2, (p.height - 2 * LOUPE.placement.margin) / 2))
  // Anchor to the plant's crown, so moving within it doesn't move the lens.
  const crownY = plant.bounds.y - plant.bounds.height
  const x = p.constrain(plant.bounds.x, radius + LOUPE.placement.margin, p.width - radius - LOUPE.placement.margin)
  const y = p.constrain(crownY - radius - LOUPE.placement.gap, radius + LOUPE.placement.margin, p.height - radius - LOUPE.placement.margin)

  p.push()
  p.translate(x, y)
  // Ease the lens open using the same progress as the plant's DNA reveal.
  p.scale((radius / LOUPE.circle.radius) * (ANIMATION.lens.initialScale + plant.reveal * ANIMATION.lens.growth))
  p.drawingContext.shadowColor = COLORS.shadow.lens
  p.drawingContext.shadowBlur = LOUPE.shadow.blur
  p.fill(COLORS.background.lens)
  p.stroke(palette.leaf)
  p.strokeWeight(PLANT.stroke.stem)
  p.circle(0, 0, LOUPE.circle.diameter)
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
  p.scale(LOUPE.specimen.scale.x, LOUPE.specimen.scale.y)
  p.translate(-LOUPE.specimen.origin.x, -LOUPE.specimen.origin.y)
  context.globalAlpha = ANIMATION.lens.specimenOpacity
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
        if (context.measureText(lines[last] + character).width > LOUPE.text.title.width) lines.push(character)
        else lines[last] += character
      }
    }
    return lines
  }
  let fontSize = LOUPE.text.title.size
  let lines = titleLines(fontSize)
  while (lines.length > LOUPE.text.title.maxLines && fontSize > LOUPE.text.title.minSize) lines = titleLines(--fontSize)
  context.fillStyle = COLORS.text.primary
  lines.forEach((line, i) => context.fillText(line.trim(), 0, LOUPE.text.title.y + i * (fontSize + LOUPE.text.title.lineGap)))

  function leafLabel(x, y, width = LOUPE.text.leaf.width) {
    context.font = LOUPE.text.leaf.font
    context.fillStyle = palette.leaf
    context.fillText(leafText, (x - LOUPE.specimen.origin.x) * LOUPE.specimen.scale.x, (y - LOUPE.specimen.origin.y) * LOUPE.specimen.scale.y, width)
  }
  if (genre === 'jazz') {
    for (let level = 0; level < PLANT.fern.levels; level++) {
      const length = PLANT.fern.leaf.length - level * PLANT.fern.leaf.taper
      for (const side of [-1, 1]) {
        leafLabel(PLANT.root.x + side * length * 0.58, PLANT.fern.baseY - level * PLANT.fern.levelGap - 10,
          Math.max(28, length * 0.95))
      }
    }
  } else if (genre === 'bossa nova') {
    for (const offset of PLANT.bromeliad.offsets) {
      leafLabel(PLANT.root.x + offset * 0.8, 205 + Math.abs(offset) * 1.4, 48)
    }
  } else {
    leafLabel(255, 310)
    leafLabel(345, 250)
  }

  // A single complete phrase reads bottom-to-top along the stem.
  context.save()
  context.translate(0, LOUPE.text.duration.y)
  context.rotate(-Math.PI / 2)
  context.font = LOUPE.text.duration.font
  const durationText = track.duration == null ? 'Duration unknown' : `${track.duration} seconds`
  const width = Math.min(LOUPE.text.duration.box.maxWidth, context.measureText(durationText).width + LOUPE.text.duration.box.padding)
  context.fillStyle = COLORS.background.lens
  context.fillRect(-width / 2, -LOUPE.text.duration.box.halfHeight, width, LOUPE.text.duration.box.height)
  context.fillStyle = COLORS.plant.stem
  context.fillText(durationText, 0, 0, LOUPE.text.duration.textWidth)
  context.restore()
  context.restore()
}
