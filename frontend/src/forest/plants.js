import { COLORS, BROMELIAD_OFFSETS } from './constants'
import { normalizeGenre } from './trackAppearance'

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
    p.text(letters[i % letters.length], 300, 410 - i * 15)
  }
  const genre = normalizeGenre(track.genre)
  const levels = genre === 'jazz' ? 7 : 2
  for (let level = 0; level < levels; level++) {
    const y = levels === 7 ? 375 - level * 32 : 310 - level * 60
    const side = levels === 7 || level === 0 ? -1 : 1
    for (const direction of levels === 7 ? [-1, 1] : [side]) {
      for (let i = 1; i < 5; i++) {
        p.text(letters[(level * 4 + i) % letters.length], 300 + direction * i * 15, y - i * 3)
      }
    }
  }
}

export function drawPlant(p, genre, palette) {
  // Normalize labels so capitalization and extra spaces do not change species.
  const normalizedGenre = normalizeGenre(genre)
  if (normalizedGenre === 'jazz') {
    drawFern(p, palette)
  } else if (normalizedGenre === 'bossa nova') {
    drawBromeliad(p, palette)
  } else {
    drawFloweringPlant(p, palette)
  }
}

function drawFern(p, palette) {
  p.stroke(COLORS.stem)
  p.strokeWeight(3)
  p.line(300, 420, 300, 150)
  p.fill(palette.leaf)
  p.strokeWeight(1)

  // Paired leaflets grow smaller toward the top of the frond.
  for (let level = 0; level < 7; level++) {
    const y = 375 - level * 32
    const leafLength = 70 - level * 7
    for (const side of [-1, 1]) {
      p.push()
      p.translate(300, y)
      p.rotate(side * -0.4)
      p.ellipse(side * leafLength / 2, 0, leafLength, 18)
      p.line(0, 0, side * leafLength, 0)
      p.pop()
    }
  }
}

function drawBromeliad(p, palette) {
  p.stroke(COLORS.stem)
  p.strokeWeight(1)
  p.fill(palette.leaf)

  // Each pointed leaf starts at the same base and fans toward a different tip.
  for (const offset of BROMELIAD_OFFSETS) {
    const tipX = 300 + offset
    const tipY = 190 + Math.abs(offset) * 1.4
    p.beginShape()
    p.vertex(300, 420)
    p.bezierVertex(275, 350, tipX - 18, tipY + 45, tipX, tipY)
    p.bezierVertex(tipX + 18, tipY + 45, 325, 350, 300, 420)
    p.endShape(p.CLOSE)
    p.line(300, 420, tipX, tipY)
  }

  p.stroke(palette.flower)
  p.strokeWeight(3)
  p.line(300, 390, 300, 165)
  p.noStroke()
  p.fill(palette.flower)
  for (let level = 0; level < 4; level++) {
    const y = 230 - level * 20
    const halfWidth = 24 - level * 4
    p.triangle(300 - halfWidth, y, 300 + halfWidth, y, 300, y - 28)
  }
}

function drawFloweringPlant(p, palette) {
  // Instance mode: drawing functions live on p, not the global scope.
  p.stroke(COLORS.stem)
  p.strokeWeight(3)
  p.line(300, 420, 300, 160)
  p.fill(palette.leaf)
  p.ellipse(255, 310, 90, 35)
  p.ellipse(345, 250, 90, 35)
  p.strokeWeight(1)
  p.line(215, 310, 295, 310)
  p.line(305, 250, 385, 250)
  p.noStroke()
  p.fill(palette.flower)
  p.circle(280, 150, 40)
  p.circle(320, 150, 40)
  p.circle(300, 130, 40)
  p.circle(300, 170, 40)
  p.fill(COLORS.flowerCenter)
  p.circle(300, 150, 24)
}
