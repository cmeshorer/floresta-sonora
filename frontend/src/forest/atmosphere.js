import { ANIMATION, COLORS } from './constants'

export function nightVisibility(hour) {
  return Math.max(0, Math.cos(hour / 24 * Math.PI * 2))
}

export function drawFireflies(p, hour, reducedMotion) {
  const visibility = nightVisibility(hour)
  if (visibility <= 0.01) return
  const settings = ANIMATION.fireflies
  const time = reducedMotion ? 0 : p.millis() / 1000
  p.push()
  p.noStroke()
  for (let i = 0; i < settings.count; i++) {
    // Stable seeds: particles don't jump or regenerate on each frame.
    const phase = i * 2.4
    const x = (((i * 0.618) % 1) * p.width
      + Math.sin(time * settings.speed + phase) * settings.drift + p.width) % p.width
    const y = (((i * 0.754 + 0.2) % 1) * p.height
      + Math.cos(time * settings.speed * 0.7 + phase) * settings.drift + p.height) % p.height
    const pulse = reducedMotion ? 0.75 : 0.65 + Math.sin(time * 1.2 + phase) * 0.35
    const color = p.color(COLORS.firefly)
    color.setAlpha(25 * visibility * pulse)
    p.fill(color)
    p.circle(x, y, settings.glowSize)
    color.setAlpha(210 * visibility * pulse)
    p.fill(color)
    p.circle(x, y, settings.coreSize)
  }
  p.pop()
}
