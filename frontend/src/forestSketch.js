export function createForestSketch(tracks) {
  return (p) => {
    p.setup = () => {
      p.createCanvas(600, 500)
      p.describe('Green stems, oval leaves and pink flowers, one plant per song.')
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
        drawPlant(p)
        p.pop()
      }
    }
  }
}

function drawPlant(p) {
  // Instance mode: drawing functions live on p, not the global scope.
  p.stroke('#476b50')
  p.strokeWeight(3)
  p.line(300, 420, 300, 160)
  p.fill('#809b72')
  p.ellipse(255, 310, 90, 35)
  p.ellipse(345, 250, 90, 35)
  p.strokeWeight(1)
  p.line(215, 310, 295, 310)
  p.line(305, 250, 385, 250)
  p.noStroke()
  p.fill('#c58e96')
  p.circle(280, 150, 40)
  p.circle(320, 150, 40)
  p.circle(300, 130, 40)
  p.circle(300, 170, 40)
  p.fill('#c49b50')
  p.circle(300, 150, 24)
}
