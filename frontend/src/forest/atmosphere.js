import { ANIMATION, COLORS } from './constants'

export function nightVisibility(hour) {
  return Math.max(0, Math.cos(hour / 24 * Math.PI * 2))
}

export function drawFireflies(p, hour, reducedMotion) {
  const visibility = nightVisibility(hour)
  const settings = ANIMATION.fireflies
  if (visibility <= settings.visibilityThreshold) return
  const { spread, pulse, glow, core } = settings
  const time = reducedMotion ? 0 : p.millis() / 1000
  p.push()
  p.noStroke()
  for (let i = 0; i < settings.count; i++) {
    // Stable seeds: particles don't jump or regenerate on each frame.
    const phase = i * spread.phase
    const x = (((i * spread.x) % 1) * p.width
      + Math.sin(time * settings.speed + phase) * settings.drift + p.width) % p.width
    const y = (((i * spread.y + spread.yOffset) % 1) * p.height
      + Math.cos(time * settings.speed * settings.verticalSpeedRatio + phase) * settings.drift + p.height) % p.height
    const brightness = reducedMotion ? pulse.static
      : pulse.baseline + Math.sin(time * pulse.speed + phase) * pulse.amplitude
    const color = p.color(COLORS.firefly)
    color.setAlpha(glow.opacity * visibility * brightness)
    p.fill(color)
    p.circle(x, y, glow.size)
    color.setAlpha(core.opacity * visibility * brightness)
    p.fill(color)
    p.circle(x, y, core.size)
  }
  p.pop()
}
