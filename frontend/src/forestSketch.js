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

// Artistic relationships, not a strict classification. Coordinates are fractions
// of the canvas; each point is the center of a genre's patch of ground.
const communities = {
  samba: { x: 0.16, y: 0.34, label: 'Samba' },
  'bossa nova': { x: 0.38, y: 0.34, label: 'Bossa Nova' },
  jazz: { x: 0.38, y: 0.61, label: 'Jazz' },
  blues: { x: 0.16, y: 0.61, label: 'Blues' },
  soul: { x: 0.60, y: 0.48, label: 'Soul' },
  funk: { x: 0.81, y: 0.61, label: 'Funk' },
  disco: { x: 0.81, y: 0.34, label: 'Disco' },
  'hip-hop': { x: 0.81, y: 0.88, label: 'Hip-Hop' },
  electronic: { x: 0.59, y: 0.88, label: 'Electronic' },
  ambient: { x: 0.37, y: 0.88, label: 'Ambient' },
  experimental: { x: 0.16, y: 0.88, label: 'Experimental' },
}
const clearing = { x: 0.60, y: 0.24, label: 'Other / unknown' }

function layoutCommunities(tracks, aspectRatio) {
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
          (row + Math.sin(column * 5 + row * 2) * 0.12) / (rows - 1))),
      })
    }
  }
  const groups = new Map()
  for (const track of tracks) {
    const genre = (track.genre ?? '').trim().toLowerCase()
    const community = communities[genre] ?? clearing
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
      plants.push({
        track,
        x: slot.x,
        y: slot.y,
        scale: 0.36,
      })
    })
  }
  // Paint plants farther down the canvas last, giving overlaps a sense of depth.
  return plants.sort((a, b) => a.y - b.y)
}

export function createForestSketch(tracks, container) {
  let plants = []
  return (p) => {
    p.setup = () => {
      p.createCanvas(container.clientWidth, container.clientHeight)
      plants = layoutCommunities(tracks, p.width / p.height)
      p.describe('One plant per song, spread across the forest with loosely related musical neighbors. A genre legend is available below the forest.')
      p.noLoop()
    }
    p.windowResized = () => {
      plants = layoutCommunities(tracks, container.clientWidth / container.clientHeight)
      p.resizeCanvas(container.clientWidth, container.clientHeight)
    }
    p.draw = () => {
      p.background('#f5f0e5')
      if (!tracks.length) return
      // Edge plants are intentionally cropped, like a forest beyond the window.
      const sceneScale = Math.min(p.width / 600, p.height / 500)
      for (const plant of plants) {
        const track = plant.track
        const duration = Number.isFinite(track.duration) && track.duration > 0
          ? track.duration : 270
        // 90–600 seconds maps to 45–100% height. Clamp long tracks to fit.
        const heightScale = p.map(p.constrain(duration, 90, 600), 90, 600, 0.45, 1)
        const decade = Number.isInteger(track.year) && track.year > 0
          ? Math.floor(track.year / 10) * 10 : null
        const palette = decadePalettes[decade] ?? neutralPalette

        const plantHeight = 310 * plant.scale * sceneScale * heightScale
        // Position the plant's middle across the full height, not just its root.
        // The first and last rows continue beyond the top and bottom edges.
        const rootY = plant.y * p.height + plantHeight / 2
        p.push()
        p.translate(plant.x * p.width, rootY)
        p.scale(plant.scale * sceneScale)

        // Put the root at the community position before scaling the height.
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
