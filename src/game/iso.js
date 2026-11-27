export const TW = 32
export const TH = 16
export const HW = 16
export const HH = 8

export function proj(x, y, z = 0) {
  return { x: (x - y) * HW, y: (x + y) * HH - z }
}

export function unproj(sx, sy) {
  return { x: (sy / HH + sx / HW) / 2, y: (sy / HH - sx / HW) / 2 }
}

export function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16)
  const f = (c) => Math.max(0, Math.min(255, Math.round(c + amt * (amt > 0 ? 255 - c : c))))
  const r = f((n >> 16) & 255)
  const g = f((n >> 8) & 255)
  const b = f(n & 255)
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`
}

export function px(ctx, x, y, w, h, color) {
  ctx.fillStyle = color
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h))
}

export function diamond(ctx, sx, sy, color) {
  ctx.fillStyle = color
  for (let r = 0; r < TH; r++) {
    const half = r < HH ? (r + 1) * 2 : (TH - r) * 2
    ctx.fillRect(sx - half, sy + r, half * 2, 1)
  }
}

export function diamondEdges(ctx, sx, sy, color) {
  ctx.fillStyle = color
  for (let r = 0; r < HH; r++) {
    const half = (r + 1) * 2
    ctx.fillRect(sx - half, sy + r, 2, 1)
    ctx.fillRect(sx + half - 2, sy + r, 2, 1)
  }
}

export function diamondOutline(ctx, sx, sy, color) {
  ctx.fillStyle = color
  for (let r = 0; r < TH; r++) {
    const half = r < HH ? (r + 1) * 2 : (TH - r) * 2
    ctx.fillRect(sx - half, sy + r, 2, 1)
    ctx.fillRect(sx + half - 2, sy + r, 2, 1)
  }
}

function edgeX(a, b, y) {
  if (b.y === a.y) return a.x
  return a.x + ((b.x - a.x) * (y - a.y)) / (b.y - a.y)
}

export function quad(ctx, x0, y0, x1, y1, z, color, ox = 0, oy = 0) {
  const B = proj(x0, y0, z)
  const R = proj(x1, y0, z)
  const F = proj(x1, y1, z)
  const L = proj(x0, y1, z)
  ctx.fillStyle = color
  const top = Math.round(B.y)
  const bot = Math.round(F.y)
  for (let y = top; y < bot; y++) {
    const yy = y + 0.5
    const xl = yy < L.y ? edgeX(B, L, yy) : edgeX(L, F, yy)
    const xr = yy < R.y ? edgeX(B, R, yy) : edgeX(R, F, yy)
    const a = Math.round(xl)
    const b = Math.round(xr)
    if (b > a) ctx.fillRect(a + ox, y + oy, b - a, 1)
  }
}

export function leftFace(x0, x1, y1, z) {
  const L = proj(x0, y1, z)
  const F = proj(x1, y1, z)
  return { ax: L.x, ay: L.y, len: F.x - L.x, dir: 1 }
}

export function rightFace(x1, y0, y1, z) {
  const F = proj(x1, y1, z)
  const R = proj(x1, y0, z)
  return { ax: F.x, ay: F.y, len: R.x - F.x, dir: -1 }
}

export function faceRect(ctx, f, u0, u1, v0, v1, color, ox = 0, oy = 0) {
  ctx.fillStyle = color
  const a = Math.round(f.ax + u0)
  const b = Math.round(f.ax + u1)
  for (let x = a; x < b; x++) {
    const base = Math.round(f.ay + (f.dir * (x - f.ax)) / 2)
    ctx.fillRect(x + ox, base - Math.round(v1) + oy, 1, Math.round(v1 - v0))
  }
}

export function box(ctx, b, ox = 0, oy = 0) {
  const { x0, y0, x1, y1, z = 0, h, color } = b
  const left = b.left || shade(color, -0.12)
  const right = b.right || shade(color, -0.3)
  const top = b.top || shade(color, 0.15)
  const lf = leftFace(x0, x1, y1, z)
  const rf = rightFace(x1, y0, y1, z)
  faceRect(ctx, lf, 0, lf.len, 0, h, left, ox, oy)
  faceRect(ctx, rf, 0, rf.len, 0, h, right, ox, oy)
  quad(ctx, x0, y0, x1, y1, z + h, top, ox, oy)
  return { lf: { ...lf, ay: lf.ay }, rf }
}

export function circle(ctx, cx, cy, r, color) {
  ctx.fillStyle = color
  for (let y = -r; y <= r; y++) {
    const w = Math.round(Math.sqrt(r * r - y * y) * 1.05)
    ctx.fillRect(Math.round(cx - w), Math.round(cy + y), w * 2 + 1, 1)
  }
}

export function ellipse(ctx, cx, cy, rx, ry, color) {
  ctx.fillStyle = color
  for (let y = -ry; y <= ry; y++) {
    const w = Math.round(rx * Math.sqrt(1 - (y * y) / (ry * ry)))
    ctx.fillRect(Math.round(cx - w), Math.round(cy + y), w * 2, 1)
  }
}
