import { ANIMATION } from './constants'

export function updateMotion(plants, elapsed, reducedMotion) {
  for (const plant of plants) {
    const delay = (plant.x * 0.4 + plant.y * 0.6) * ANIMATION.growth.stagger
    const progress = reducedMotion ? 1
      : Math.max(0, Math.min(1, (elapsed - delay) / ANIMATION.growth.duration))
    plant.growth = 1 - (1 - progress) ** 3
    const phase = plant.x * ANIMATION.wind.phaseSpread + plant.y * 3
    const time = elapsed / 1000
    // A broad gust passes across the scene, on top of each plant's own sway.
    const gust = Math.sin(time * ANIMATION.wind.gust.speed - plant.x * ANIMATION.wind.gust.travel)
      * ANIMATION.wind.gust.strength
    plant.sway = reducedMotion ? 0
      : Math.sin(time * ANIMATION.wind.speed + phase) * ANIMATION.wind.amplitude
        + Math.sin(time * 1.1 + phase * 2) * ANIMATION.wind.detail
        + gust
  }
}
