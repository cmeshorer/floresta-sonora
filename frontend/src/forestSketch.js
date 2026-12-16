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
        scale: 0.23,
        reveal: 0,
      })
    })
  }
  // Paint plants farther down the canvas last, giving overlaps a sense of depth.
  return plants.sort((a, b) => a.y - b.y)
}

export function createForestSketch(tracks, container) {
  let plants = []
  let pointer = null
  return (p) => {
    p.setup = () => {
      const canvas = p.createCanvas(container.clientWidth, container.clientHeight)
      canvas.elt.addEventListener('pointermove', (event) => {
        const bounds = canvas.elt.getBoundingClientRect()
        pointer = { x: (event.clientX - bounds.left) * p.width / bounds.width,
          y: (event.clientY - bounds.top) * p.height / bounds.height }
      })
      canvas.elt.addEventListener('pointerleave', () => { pointer = null })
      plants = layoutCommunities(tracks, p.width / p.height)
      p.describe('One plant per song, spread across the forest with loosely related musical neighbors. A genre legend is available below the forest.')
      p.frameRate(30)
    }
    p.windowResized = () => {
      plants = layoutCommunities(tracks, container.clientWidth / container.clientHeight)
      p.resizeCanvas(container.clientWidth, container.clientHeight)
    }
    p.draw = () => {
      p.background('#f5f0e5')
      if (!tracks.length) return
      const sceneScale = Math.min(p.width / 600, p.height / 500)
      let hovered = null
      let nearest = Infinity
      // Calculate screen bounds first so overlapping plants select one target.
      for (const plant of plants) {
        const duration = Number.isFinite(plant.track.duration) && plant.track.duration > 0
          ? plant.track.duration : 270
        const heightScale = p.map(p.constrain(duration, 90, 600), 90, 600, 0.45, 1)
        const scale = plant.scale * sceneScale
        const height = 310 * scale * heightScale
        const halfWidth = 94 * scale
        const x = halfWidth + 4 + plant.x * (p.width - 2 * halfWidth - 8)
        const y = height + 4 + plant.y * (p.height - height - 8)
        plant.bounds = { x, y, height, halfWidth }
        if (pointer && Math.abs(pointer.x - x) <= Math.max(halfWidth, 10)
          && pointer.y >= y - height && pointer.y <= y) {
          const distance = Math.hypot((pointer.x - x) / Math.max(halfWidth, 1),
            (pointer.y - (y - height / 2)) / Math.max(height, 1))
          if (distance < nearest) { nearest = distance; hovered = plant }
        }
      }
      p.cursor(hovered ? 'pointer' : 'default')
      for (const plant of plants) {
        const track = plant.track
        const duration = Number.isFinite(track.duration) && track.duration > 0
          ? track.duration : 270
        // 90–600 seconds maps to 45–100% height. Clamp long tracks to fit.
        const heightScale = p.map(p.constrain(duration, 90, 600), 90, 600, 0.45, 1)
        const decade = Number.isInteger(track.year) && track.year > 0
          ? Math.floor(track.year / 10) * 10 : null
        const palette = decadePalettes[decade] ?? neutralPalette

        plant.reveal = p.lerp(plant.reveal, plant === hovered ? 1 : 0, 0.18)
        p.push()
        p.translate(plant.bounds.x, plant.bounds.y)
        p.scale(plant.scale * sceneScale)

        // Put the root at the community position before scaling the height.
        p.scale(1, heightScale)
        p.translate(-300, -420)
        p.drawingContext.globalAlpha = 1 - plant.reveal * 0.65
        drawPlant(p, track.genre, palette)
        p.drawingContext.globalAlpha = 1
        if (plant.reveal > 0.01) drawDNA(p, track, palette, plant.reveal)
        p.pop()
      }
      if (hovered) {
        drawLoupe(p, hovered, pointer)
      }
    }
  }
}

function drawLoupe(p, plant, pointer) {
  const track = plant.track
  const decade = Number.isInteger(track.year) ? Math.floor(track.year / 10) * 10 : null
  const palette = decadePalettes[decade] ?? neutralPalette
  const radius = Math.max(1, Math.min(220, (p.width - 20) / 2, (p.height - 20) / 2))
  const x = p.constrain(pointer.x + radius * 0.6, radius + 10, p.width - radius - 10)
  const y = p.constrain(pointer.y - radius * 0.25, radius + 10, p.height - radius - 10)

  p.push()
  p.translate(x, y)
  // Ease the lens open using the same progress as the plant's DNA reveal.
  p.scale((radius / 220) * (0.8 + plant.reveal * 0.2))
  p.drawingContext.shadowColor = '#243e3740'
  p.drawingContext.shadowBlur = 35
  p.fill('#fcf8ed')
  p.stroke(palette.leaf)
  p.strokeWeight(3)
  p.circle(0, 0, 432)
  p.drawingContext.shadowBlur = 0

  drawLetterPlant(p, track, palette, decade)
  p.pop()
}

// Reuse the illustration's coordinates, but build its shapes from metadata.
function drawLetterPlant(p, track, palette, decade) {
  const context = p.drawingContext
  const duration = Number.isFinite(track.duration) && track.duration > 0 ? track.duration : 270
  const heightScale = p.map(p.constrain(duration, 90, 600), 90, 600, 0.45, 1)
  const genre = (track.genre ?? '').trim().toLowerCase()
  const leafText = decade == null ? '?·' : `${decade}s·`
  context.save()
  context.globalAlpha = 1
  context.scale(1, heightScale)
  context.translate(-300, -265)
  context.font = 'bold 12px monospace'
  context.textAlign = 'center'
  context.textBaseline = 'middle'

  function lettersAlong(points, text, color) {
    const letters = Array.from(text || '?')
    context.fillStyle = color
    points.forEach(([x, y], i) => context.fillText(letters[i % letters.length], x, y))
  }
  function oval(x, y, width, height, text, color) {
    const count = Math.max(10, Math.round(Math.PI * (width + height) / 22))
    const points = Array.from({ length: count }, (_, i) => {
      const angle = i * Math.PI * 2 / count
      return [x + Math.cos(angle) * width / 2, y + Math.sin(angle) * height / 2]
    })
    lettersAlong(points, text, color)
  }

  // Read the duration from top to bottom along the stem.
  lettersAlong(Array.from({ length: 19 }, (_, i) => [300, 160 + i * 14]),
    `${track.duration ?? '?'}s·`, '#476b50')

  if (genre === 'jazz') {
    for (let level = 0; level < 7; level++) {
      const length = 70 - level * 7
      for (const side of [-1, 1]) {
        context.save()
        context.translate(300, 375 - level * 32)
        context.rotate(side * -0.4)
        oval(side * length / 2, 0, length, 18, leafText, palette.leaf)
        context.restore()
      }
    }
  } else if (genre === 'bossa nova') {
    // Sample the same two Bézier edges used by the illustrated leaves.
    function curve(a, b, c, d) {
      return Array.from({ length: 20 }, (_, i) => {
        const t = i / 19
        const u = 1 - t
        return [0, 1].map((axis) => u ** 3 * a[axis] + 3 * u ** 2 * t * b[axis]
          + 3 * u * t ** 2 * c[axis] + t ** 3 * d[axis])
      })
    }
    for (const offset of [-75, -45, 0, 45, 75]) {
      const tip = [300 + offset, 190 + Math.abs(offset) * 1.4]
      lettersAlong(curve([300, 420], [275, 350], [tip[0] - 18, tip[1] + 45], tip)
        .concat(curve(tip, [tip[0] + 18, tip[1] + 45], [325, 350], [300, 420])),
      leafText, palette.leaf)
    }
    for (let level = 0; level < 4; level++) {
      const y = 230 - level * 20
      const w = 24 - level * 4
      const points = []
      const vertices = [[300 - w, y], [300 + w, y], [300, y - 28]]
      for (let edge = 0; edge < 3; edge++) {
        const a = vertices[edge], b = vertices[(edge + 1) % 3]
        for (let i = 0; i < 4; i++) points.push([a[0] + (b[0] - a[0]) * i / 4, a[1] + (b[1] - a[1]) * i / 4])
      }
      lettersAlong(points, track.name, palette.flower)
    }
  } else {
    oval(255, 310, 90, 35, leafText, palette.leaf)
    oval(345, 250, 90, 35, leafText, palette.leaf)
    for (const [x, y] of [[280, 150], [320, 150], [300, 130], [300, 170]]) {
      oval(x, y, 40, 40, track.name, palette.flower)
    }
    oval(300, 150, 24, 24, track.artist, '#c49b50')
  }
  context.restore()
}

function drawDNA(p, track, palette, amount) {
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
  const genre = (track.genre ?? '').trim().toLowerCase()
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
