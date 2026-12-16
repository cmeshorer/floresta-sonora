import { FOREST, PLANT } from './constants'

export function updatePlantBounds(plants, width, height) {
  const sceneScale = Math.min(width / FOREST.width, height / FOREST.height)
  for (const plant of plants) {
    const scale = plant.scale * sceneScale
    const plantHeight = PLANT.height * scale * plant.heightScale
    const halfWidth = PLANT.halfWidth * scale
    const padding = FOREST.edgePadding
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
    if (Math.abs(pointer.x - x) > Math.max(halfWidth, 10)
      || pointer.y < y - height || pointer.y > y) continue
    const distance = Math.hypot((pointer.x - x) / Math.max(halfWidth, 1),
      (pointer.y - (y - height / 2)) / Math.max(height, 1))
    if (distance < nearest) { nearest = distance; hovered = plant }
  }
  return hovered
}
