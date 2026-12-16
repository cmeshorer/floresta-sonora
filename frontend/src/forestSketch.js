import { COLORS, PLANT, ANIMATION } from './forest/constants'
import { layoutCommunities } from './forest/layout'
import { updatePlantBounds, findHoveredPlant } from './forest/interaction'
import { drawPlant, drawDNA } from './forest/plants'
import { drawLoupe } from './forest/loupe'

export function createForestSketch(tracks, container) {
  let plants = []
  let pointer = null

  return (p) => {
    function layout() {
      plants = layoutCommunities(tracks, p.width / p.height)
      updatePlantBounds(plants, p.width, p.height)
    }

    p.setup = () => {
      const canvas = p.createCanvas(container.clientWidth, container.clientHeight)
      canvas.elt.addEventListener('pointermove', (event) => {
        const bounds = canvas.elt.getBoundingClientRect()
        pointer = {
          x: (event.clientX - bounds.left) * p.width / bounds.width,
          y: (event.clientY - bounds.top) * p.height / bounds.height,
        }
      })
      canvas.elt.addEventListener('pointerleave', () => { pointer = null })
      layout()
      p.describe('One plant per song, spread across the forest with loosely related musical neighbors. A genre legend is available below the forest.')
      p.frameRate(ANIMATION.frameRate)
    }

    p.windowResized = () => {
      pointer = null
      p.resizeCanvas(container.clientWidth, container.clientHeight, true)
      layout()
    }

    p.draw = () => {
      p.background(COLORS.background.page)
      const hovered = findHoveredPlant(plants, pointer)
      p.cursor(hovered ? 'pointer' : 'default')

      for (const plant of plants) {
        const { track, palette, heightScale, bounds } = plant
        plant.reveal = p.lerp(plant.reveal, plant === hovered ? 1 : 0, ANIMATION.reveal.speed)
        p.push()
        p.translate(bounds.x, bounds.y)
        p.scale(bounds.scale, bounds.scale * heightScale)
        p.translate(-PLANT.root.x, -PLANT.root.y)
        p.drawingContext.globalAlpha = 1 - plant.reveal * ANIMATION.reveal.fadeAmount
        drawPlant(p, track.genre, palette)
        p.drawingContext.globalAlpha = 1
        if (plant.reveal > ANIMATION.reveal.threshold) drawDNA(p, track, palette, plant.reveal)
        p.pop()
      }
      if (hovered) drawLoupe(p, hovered)
    }
  }
}
