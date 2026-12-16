import { ANIMATION, PLANT } from './constants'
import { lightPalette } from './daylight'
import { drawPlant, drawDNA } from './plants'

export function renderPlant(p, plant, { light, hovered, selected, reducedMotion }) {
  const { track, heightScale, bounds } = plant
  const palette = lightPalette(p, plant.palette, light)
  const active = plant === hovered || plant === selected
  const bloomStep = Math.min(1, p.deltaTime / ANIMATION.bloom.duration)
  plant.bloom = reducedMotion ? Number(active)
    : Math.max(0, Math.min(1, (plant.bloom ?? 0) + (active ? bloomStep : -bloomStep)))
  plant.reveal = reducedMotion ? Number(plant === selected)
    : p.lerp(plant.reveal, plant === selected ? 1 : 0, ANIMATION.reveal.speed)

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
