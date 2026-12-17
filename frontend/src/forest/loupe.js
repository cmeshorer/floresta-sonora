import { COLORS, PLANT, LOUPE, ANIMATION } from './constants'
import { drawMetadataPlant } from './letterPlant'

export function drawLoupe(p, plant) {
  const track = plant.track
  const { decade, palette } = plant
  const radius = Math.max(1, Math.min(LOUPE.circle.radius, (p.width - 2 * LOUPE.placement.margin) / 2, (p.height - 2 * LOUPE.placement.margin) / 2))
  // Anchor to the plant's crown, so moving within it doesn't move the lens.
  const crownHeight = plant.bounds.height * (plant.growth ?? 1)
  const crownY = plant.bounds.y - crownHeight
  const crownX = plant.bounds.x - (plant.sway ?? 0) * crownHeight
  const x = p.constrain(crownX, radius + LOUPE.placement.margin, p.width - radius - LOUPE.placement.margin)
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

// Keep readable headings above the plant formed from metadata characters.
function drawLetterPlant(p, track, palette, decade) {
  const context = p.drawingContext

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

  const artistY = LOUPE.text.title.y
    + (lines.length - 1) * (fontSize + LOUPE.text.title.lineGap) + LOUPE.text.artist.gap
  context.font = LOUPE.text.artist.font
  context.fillStyle = COLORS.text.secondary
  context.fillText(track.artist || 'Unknown artist', 0, artistY, LOUPE.text.artist.width)

  drawMetadataPlant(context, track, palette, decade, artistY + LOUPE.text.plant.headingGap)
  context.restore()
}
