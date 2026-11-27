export const HAND_W = 72
export const HAND_H = 96
export const PALM = { x0: 13, y0: 40, x1: 61, y1: 82 }

function segDist(px, py, ax, ay, bx, by) {
  const dx = bx - ax
  const dy = by - ay
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1)))
  return Math.hypot(px - (ax + dx * t), py - (ay + dy * t))
}

function roundRect(px, py, x0, y0, x1, y1, r) {
  const cx = Math.max(x0 + r, Math.min(x1 - r, px))
  const cy = Math.max(y0 + r, Math.min(y1 - r, py))
  return Math.hypot(px - cx, py - cy) <= r
}

const FINGERS = [
  { ax: 20, ay: 46, bx: 19, by: 15, r: 5 },
  { ax: 31, ay: 44, bx: 31, by: 7, r: 5.2 },
  { ax: 42, ay: 44, bx: 43, by: 10, r: 5 },
  { ax: 53, ay: 48, bx: 55, by: 21, r: 4.4 },
]
const THUMB = { ax: 18, ay: 70, bx: 5, by: 46, r: 5.4 }

function skin(x, y) {
  if (roundRect(x, y, PALM.x0, PALM.y0 - 4, PALM.x1, PALM.y1 + 4, 11)) return 'palm'
  for (let i = 0; i < FINGERS.length; i++) {
    const f = FINGERS[i]
    if (segDist(x, y, f.ax, f.ay, f.bx, f.by) <= f.r) return `f${i}`
  }
  if (segDist(x, y, THUMB.ax, THUMB.ay, THUMB.bx, THUMB.by) <= THUMB.r) return 'thumb'
  return null
}

function sleeve(x, y) {
  return x >= 17 && x < 58 && y >= 83 && y < 96
}

export function paintHand(canvas) {
  canvas.width = HAND_W
  canvas.height = HAND_H
  const g = canvas.getContext('2d')
  const part = []
  for (let y = 0; y < HAND_H; y++) {
    part[y] = []
    for (let x = 0; x < HAND_W; x++) {
      const s = sleeve(x, y) ? 'sleeve' : skin(x + 0.5, y + 0.5)
      part[y][x] = s
    }
  }
  const at = (x, y) => (x < 0 || y < 0 || x >= HAND_W || y >= HAND_H ? null : part[y][x])
  const put = (x, y, c) => {
    g.fillStyle = c
    g.fillRect(x, y, 1, 1)
  }
  for (let y = 0; y < HAND_H; y++) {
    for (let x = 0; x < HAND_W; x++) {
      const p = at(x, y)
      if (!p) {
        if (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1)) put(x, y, '#4a2c1a')
        continue
      }
      if (p === 'sleeve') {
        const band = y < 86 ? '#f4f4f4' : y < 88 ? '#c9d2dc' : (x + y) % 6 === 0 ? '#3a74d9' : '#2a62c9'
        put(x, y, band)
        continue
      }
      const edgeR = at(x + 1, y) !== p || at(x + 2, y) !== p
      const edgeL = at(x - 1, y) !== p
      const edgeT = at(x, y - 1) !== p
      let c = '#f6d2b0'
      if (edgeR) c = '#e0b08a'
      else if (edgeL || edgeT) c = '#fde6cf'
      if (p !== 'palm' && at(x, y + 1) === 'palm' && at(x, y + 2) === 'palm' && y < PALM.y0 + 2) c = '#e0b08a'
      put(x, y, c)
    }
  }
  for (let x = 0; x < HAND_W; x++) {
    for (let y = 0; y < HAND_H; y++) {
      const p = at(x, y)
      if (!p || p === 'sleeve') continue
      const below = at(x, y + 1)
      if (p.startsWith('f') && below === 'palm' && y >= PALM.y0 - 6) put(x, y, '#d9a47c')
      if (p === 'thumb' && (at(x + 1, y) === 'palm' || at(x + 1, y + 1) === 'palm')) put(x, y, '#d9a47c')
    }
  }
  for (let i = 0; i < FINGERS.length; i++) {
    const f = FINGERS[i]
    for (const k of [0.42, 0.7]) {
      const cy = Math.round(f.ay + (f.by - f.ay) * k)
      const cx = Math.round(f.ax + (f.bx - f.ax) * k)
      for (let dx = -2; dx <= 1; dx++) if (at(cx + dx, cy) === `f${i}`) put(cx + dx, cy, '#e8bc96')
    }
  }
  return g
}
