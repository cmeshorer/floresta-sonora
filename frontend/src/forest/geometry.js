import { PLANT } from './constants'

// Shared by the illustration and its metadata labels in the lens.
export const fernLeaves = Array.from({ length: PLANT.fern.levels }, (_, level) =>
  [-1, 1].map((side) => ({
    side,
    y: PLANT.fern.baseY - level * PLANT.fern.levelGap,
    length: PLANT.fern.leaf.length - level * PLANT.fern.leaf.taper,
    angle: side * PLANT.fern.leaf.angle,
  }))).flat()

export const flowerLeaves = [
  { x: 255, y: 310, width: 90, height: 35, veinStart: 215, veinEnd: 295 },
  { x: 345, y: 250, width: 90, height: 35, veinStart: 305, veinEnd: 385 },
]
