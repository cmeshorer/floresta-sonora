import { COLORS, PLANT, ANIMATION } from './constants'
import { speciesForGenre } from './trackAppearance'
import { fernLeaves, flowerLeaves } from './geometry'
import { flowerRenderers } from './flowerSpecies'

export function drawDNA(p, track, palette, amount) {
  const letters = Array.from(`${track.name} · ${track.artist} · ${track.year ?? '?'} · `)
  const color = p.color(palette.leaf)
  color.setAlpha(amount * 255)
  p.fill(color)
  p.noStroke()
  p.textFont('monospace')
  p.textSize(15)
  p.textAlign(p.CENTER, p.CENTER)
  // Metadata traces the stem and leaf veins; the original silhouette stays visible.
  for (let i = 0; i < 17; i++) {
    p.text(letters[i % letters.length], PLANT.root.x, 410 - i * 15)
  }
  const species = speciesForGenre(track.genre)
  const isFern = species === 'fern'
  const levels = isFern ? PLANT.fern.levels : 2
  for (let level = 0; level < levels; level++) {
    const y = isFern ? PLANT.fern.baseY - level * PLANT.fern.levelGap : 310 - level * 60
    const side = isFern || level === 0 ? -1 : 1
    for (const direction of isFern ? [-1, 1] : [side]) {
      for (let i = 1; i < 5; i++) {
        p.text(letters[(level * 4 + i) % letters.length], PLANT.root.x + direction * i * 15, y - i * 3)
      }
    }
  }
}

export function drawPlant(p, genre, palette, bloom = 1) {
  // Normalize labels so capitalization and extra spaces do not change species.
  const species = speciesForGenre(genre)
  if (species === 'fern') {
    drawFern(p, palette)
  } else if (species === 'bromeliad') {
    drawBromeliad(p, palette, bloom)
  } else if (Object.hasOwn(flowerRenderers, species)) {
    flowerRenderers[species](p, palette, bloom)
  } else {
    drawFloweringPlant(p, palette, bloom)
  }
}

function drawFern(p, palette) {
  p.stroke(COLORS.plant.stem)
  p.strokeWeight(PLANT.stroke.stem)
  p.line(PLANT.root.x, PLANT.root.y, PLANT.root.x, 150)
  p.fill(palette.leaf)
  p.strokeWeight(PLANT.stroke.vein)

  // Paired leaflets grow smaller toward the top of the frond.
  for (const { y, length, side, angle } of fernLeaves) {
      p.push()
      p.translate(PLANT.root.x, y)
      p.rotate(angle)
      p.ellipse(side * length / 2, 0, length, PLANT.fern.leaf.height)
      p.line(0, 0, side * length, 0)
      p.pop()
  }
}

function drawBromeliad(p, palette, bloom) {
  p.stroke(COLORS.plant.stem)
  p.strokeWeight(PLANT.stroke.vein)
  p.fill(palette.leaf)

  // Each pointed leaf starts at the same base and fans toward a different tip.
  for (const offset of PLANT.bromeliad.offsets) {
    const tipX = PLANT.root.x + offset
    const tipY = 190 + Math.abs(offset) * 1.4
    p.beginShape()
    p.vertex(PLANT.root.x, PLANT.root.y)
    p.bezierVertex(275, 350, tipX - 18, tipY + 45, tipX, tipY)
    p.bezierVertex(tipX + 18, tipY + 45, 325, 350, PLANT.root.x, PLANT.root.y)
    p.endShape(p.CLOSE)
    p.line(PLANT.root.x, PLANT.root.y, tipX, tipY)
  }

  p.stroke(palette.flower)
  p.strokeWeight(PLANT.stroke.stem)
  p.line(PLANT.root.x, 390, PLANT.root.x, 165)
  p.noStroke()
  p.fill(palette.flower)
  for (let level = 0; level < 4; level++) {
    const y = 230 - level * 20
    const halfWidth = (24 - level * 4) * p.lerp(ANIMATION.bloom.closedScale, 1, bloom)
    p.triangle(PLANT.root.x - halfWidth, y, PLANT.root.x + halfWidth, y, PLANT.root.x, y - 28)
  }
}

function drawFloweringPlant(p, palette, bloom) {
  // Instance mode: drawing functions live on p, not the global scope.
  p.stroke(COLORS.plant.stem)
  p.strokeWeight(PLANT.stroke.stem)
  p.line(PLANT.root.x, PLANT.root.y, PLANT.root.x, 160)
  p.fill(palette.leaf)
  for (const leaf of flowerLeaves) p.ellipse(leaf.x, leaf.y, leaf.width, leaf.height)
  p.strokeWeight(PLANT.stroke.vein)
  for (const leaf of flowerLeaves) p.line(leaf.veinStart, leaf.y, leaf.veinEnd, leaf.y)
  p.noStroke()
  p.fill(palette.flower)
  p.push()
  p.translate(PLANT.root.x, 150)
  p.scale(p.lerp(ANIMATION.bloom.closedScale, 1, bloom), p.lerp(0.65, 1, bloom))
  p.translate(-PLANT.root.x, -150)
  p.circle(280, 150, 40)
  p.circle(320, 150, 40)
  p.circle(PLANT.root.x, 130, 40)
  p.circle(PLANT.root.x, 170, 40)
  p.fill(COLORS.plant.flowerCenter)
  p.circle(PLANT.root.x, 150, 24)
  p.pop()
}
