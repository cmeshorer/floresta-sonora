export const ANIMATION = {
  frameRate: 30,
  depth: { farScale: 0.7, nearScale: 1.12, farOpacity: 0.55 },
  fireflies: {
    count: 28, drift: 18, speed: 0.22, visibilityThreshold: 0.01,
    spread: { x: 0.618, y: 0.754, yOffset: 0.2, phase: 2.4 },
    verticalSpeedRatio: 0.7,
    pulse: { static: 0.75, baseline: 0.65, amplitude: 0.35, speed: 1.2 },
    glow: { size: 14, opacity: 25 },
    core: { size: 3, opacity: 210 },
  },
  daylight: { cycleMs: 300000, startHour: 11, uiIntervalMs: 100 },
  growth: { duration: 2400, stagger: 1400 },
  wind: {
    amplitude: 0.09, speed: 0.8, detail: 0.02, phaseSpread: 8,
    gust: { strength: 0.075, speed: 0.4, travel: 5 },
  },
  bloom: { duration: 450, closedScale: 0.3 },
  reveal: { speed: 0.18, fadeAmount: 0.65, threshold: 0.01 },
  lens: { initialScale: 0.8, growth: 0.2, specimenOpacity: 0.25 },
}
