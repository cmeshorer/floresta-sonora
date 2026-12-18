import { ANIMATION } from './forest/constants'
import { layoutCommunities } from './forest/layout'
import { updatePlantBounds, findHoveredPlant } from './forest/interaction'
import { renderPlant } from './forest/renderPlant'
import { drawLoupe } from './forest/loupe'
import { updateMotion } from './forest/motion'
import { sceneLight, cycleTime } from './forest/daylight'
import { drawFireflies } from './forest/atmosphere'

export function createForestSketch(tracks, container, onPlantHover, onLensOpen) {
  let plants = []
  let pointer = null
  let selectedPlant = null
  let lastSoundPlant = null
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
      canvas.elt.addEventListener('pointermove', (event) => {
        pointer = pointerPosition(event)
        const hovered = selectedPlant || scene?.querySelector('.forest-guides details[open]')
          ? null : findHoveredPlant(plants, pointer)
        if (hovered && hovered !== lastSoundPlant) {
          onPlantHover?.(hovered.track, cycleTime(p.millis()).hour)
        }
        lastSoundPlant = hovered
      })
      canvas.elt.addEventListener('pointerleave', () => { pointer = null; lastSoundPlant = null })
      function handleClick(event) {
        if (event.defaultPrevented) return
        if (selectedPlant) {
          selectedPlant = null
          return
        }
        if (event.target !== canvas.elt) return
        if (scene?.querySelector('.forest-guides details[open]')) return
        canvas.elt.focus({ preventScroll: true })
        updateMotion(plants, p.millis(), motionPreference.matches)
        selectedPlant = findHoveredPlant(plants, pointerPosition(event))
        if (selectedPlant) onLensOpen?.(selectedPlant.track, cycleTime(p.millis()).hour)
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
      lastSoundPlant = null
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
        scene.style.setProperty('--forest-menu-background', light.sky.toString())
        scene.style.setProperty('--forest-menu-text', light.ink.toString())
        scene.style.setProperty('--forest-menu-border', light.ink.toString())
        scene.style.colorScheme = light.hour < 6 || light.hour >= 18 ? 'dark' : 'light'
        lastUiUpdate = p.millis()
      }
      updateMotion(plants, p.millis(), motionPreference.matches)
      const hovered = findHoveredPlant(plants, pointer)
      p.drawingContext.canvas.style.cursor = selectedPlant || hovered
        ? 'url("/cursors/dragonfly.svg") 16 8, pointer'
        : 'default'

      const renderState = { light, hovered, selected: selectedPlant, reducedMotion: motionPreference.matches }
      for (const plant of plants) renderPlant(p, plant, renderState)
      drawFireflies(p, light.hour, motionPreference.matches)
      if (selectedPlant) drawLoupe(p, selectedPlant)
    }
  }
}
