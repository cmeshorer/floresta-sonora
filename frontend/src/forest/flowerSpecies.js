import { COLORS, PLANT } from './constants'
import { flowerLeaves } from './geometry'

// Stylized botanical silhouettes, all using the shared root and drawing bounds.
function stemAndLeaves(p, palette, broad = false) {
  p.stroke(COLORS.plant.stem)
  p.strokeWeight(PLANT.stroke.stem)
  p.line(PLANT.root.x, PLANT.root.y, PLANT.root.x, 170)
  p.fill(palette.leaf)
  p.strokeWeight(PLANT.stroke.vein)
  for (const leaf of flowerLeaves) {
    p.ellipse(leaf.x, leaf.y, leaf.width, broad ? 65 : 28)
    p.line(leaf.veinStart, leaf.y, leaf.veinEnd, leaf.y)
  }
}

function bloomAt(p, x, y, bloom, draw) {
  p.push()
  p.translate(x, y)
  p.scale(p.lerp(0.35, 1, bloom), p.lerp(0.7, 1, bloom))
  draw()
  p.pop()
}

function orchid(p, palette, bloom) {
  stemAndLeaves(p, palette)
  for (const [x, y] of [[275, 175], [325, 215]]) {
    p.stroke(COLORS.plant.stem)
    p.line(300, y + 30, x, y)
    bloomAt(p, x, y, bloom, () => {
      p.noStroke()
      p.fill(palette.flower)
      for (let petal = 0; petal < 5; petal++) {
        p.push()
        p.rotate(petal * Math.PI * 2 / 5)
        p.ellipse(0, -19, 24, 43)
        p.pop()
      }
      p.fill(COLORS.plant.flowerCenter)
      p.ellipse(0, 9, 20, 27)
    })
  }
}

function heliconia(p, palette, bloom) {
  stemAndLeaves(p, palette, true)
  p.noStroke()
  p.fill(palette.flower)
  for (let tier = 0; tier < 4; tier++) {
    const side = tier % 2 ? 1 : -1
    const y = 160 + tier * 30
    const reach = p.lerp(18, 60 - tier * 5, bloom)
    p.triangle(300, y + 25, 300 + side * reach, y - 10, 300 + side * reach * 0.7, y + 22)
    p.fill(COLORS.plant.flowerCenter)
    p.circle(300 + side * reach, y - 10, 7)
    p.fill(palette.flower)
  }
}

function anthurium(p, palette, bloom) {
  stemAndLeaves(p, palette, true)
  bloomAt(p, 300, 180, bloom, () => {
    p.noStroke()
    p.fill(palette.flower)
    p.beginShape()
    p.vertex(0, -12)
    p.bezierVertex(-65, -70, -68, 0, 0, 62)
    p.bezierVertex(68, 0, 65, -70, 0, -12)
    p.endShape(p.CLOSE)
    p.stroke(COLORS.plant.flowerCenter)
    p.strokeWeight(7)
    p.line(0, 28, 8, -39)
  })
}

function grass(p, palette, bloom) {
  p.noFill()
  for (const offset of [-65, -32, 0, 32, 65]) {
    const tipY = 150 + Math.abs(offset) * 0.7
    p.stroke(palette.leaf)
    p.strokeWeight(2)
    p.bezier(300, 420, 300 + offset * 0.2, 330, 300 + offset, 230, 300 + offset, tipY)
    p.stroke(palette.flower)
    const spread = p.lerp(5, 14, bloom)
    for (let seed = 0; seed < 7; seed++) {
      const y = tipY + seed * 9
      p.line(300 + offset, y, 300 + offset - spread, y - 8)
      p.line(300 + offset, y, 300 + offset + spread, y - 8)
    }
  }
}

function passionflower(p, palette, bloom) {
  stemAndLeaves(p, palette)
  bloomAt(p, 300, 175, bloom, () => {
    p.noStroke()
    p.fill(palette.flower)
    for (let petal = 0; petal < 10; petal++) {
      p.push()
      p.rotate(petal * Math.PI / 5)
      p.ellipse(0, -28, 15, 44)
      p.pop()
    }
    p.stroke(palette.leaf)
    p.strokeWeight(1)
    for (let ray = 0; ray < 24; ray++) {
      const angle = ray * Math.PI / 12
      p.line(0, 0, Math.cos(angle) * 30, Math.sin(angle) * 30)
    }
    p.noStroke()
    p.fill(COLORS.plant.flowerCenter)
    p.circle(0, 0, 19)
  })
}

export const flowerRenderers = { orchid, heliconia, anthurium, grass, passionflower }
