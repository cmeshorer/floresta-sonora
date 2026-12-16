import { ANIMATION, COLORS } from './constants'

const stages = [COLORS.daylight.night, COLORS.daylight.dawn,
  COLORS.daylight.day, COLORS.daylight.dusk, COLORS.daylight.night]

export function cycleTime(elapsed) {
  const hour = (ANIMATION.daylight.startHour + elapsed / ANIMATION.daylight.cycleMs * 24) % 24
  const stage = Math.floor(hour / 6)
  const progress = (hour % 6) / 6
  // Smoothstep avoids abrupt changes at dawn, noon, dusk and midnight.
  return { hour, stage, blend: progress * progress * (3 - 2 * progress) }
}

export function sceneLight(p, elapsed) {
  const { hour, stage, blend } = cycleTime(elapsed)
  const from = stages[stage]
  const to = stages[stage + 1]
  const mix = (key) => p.lerpColor(p.color(from[key]), p.color(to[key]), blend)
  return {
    hour, sky: mix('sky'), ink: mix('ink'), tint: mix('tint'),
    strength: p.lerp(from.strength, to.strength, blend),
  }
}

export function lightPalette(p, palette, light) {
  return {
    leaf: p.lerpColor(p.color(palette.leaf), light.tint, light.strength),
    flower: p.lerpColor(p.color(palette.flower), light.tint, light.strength),
  }
}
