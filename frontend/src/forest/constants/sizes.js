// Scene dimensions, species geometry and lens typography.
export const FOREST = {
  reference: { width: 600, height: 500 },
  plant: { scale: 0.23 },
  padding: { edge: 4 },
  layout: { jitter: 0.12, columnPhase: 5, rowPhase: 2 },
  hitArea: { minHalfWidth: 10, minDimension: 1 },
}
export const PLANT = {
  root: { x: 300, y: 420 },
  bounds: { height: 310, halfWidth: 94 },
  stroke: { stem: 3, vein: 1 },
  fern: {
    levels: 7, baseY: 375, levelGap: 32,
    leaf: { length: 70, taper: 7, height: 18, angle: -0.4 },
  },
  bromeliad: { offsets: [-75, -45, 0, 45, 75] },
}
export const LOUPE = {
  circle: { radius: 220, diameter: 432 },
  placement: { margin: 10, gap: 12 },
  shadow: { blur: 35 },
  specimen: { scale: { x: 1.35, y: 0.88 }, origin: { x: 300, y: 245 } },
  text: {
    title: { size: 18, minSize: 10, maxLines: 3, width: 230, y: -165, lineGap: 2 },
    artist: { font: '14px Georgia', width: 230, gap: 20 },
    plant: { font: 'bold 12px monospace', spacing: 15, widthScale: 1.5, sourceTop: 110, bottom: 170, headingGap: 25, flowerLetters: 28 },
    leaf: { font: 'bold 15px monospace', width: 64 },
    duration: {
      font: 'bold 17px monospace', y: 90, textWidth: 154,
      box: { maxWidth: 166, padding: 12, halfHeight: 11, height: 22 },
    },
  },
}
