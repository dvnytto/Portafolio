import { shade } from './iso.js'

export const AV_W = 22
export const AV_H = 40
export const AV_AX = 11
export const AV_AY = 38

export const PIELES = ['#f6d2b0', '#e8b48c', '#c98d62', '#9a6440', '#6e4428']
export const PELOS = ['#2b1d14', '#5a3a22', '#a8692e', '#e0b850', '#1f2a44', '#8c2f2f']
export const POLERAS = ['#d52b1e', '#2a62c9', '#3f9b4a', '#f2b632', '#7a4fc4', '#f4f4f4', '#ff7aa8']
export const PANTALONES = ['#2d3a5c', '#3b3b3b', '#7a5532', '#4f6b3a', '#a63c3c']
export const PEINADOS = ['corto', 'largo', 'rulos', 'punk']

const cache = new Map()

export function avatarSprite(look, view, frame, sit) {
  const k = `${JSON.stringify(look)}|${view}|${frame}|${sit ? 1 : 0}`
  let c = cache.get(k)
  if (!c) {
    c = paint(look, view, frame, sit)
    cache.set(k, c)
    if (cache.size > 300) cache.delete(cache.keys().next().value)
  }
  return c
}

function paint(look, view, frame, sit) {
  const c = document.createElement('canvas')
  c.width = AV_W
  c.height = AV_H
  const g = c.getContext('2d')
  g.translate(0, 1)
  const r = (x, y, w, h, col) => {
    g.fillStyle = col
    g.fillRect(x, y, w, h)
  }
  const skin = look.skin
  const skinD = shade(skin, -0.18)
  const shirt = look.shirt
  const shirtD = shade(shirt, -0.22)
  const shirtL = shade(shirt, 0.25)
  const pants = look.pants
  const pantsD = shade(pants, -0.25)
  const shoes = look.shoes || '#2a2a2a'
  const hair = look.hair
  const hairL = shade(hair, 0.18)
  const back = view === 'back'
  const dy = sit ? 5 : 0

  if (!sit) {
    const f = frame
    const nearX = f === 1 ? 12 : f === 3 ? 10 : 11
    const farX = f === 1 ? 6 : f === 3 ? 8 : 7
    const nearLift = f === 3 ? 1 : 0
    const farLift = f === 1 ? 1 : 0
    r(farX, 27, 4, 8 - farLift, pantsD)
    r(farX - (back ? 0 : 0), 35 - farLift, back ? 4 : 5, 2, shade(shoes, -0.1))
    r(7, 25, 8, 3, pants)
    r(nearX, 27, 4, 8 - nearLift, pants)
    r(nearX, 35 - nearLift, back ? 4 : 5, 2, shoes)
    r(nearX + (back ? 0 : 3), 35 - nearLift, 1, 1, shade(shoes, 0.3))
  } else {
    r(7, 30, 8, 2, pants)
    r(9, 30, 7, 3, pants)
    if (back) {
      r(12, 32, 3, 3, pantsD)
      r(12, 35, 4, 2, shoes)
    } else {
      r(12, 32, 3, 4, pantsD)
      r(14, 32, 3, 4, pants)
      r(12, 36, 4, 1, shade(shoes, -0.1))
      r(14, 36, 5, 1, shoes)
    }
  }

  const sw = sit ? 0 : frame === 1 ? 1 : frame === 3 ? -1 : 0
  r(4 - sw, 16 + dy, 2, 4, shade(shirt, -0.32))
  r(4 - sw, 20 + dy, 2, 3, skinD)
  r(4 - sw, 23 + dy, 2, 2, skinD)

  r(7, 15 + dy, 8, 1, shirt)
  r(6, 16 + dy, 10, 9, shirt)
  if (back) {
    r(13, 16 + dy, 3, 9, shirtD)
    r(9, 15 + dy, 4, 1, shirtD)
  } else {
    r(6, 16 + dy, 2, 9, shirtD)
    r(9, 15 + dy, 1, 1, shirtL)
    r(12, 15 + dy, 1, 1, shirtL)
    r(10, 15 + dy, 2, 1, skin)
    if (look.tie) {
      r(11, 16 + dy, 2, 1, shade(look.tie, -0.2))
      r(11, 17 + dy, 2, 5, look.tie)
      r(11, 22 + dy, 1, 1, look.tie)
    }
    if (look.vest) {
      r(8, 17 + dy, 2, 8, look.vest)
      r(13, 17 + dy, 3, 8, look.vest)
      r(8, 23 + dy, 8, 2, look.vest)
    }
  }
  r(6, 24 + dy, 10, 1, shirtD)

  r(16 + sw, 16 + dy, 2, 4, back ? shirtD : shade(shirt, -0.06))
  r(16 + sw, 20 + dy, 2, 3, skin)
  r(16 + sw, 23 + dy, 2, 2, skin)

  r(9, 14 + dy, 4, 1, skinD)

  r(7, 4 + dy, 8, 1, skin)
  r(6, 5 + dy, 10, 8, skin)
  r(7, 13 + dy, 8, 1, skin)

  const st = look.style
  if (back) {
    r(7, 2 + dy, 8, 1, hair)
    r(6, 3 + dy, 10, 2, hair)
    r(6, 5 + dy, 8, 7, hair)
    r(7, 12 + dy, 6, 1, hair)
    r(14, 8 + dy, 1, 2, skinD)
    if (st === 'largo') {
      r(5, 5 + dy, 10, 11, hair)
      r(6, 16 + dy, 8, 2, hair)
    }
    if (st === 'rulos') {
      r(5, 1 + dy, 12, 4, hair)
      r(5, 5 + dy, 10, 9, hair)
      for (let i = 6; i < 16; i += 2) r(i, 0 + dy, 1, 1, hair)
    }
    if (st === 'punk') {
      r(9, 0 + dy, 4, 3, hairL)
      r(8, 1 + dy, 6, 2, hair)
    }
    r(7, 3 + dy, 3, 1, hairL)
    if (look.glasses) r(14, 7 + dy, 2, 1, '#222222')
  } else {
    r(7, 2 + dy, 8, 1, hair)
    r(6, 3 + dy, 10, 2, hair)
    r(6, 5 + dy, 9, 1, hair)
    r(6, 6 + dy, 2, 3, hair)
    if (st === 'largo') {
      r(5, 4 + dy, 3, 12, hair)
      r(15, 5 + dy, 1, 3, hair)
    }
    if (st === 'rulos') {
      r(5, 1 + dy, 12, 4, hair)
      r(5, 5 + dy, 3, 6, hair)
      for (let i = 6; i < 16; i += 2) r(i, 0 + dy, 1, 1, hair)
      r(16, 4 + dy, 1, 3, hair)
    }
    if (st === 'punk') {
      r(9, 0 + dy, 4, 3, hairL)
      r(8, 1 + dy, 6, 2, hair)
    }
    r(9, 3 + dy, 3, 1, hairL)
    r(8, 8 + dy, 1, 2, skinD)
    r(16, 9 + dy, 1, 1, skin)
    if (look.glasses) {
      r(9, 7 + dy, 7, 1, '#222222')
      r(10, 8 + dy, 2, 2, '#d6ecff')
      r(13, 8 + dy, 2, 2, '#d6ecff')
      r(8, 8 + dy, 1, 1, '#222222')
      r(11, 9 + dy, 1, 1, '#222222')
      r(14, 9 + dy, 1, 1, '#222222')
    } else {
      r(11, 8 + dy, 1, 2, '#222222')
      r(14, 8 + dy, 1, 2, '#222222')
    }
    r(12, 11 + dy, 2, 1, shade(skin, -0.35))
    if (look.beard) {
      r(9, 11 + dy, 7, 3, look.hair)
      r(12, 11 + dy, 2, 1, shade(skin, -0.35))
    }
  }

  outline(g)
  return c
}

function outline(g) {
  const img = g.getImageData(0, 0, AV_W, AV_H)
  const d = img.data
  const out = new Uint8Array(AV_W * AV_H)
  const a = (x, y) => (x < 0 || y < 0 || x >= AV_W || y >= AV_H ? 0 : d[(y * AV_W + x) * 4 + 3])
  for (let y = 0; y < AV_H; y++) {
    for (let x = 0; x < AV_W; x++) {
      if (a(x, y)) continue
      if (a(x - 1, y) || a(x + 1, y) || a(x, y - 1) || a(x, y + 1)) out[y * AV_W + x] = 1
    }
  }
  for (let i = 0; i < out.length; i++) {
    if (!out[i]) continue
    d[i * 4] = 34
    d[i * 4 + 1] = 24
    d[i * 4 + 2] = 28
    d[i * 4 + 3] = 255
  }
  g.putImageData(img, 0, 0)
}

export function randomLook() {
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)]
  return {
    skin: pick(PIELES),
    hair: pick(PELOS),
    style: pick(PEINADOS),
    shirt: pick(POLERAS),
    pants: pick(PANTALONES),
    shoes: '#2a2a2a',
  }
}
