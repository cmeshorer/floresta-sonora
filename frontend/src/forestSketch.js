import { PLANT, ANIMATION } from './forest/constants'
import { layoutCommunities } from './forest/layout'
import { updatePlantBounds, findHoveredPlant } from './forest/interaction'
import { drawPlant, drawDNA } from './forest/plants'
import { drawLoupe } from './forest/loupe'
import { updateMotion } from './forest/motion'
import { sceneLight, lightPalette } from './forest/daylight'
import { drawFireflies } from './forest/atmosphere'

export function createForestSketch(tracks, container) {
  let plants = []
  let pointer = null
  let selectedPlant = null
  let lastUiUpdate = -Infinity
  const scene = container.closest('.forest-scene')
  const previousBackground = document.body.style.getPropertyValue('--forest-background')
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
        if (previousBackground) document.body.style.setProperty('--forest-background', previousBackground)
        else document.body.style.removeProperty('--forest-background')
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
      const light = sceneLight(p, p.millis())
      p.background(light.sky)
      if (scene && p.millis() - lastUiUpdate >= ANIMATION.daylight.uiIntervalMs) {
        document.body.style.setProperty('--forest-background', light.sky.toString())
        scene.style.setProperty('--color-paper', light.sky.toString())
        scene.style.setProperty('--color-overlay', light.sky.toString())
        scene.style.setProperty('--color-ink', light.ink.toString())
        scene.style.setProperty('--color-muted', light.ink.toString())
        scene.style.setProperty('--color-control-border', light.tint.toString())
        lastUiUpdate = p.millis()
      }
      updateMotion(plants, p.millis(), motionPreference.matches)
      const hovered = findHoveredPlant(plants, pointer)
      p.cursor(hovered ? 'pointer' : 'default')

      for (const plant of plants) {
        const { track, heightScale, bounds } = plant
        const palette = lightPalette(p, plant.palette, light)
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
        const depthOpacity = ANIMATION.depth.farOpacity + plant.depth * (1 - ANIMATION.depth.farOpacity)
        p.drawingContext.globalAlpha = depthOpacity * (1 - plant.reveal * ANIMATION.reveal.fadeAmount)
        drawPlant(p, track.genre, palette, plant.bloom)
        p.drawingContext.globalAlpha = 1
        if (plant.reveal > ANIMATION.reveal.threshold) drawDNA(p, track, palette, plant.reveal)
        p.pop()
      }
      drawFireflies(p, light.hour, motionPreference.matches)
      if (selectedPlant) drawLoupe(p, selectedPlant)
    }
  }
}
