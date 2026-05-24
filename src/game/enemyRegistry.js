// Global registry: zombies register themselves so Player can raycast-hit them
// id -> { getPos: () => {x,y,z}, onHit: (dmg) => void, radius: number }
export const enemyRegistry = new Map()

export function registerEnemy(id, getPos, onHit, radius = 0.9) {
  enemyRegistry.set(id, { getPos, onHit, radius })
}

export function unregisterEnemy(id) {
  enemyRegistry.delete(id)
}
