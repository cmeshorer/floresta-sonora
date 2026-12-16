import { COLORS, PLANT, ANIMATION } from './forest/constants'
import { layoutCommunities } from './forest/layout'
import { updatePlantBounds, findHoveredPlant } from './forest/interaction'
import { drawPlant, drawDNA } from './forest/plants'
import { drawLoupe } from './forest/loupe'
import { updateMotion } from './forest/motion'

export function createForestSketch(tracks, container) {
  let plants = []
  let pointer = null
  let selectedPlant = null
  const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)')

  return (p) => {
    function layout() {
      const selectedTrack = selectedPlant?.track
      plants = layoutCommunities(tracks, p.width / p.height)
      updatePlantBounds(plants, p.width, p.height)
      selectedPlant = plants.find((plant) => plant.track === selectedTrack) ?? null
    }

    p.setup = () => {
      const canvas = p.createCanvas(container.clientWidth, container.clientHeight)
      canvas.elt.tabIndex = 0
      canvas.elt.setAttribute('aria-label', 'Musical forest. Click a plant to inspect it. Press Escape to close the lens.')
      function pointerPosition(event) {
        const bounds = canvas.elt.getBoundingClientRect()
        return {
          x: (event.clientX - bounds.left) * p.width / bounds.width,
          y: (event.clientY - bounds.top) * p.height / bounds.height,
        }
      }
      canvas.elt.addEventListener('pointermove', (event) => { pointer = pointerPosition(event) })
      canvas.elt.addEventListener('pointerleave', () => { pointer = null })
      function handleClick(event) {
        if (selectedPlant) {
          selectedPlant = null
          return
        }
        if (event.target !== canvas.elt) return
        canvas.elt.focus({ preventScroll: true })
        updateMotion(plants, p.millis(), motionPreference.matches)
        selectedPlant = findHoveredPlant(plants, pointerPosition(event))
      }
      document.addEventListener('click', handleClick)
      const removeSketch = p.remove.bind(p)
      p.remove = () => {
        document.removeEventListener('click', handleClick)
        removeSketch()
      }
      canvas.elt.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') selectedPlant = null
      })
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
      updateMotion(plants, p.millis(), motionPreference.matches)
      const hovered = findHoveredPlant(plants, pointer)
      p.cursor(hovered ? 'pointer' : 'default')

      for (const plant of plants) {
        const { track, palette, heightScale, bounds } = plant
        const active = plant === hovered || plant === selectedPlant
        const bloomStep = Math.min(1, p.deltaTime / ANIMATION.bloom.duration)
        plant.bloom = motionPreference.matches ? Number(active)
          : Math.max(0, Math.min(1, (plant.bloom ?? 0) + (active ? bloomStep : -bloomStep)))
        plant.reveal = motionPreference.matches ? Number(plant === selectedPlant)
          : p.lerp(plant.reveal, plant === selectedPlant ? 1 : 0, ANIMATION.reveal.speed)
        p.push()
        p.translate(bounds.x, bounds.y)
        // Shear around the root: the base stays still while the crown sways.
        p.applyMatrix(1, 0, plant.sway, 1, 0, 0)
        p.scale(bounds.scale * plant.growth, bounds.scale * heightScale * plant.growth)
        p.translate(-PLANT.root.x, -PLANT.root.y)
        p.drawingContext.globalAlpha = 1 - plant.reveal * ANIMATION.reveal.fadeAmount
        drawPlant(p, track.genre, palette, plant.bloom)
        p.drawingContext.globalAlpha = 1
        if (plant.reveal > ANIMATION.reveal.threshold) drawDNA(p, track, palette, plant.reveal)
        p.pop()
      }
      if (selectedPlant) drawLoupe(p, selectedPlant)
    }
  }
}
