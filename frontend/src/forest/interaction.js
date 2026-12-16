import { FOREST, PLANT } from './constants'

export function updatePlantBounds(plants, width, height) {
  const sceneScale = Math.min(width / FOREST.reference.width, height / FOREST.reference.height)
  for (const plant of plants) {
    const scale = plant.scale * sceneScale
    const plantHeight = PLANT.bounds.height * scale * plant.heightScale
    const halfWidth = PLANT.bounds.halfWidth * scale
    const padding = FOREST.padding.edge
    plant.bounds = {
      x: halfWidth + padding + plant.x * (width - 2 * halfWidth - 2 * padding),
      y: plantHeight + padding + plant.y * (height - plantHeight - 2 * padding),
      height: plantHeight, halfWidth, scale,
    }
  }
}

export function findHoveredPlant(plants, pointer) {
  if (!pointer) return null
  let hovered = null
  let nearest = Infinity
  for (const plant of plants) {
    const { x, y, height, halfWidth } = plant.bounds
    if (Math.abs(pointer.x - x) > Math.max(halfWidth, FOREST.hitArea.minHalfWidth)
      || pointer.y < y - height || pointer.y > y) continue
    const distance = Math.hypot((pointer.x - x) / Math.max(halfWidth, FOREST.hitArea.minDimension),
      (pointer.y - (y - height / 2)) / Math.max(height, FOREST.hitArea.minDimension))
    if (distance < nearest) { nearest = distance; hovered = plant }
  }
  return hovered
}
