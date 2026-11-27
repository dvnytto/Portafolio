import { proj, px, box, quad, faceRect, circle, ellipse, shade, leftFace, rightFace } from './iso.js'

export function facePoint(f, u, v) {
  return { x: f.ax + u, y: f.ay + (f.dir * u) / 2 - v }
}

export function windowOn(ctx, f, u0, u1, v0, v1, glass = '#6fa8dc', frame = '#ffffff') {
  faceRect(ctx, f, u0 - 1, u1 + 1, v0 - 2, v0, shade(frame, -0.25))
  faceRect(ctx, f, u0, u1, v0, v1, frame)
  faceRect(ctx, f, u0 + 1, u1 - 1, v0 + 1, v1 - 1, glass)
  faceRect(ctx, f, u0 + 2, u0 + 3, v1 - 6, v1 - 2, shade(glass, 0.55))
  const m = Math.round((u0 + u1) / 2)
  faceRect(ctx, f, m, m + 1, v0 + 1, v1 - 1, frame)
}

export function tree(ctx, x, y, t, tone = '#3f8f3a') {
  const p = proj(x + 0.5, y + 0.5)
  ellipse(ctx, p.x, p.y, 10, 4, 'rgba(0,0,0,0.18)')
  px(ctx, p.x - 2, p.y - 16, 5, 16, '#7a4f2a')
  px(ctx, p.x - 2, p.y - 16, 2, 16, '#946238')
  const sway = Math.round(Math.sin(t * 1.3 + x * 2 + y) * 0.6)
  circle(ctx, p.x + sway, p.y - 30, 13, shade(tone, -0.25))
  circle(ctx, p.x - 3 + sway, p.y - 33, 10, tone)
  circle(ctx, p.x + 5 + sway, p.y - 25, 7, tone)
  circle(ctx, p.x - 5 + sway, p.y - 37, 5, shade(tone, 0.25))
  px(ctx, p.x - 7 + sway, p.y - 38, 2, 2, shade(tone, 0.45))
}

export function lamp(ctx, x, y, t) {
  const p = proj(x + 0.5, y + 0.5)
  ellipse(ctx, p.x, p.y, 5, 2, 'rgba(0,0,0,0.2)')
  px(ctx, p.x - 2, p.y - 3, 4, 3, '#2d3440')
  px(ctx, p.x - 1, p.y - 44, 2, 42, '#3a4252')
  px(ctx, p.x - 4, p.y - 50, 8, 6, '#2d3440')
  const glow = 0.75 + Math.sin(t * 2) * 0.1
  px(ctx, p.x - 3, p.y - 49, 6, 4, `rgba(255, 226, 122, ${glow})`)
  px(ctx, p.x - 2, p.y - 53, 4, 3, '#2d3440')
}

const FW = 33
const FH = 22
const SIMBOLOS = new Set(['13,7', '13,8', '14,8', '18,7', '19,7', '18,8', '19,8', '13,12', '14,12', '13,13', '14,13', '19,12', '18,13', '19,13', '20,13'])

const WENUFOYE = (() => {
  const cols = []
  for (let x = 0; x < FW; x++) {
    const col = []
    for (let y = 0; y < FH; y++) {
      let c
      if (y < 3 || y >= FH - 3) {
        const yy = y < 3 ? y : y - (FH - 3)
        const m = x % 4
        c = (yy === 1 && m !== 0) || (yy !== 1 && m === 2) ? '#ffffff' : '#111111'
      } else if (y < 8) c = '#5f98d1'
      else if (y < 14) c = '#008000'
      else c = '#c90000'
      const d = Math.hypot(x + 0.5 - 16.5, y + 0.5 - 10.5)
      if (d <= 5.4) {
        c = d > 4.5 || x === 16 || y === 10 || SIMBOLOS.has(`${x},${y}`) ? '#b22222' : '#ffd700'
      }
      col.push(c)
    }
    cols.push(col)
  }
  const dark = cols.map((col) => col.map((c) => shade(c, -0.18)))
  return { cols, dark }
})()

export function flag(ctx, x, y, t) {
  const p = proj(x + 0.5, y + 0.5)
  ellipse(ctx, p.x, p.y, 5, 2, 'rgba(0,0,0,0.2)')
  px(ctx, p.x - 3, p.y - 4, 6, 4, '#9aa3ad')
  px(ctx, p.x - 1, p.y - 80, 2, 78, '#dfe4ea')
  px(ctx, p.x, p.y - 80, 1, 78, '#aab3bd')
  px(ctx, p.x - 2, p.y - 83, 4, 3, '#f2c14e')
  const fx = p.x + 1
  const fy = p.y - 79
  WENUFOYE.cols.forEach((base, c) => {
    const ph = t * 4 - c * 0.34
    const amp = 1.8 * (c / (FW - 1))
    const off = Math.round(Math.sin(ph) * amp)
    const col = Math.cos(ph) * amp > 0.6 ? WENUFOYE.dark[c] : base
    let start = 0
    for (let r = 1; r <= FH; r++) {
      if (r === FH || col[r] !== col[start]) {
        px(ctx, fx + c, fy + start + off, 1, r - start, col[start])
        start = r
      }
    }
  })
}

export function flowerBed(ctx, x0, y0, x1, y1, t) {
  box(ctx, { x0, y0, x1, y1, h: 5, color: '#8a5a33' })
  quad(ctx, x0 + 0.1, y0 + 0.1, x1 - 0.1, y1 - 0.1, 5, '#4f8a3a')
  for (let i = 0; i < (x1 - x0) * 5; i++) {
    for (let j = 0; j < (y1 - y0) * 3; j++) {
      const fx = x0 + 0.2 + i * 0.19
      const fy = y0 + 0.25 + j * 0.25
      const p = proj(fx, fy, 5)
      const s = Math.round(Math.sin(t * 2 + i + j) * 0.5)
      px(ctx, p.x, p.y - 6 + s, 1, 6, '#2f6b2a')
      px(ctx, p.x - 1, p.y - 9 + s, 3, 3, (i + j) % 3 ? '#d52b1e' : '#f25c8a')
      px(ctx, p.x, p.y - 7 + s, 1, 1, '#fff2a8')
    }
  }
}

export function bench(ctx, x0, y0, x1, y1, alongX) {
  const wood = '#a8692e'
  if (alongX) {
    box(ctx, { x0: x0 + 0.1, y0: y0 + 0.35, x1: x0 + 0.2, y1: y1 - 0.35, h: 6, color: '#3a4252' })
    box(ctx, { x0: x1 - 0.2, y0: y0 + 0.35, x1: x1 - 0.1, y1: y1 - 0.35, h: 6, color: '#3a4252' })
    box(ctx, { x0: x0 + 0.05, y0: y0 + 0.25, x1: x1 - 0.05, y1: y1 - 0.25, z: 6, h: 2, color: wood })
  } else {
    box(ctx, { x0: x0 + 0.35, y0: y0 + 0.1, x1: x1 - 0.35, y1: y0 + 0.2, h: 6, color: '#3a4252' })
    box(ctx, { x0: x0 + 0.35, y0: y1 - 0.2, x1: x1 - 0.35, y1: y1 - 0.1, h: 6, color: '#3a4252' })
    box(ctx, { x0: x0 + 0.25, y0: y0 + 0.05, x1: x1 - 0.25, y1: y1 - 0.05, z: 6, h: 2, color: wood })
  }
}

export function fountain(ctx, x0, y0, x1, y1, t) {
  box(ctx, { x0, y0, x1, y1, h: 8, color: '#bfb8a6' })
  quad(ctx, x0 + 0.2, y0 + 0.2, x1 - 0.2, y1 - 0.2, 8, '#4e9fd6')
  const cx = (x0 + x1) / 2
  const cy = (y0 + y1) / 2
  for (let i = 0; i < 9; i++) {
    const a = t * 0.9 + i * 0.7
    const p = proj(cx + Math.cos(a) * 0.6, cy + Math.sin(a * 1.3) * 0.6, 8)
    if (Math.sin(t * 3 + i * 2) > 0.3) px(ctx, p.x, p.y, 2, 1, '#bfe6ff')
  }
  box(ctx, { x0: cx - 0.15, y0: cy - 0.15, x1: cx + 0.15, y1: cy + 0.15, z: 8, h: 14, color: '#d9d2bf' })
  const top = proj(cx, cy, 24)
  for (let i = 0; i < 6; i++) {
    const ph = (t * 1.6 + i / 6) % 1
    const sx = Math.round(Math.sin(i * 2.1) * 7 * ph)
    const sy = Math.round(-6 * Math.sin(ph * Math.PI) + ph * 14)
    px(ctx, top.x + sx, top.y + sy, 1, 2, '#d8f1ff')
  }
}

export function building(ctx, t) {
  const H = 72
  const lf = leftFace(0, 7, 4, 0)
  const rf = rightFace(7, 0, 4, 0)
  faceRect(ctx, lf, 0, lf.len, 0, H, '#efd9a3')
  faceRect(ctx, rf, 0, rf.len, 0, H, '#cdb47c')
  faceRect(ctx, lf, 0, lf.len, 0, 8, '#b5523b')
  faceRect(ctx, rf, 0, rf.len, 0, 8, '#8f3f2e')
  for (let u = 0; u < lf.len; u += 8) faceRect(ctx, lf, u, u + 1, 0, 8, '#9c4432')
  for (let u = 0; u < rf.len; u += 8) faceRect(ctx, rf, u, u + 1, 0, 8, '#7a3426')
  faceRect(ctx, lf, 0, lf.len, 36, 38, '#e0c789')
  faceRect(ctx, rf, 0, rf.len, 36, 38, '#b89f68')
  faceRect(ctx, lf, 0, lf.len, H - 5, H, '#fff3d6')
  faceRect(ctx, rf, 0, rf.len, H - 5, H, '#e2d2a8')
  for (let i = 0; i < 7; i++) {
    const u = i * 16 + 4
    if (i !== 3) windowOn(ctx, lf, u, u + 8, 14, 30)
    windowOn(ctx, lf, u, u + 8, 45, 61)
  }
  for (let i = 0; i < 4; i++) {
    const u = i * 16 + 4
    windowOn(ctx, rf, u, u + 8, 14, 30, '#5b8fc2', '#efe6d0')
    windowOn(ctx, rf, u, u + 8, 45, 61, '#5b8fc2', '#efe6d0')
  }
  faceRect(ctx, lf, 49, 63, 0, 28, '#5e3519')
  faceRect(ctx, lf, 50, 62, 0, 26, '#7a4a26')
  faceRect(ctx, lf, 55, 57, 0, 26, '#5e3519')
  faceRect(ctx, lf, 52, 54, 12, 14, '#f2c14e')
  faceRect(ctx, lf, 58, 60, 12, 14, '#f2c14e')
  faceRect(ctx, lf, 45, 67, 29, 33, '#2f7a4a')
  faceRect(ctx, lf, 45, 67, 29, 30, '#1f5a35')
  faceRect(ctx, lf, 21, 91, 37, 43, '#1e3f31')
  faceRect(ctx, lf, 22, 90, 38, 42, '#2f5d4a')
  quad(ctx, 0, 0, 7, 4, H, '#c8a86a')
  quad(ctx, 0.3, 0.3, 6.7, 3.7, H, '#8a6f45')
  box(ctx, { x0: 2.6, y0: 1.2, x1: 4.4, y1: 2.8, z: H, h: 22, color: '#efd9a3', left: '#efd9a3', right: '#cdb47c', top: '#b5523b' })
  const tl = leftFace(2.6, 4.4, 2.8, H)
  const c = facePoint(tl, 14, 12)
  circle(ctx, c.x, c.y, 5, '#3a2a1a')
  circle(ctx, c.x, c.y, 4, '#fffaf0')
  const hr = (t / 8) % (Math.PI * 2)
  px(ctx, c.x, c.y, 1, 1, '#3a2a1a')
  px(ctx, c.x + Math.round(Math.cos(hr) * 3), c.y + Math.round(Math.sin(hr) * 3), 1, 1, '#d52b1e')
  px(ctx, c.x, c.y - 3, 1, 3, '#3a2a1a')
  box(ctx, { x0: 2.75, y0: 1.35, x1: 4.25, y1: 2.65, z: H + 22, h: 3, color: '#c4513c' })
  box(ctx, { x0: 3.1, y0: 1.7, x1: 3.9, y1: 2.3, z: H + 25, h: 3, color: '#d96a52' })
  return { sign: facePoint(lf, 56, 40) }
}

export function chair(ctx, x, y, color = '#3a6fb0') {
  box(ctx, { x0: x + 0.25, y0: y + 0.25, x1: x + 0.3, y1: y + 0.3, h: 8, color: '#5b6372' })
  box(ctx, { x0: x + 0.7, y0: y + 0.25, x1: x + 0.75, y1: y + 0.3, h: 8, color: '#5b6372' })
  box(ctx, { x0: x + 0.7, y0: y + 0.7, x1: x + 0.75, y1: y + 0.75, h: 8, color: '#5b6372' })
  box(ctx, { x0: x + 0.2, y0: y + 0.2, x1: x + 0.8, y1: y + 0.8, z: 8, h: 2, color })
}

export function chairBack(ctx, x, y, color = '#3a6fb0') {
  box(ctx, { x0: x + 0.25, y0: y + 0.7, x1: x + 0.3, y1: y + 0.75, h: 8, color: '#5b6372' })
  box(ctx, { x0: x + 0.2, y0: y + 0.72, x1: x + 0.8, y1: y + 0.82, z: 10, h: 10, color })
}

export function studentDesk(ctx, x, y) {
  box(ctx, { x0: x + 0.2, y0: y + 0.25, x1: x + 0.26, y1: y + 0.31, h: 12, color: '#5b6372' })
  box(ctx, { x0: x + 0.74, y0: y + 0.25, x1: x + 0.8, y1: y + 0.31, h: 12, color: '#5b6372' })
  box(ctx, { x0: x + 0.2, y0: y + 0.69, x1: x + 0.26, y1: y + 0.75, h: 12, color: '#5b6372' })
  box(ctx, { x0: x + 0.74, y0: y + 0.69, x1: x + 0.8, y1: y + 0.75, h: 12, color: '#5b6372' })
  box(ctx, { x0: x + 0.12, y0: y + 0.18, x1: x + 0.88, y1: y + 0.82, z: 12, h: 2, color: '#d9b27c' })
  const p = proj(x + 0.45, y + 0.5, 14)
  px(ctx, p.x - 3, p.y - 1, 7, 2, '#f4f4f4')
  px(ctx, p.x + 3, p.y - 3, 1, 3, '#2a62c9')
}

export function plant(ctx, x, y, t) {
  box(ctx, { x0: x + 0.3, y0: y + 0.3, x1: x + 0.7, y1: y + 0.7, h: 9, color: '#c4513c' })
  const p = proj(x + 0.5, y + 0.5, 9)
  const s = Math.round(Math.sin(t * 1.5 + x) * 0.6)
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i - 3) * 0.42
    for (let k = 2; k < 12; k++) {
      const lx = Math.round(p.x + Math.cos(a) * k + (k > 6 ? s : 0))
      const ly = Math.round(p.y - 2 + Math.sin(a) * k * 1.3)
      px(ctx, lx, ly, 2, 1, k > 8 ? '#5fae4a' : '#3f8f3a')
    }
  }
}
