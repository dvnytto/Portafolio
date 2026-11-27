const DIRS = [
  [1, 0], [0, 1], [-1, 0], [0, -1],
  [1, 1], [-1, -1], [1, -1], [-1, 1],
]

export function findPath(start, goal, canWalk) {
  if (start.x === goal.x && start.y === goal.y) return []
  if (!canWalk(goal.x, goal.y)) return null
  const key = (x, y) => x * 1000 + y
  const open = [{ x: start.x, y: start.y, g: 0, f: 0 }]
  const came = new Map()
  const cost = new Map([[key(start.x, start.y), 0]])
  const h = (x, y) => Math.max(Math.abs(x - goal.x), Math.abs(y - goal.y)) + Math.hypot(x - goal.x, y - goal.y) * 0.001
  let guard = 0
  while (open.length && guard++ < 5000) {
    let bi = 0
    for (let i = 1; i < open.length; i++) if (open[i].f < open[bi].f) bi = i
    const cur = open.splice(bi, 1)[0]
    if (cur.x === goal.x && cur.y === goal.y) {
      const path = []
      let k = key(cur.x, cur.y)
      let node = cur
      while (node) {
        path.unshift({ x: node.x, y: node.y })
        node = came.get(k)
        if (node) k = key(node.x, node.y)
      }
      path.shift()
      return path
    }
    for (const [dx, dy] of DIRS) {
      const nx = cur.x + dx
      const ny = cur.y + dy
      if (!canWalk(nx, ny)) continue
      if (dx && dy && (!canWalk(cur.x + dx, cur.y) || !canWalk(cur.x, cur.y + dy))) continue
      const g = cur.g + (dx && dy ? 1.0001 : 1)
      const k = key(nx, ny)
      if (cost.has(k) && cost.get(k) <= g) continue
      cost.set(k, g)
      came.set(k, cur)
      open.push({ x: nx, y: ny, g, f: g + h(nx, ny) })
    }
  }
  return null
}

export function dirFrom(dx, dy) {
  const sx = Math.sign(dx - dy)
  const sy = Math.sign(dx + dy)
  if (sy >= 0) return { view: 'front', flip: sx < 0 }
  return { view: 'back', flip: sx < 0 }
}
