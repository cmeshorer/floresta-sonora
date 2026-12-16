// Each decade has leaf and flower colors; unknown years use a neutral palette.
const decadePalettes = {
  1950: { leaf: '#8b986a', flower: '#bf9a58' },
  1960: { leaf: '#7d9d79', flower: '#cfaaa0' },
  1970: { leaf: '#a09a59', flower: '#c88d50' },
  1980: { leaf: '#63958c', flower: '#b57896' },
  1990: { leaf: '#778b9c', flower: '#a598bc' },
  2000: { leaf: '#669b9a', flower: '#d1b879' },
  2010: { leaf: '#577c69', flower: '#bd8291' },
  2020: { leaf: '#96a780', flower: '#d1a183' },
}
const neutralPalette = { leaf: '#979b8c', flower: '#b8afa3' }

export function createForestSketch(tracks) {
  return (p) => {
    p.setup = () => {
      p.createCanvas(600, 500)
      p.describe('One plant per song: ferns for Jazz, bromeliads for Bossa Nova, and flowering plants for other or missing genres.')
      p.noLoop()
    }
    p.draw = () => {
      p.background('#f5f0e5')
      if (!tracks.length) return
      const columns = Math.ceil(Math.sqrt(tracks.length))
      const rows = Math.ceil(tracks.length / columns)
      const cellWidth = p.width / columns
      const cellHeight = p.height / rows
      for (let index = 0; index < tracks.length; index++) {
        p.push()
        p.translate((index % columns + 0.5) * cellWidth,
          (Math.floor(index / columns) + 0.5) * cellHeight)
        p.scale(Math.min(cellWidth / 180, cellHeight / 340))
        p.translate(-300, -275)
        const track = tracks[index]
        const duration = Number.isFinite(track.duration) && track.duration > 0
          ? track.duration : 270
        // 90–600 seconds maps to 45–100% height. Clamp long tracks to fit.
        const heightScale = p.map(p.constrain(duration, 90, 600), 90, 600, 0.45, 1)
        const decade = Number.isInteger(track.year) && track.year > 0
          ? Math.floor(track.year / 10) * 10 : null
        const palette = decadePalettes[decade] ?? neutralPalette

        // Scale around the root, so shorter plants stay grounded in their cell.
        p.translate(300, 420)
        p.scale(1, heightScale)
        p.translate(-300, -420)
        drawPlant(p, track.genre, palette)
        p.pop()
      }
    }
  }
}

function drawPlant(p, genre, palette) {
  // Normalize labels so capitalization and extra spaces do not change species.
  const normalizedGenre = (genre ?? '').trim().toLowerCase()
  if (normalizedGenre === 'jazz') {
    drawFern(p, palette)
  } else if (normalizedGenre === 'bossa nova') {
    drawBromeliad(p, palette)
  } else {
    drawFloweringPlant(p, palette)
  }
}

function drawFern(p, palette) {
  p.stroke('#476b50')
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
  p.stroke('#476b50')
  p.strokeWeight(1)
  p.fill(palette.leaf)

  // Each pointed leaf starts at the same base and fans toward a different tip.
  for (const offset of [-75, -45, 0, 45, 75]) {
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
  p.stroke('#476b50')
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
  p.fill('#c49b50')
  p.circle(300, 150, 24)
}
