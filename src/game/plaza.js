import { px, circle } from './iso.js'
import { building, tree, lamp, flag, flowerBed, bench, fountain } from './decor.js'
import { profe } from '../data/profe.js'

const SKY = ['#2f7fd0', '#3f8fd8', '#52a0e2', '#69b0e8', '#84c0ee', '#a1d0f3', '#c1e2f8']

function band(ctx, y0, y1, w, c1, c2) {
  ctx.fillStyle = c1
  ctx.fillRect(0, y0, w, y1 - y0)
  ctx.fillStyle = c2
  for (let x = 0; x < w; x += 2) ctx.fillRect(x + ((y1 - 1) & 1), y1 - 1, 1, 1)
  for (let x = 0; x < w; x += 2) ctx.fillRect(x + ((y1 - 3) & 1), y1 - 3, 1, 1)
}

function cloud(ctx, x, y, s) {
  circle(ctx, x, y, 7 * s, '#dceefa')
  circle(ctx, x + 10 * s, y - 4 * s, 9 * s, '#ffffff')
  circle(ctx, x + 22 * s, y, 7 * s, '#ffffff')
  circle(ctx, x + 4 * s, y - 2 * s, 7 * s, '#ffffff')
  px(ctx, x - 6 * s, y + 3 * s, 36 * s, 4 * s, '#dceefa')
}

function ridge(x, a, b, c) {
  return a + Math.sin(x * 0.021 + b) * 16 + Math.sin(x * 0.057 + c) * 10 + Math.abs(Math.sin(x * 0.013 + b * 2)) * 18
}

function background(ctx, W, H, t, cam) {
  const horizon = Math.round(H * 0.62)
  const bh = horizon / SKY.length
  for (let i = 0; i < SKY.length; i++) {
    band(ctx, Math.round(i * bh), Math.round((i + 1) * bh) + 1, W, SKY[i], SKY[Math.min(i + 1, SKY.length - 1)])
  }
  const sx = W - 70
  circle(ctx, sx, 42, 18, '#fff3c4')
  circle(ctx, sx, 42, 14, '#ffe27a')
  const drift = t * 4
  const clouds = [[30, 40, 1], [220, 70, 0.8], [400, 30, 1.2], [600, 80, 0.7], [760, 50, 1]]
  for (const [cx, cy, s] of clouds) {
    const x = ((cx + drift * s) % (W + 160)) - 80
    cloud(ctx, Math.round(x), cy, s)
  }
  const par = cam.x * 0.12
  for (let x = 0; x < W; x++) {
    const wx = x - par
    const h = Math.round(ridge(wx, 46, 1.3, 2.1))
    const top = horizon - h
    px(ctx, x, top, 1, h, '#8fa3c9')
    if (h > 52) px(ctx, x, top, 1, Math.min(10, h - 52), '#f3f7ff')
    if (h > 52 && (x & 3) === 0) px(ctx, x, top + Math.min(10, h - 52), 1, 2, '#c9d6ee')
  }
  for (let x = 0; x < W; x++) {
    const wx = x - par * 1.6
    const h = Math.round(ridge(wx + 400, 22, 0.4, 3.3) * 0.75)
    px(ctx, x, horizon - h, 1, h, '#6a80ab')
    if (h > 40) px(ctx, x, horizon - h, 1, 3, '#dfe8f8')
  }
  const fields = ['#9bd27a', '#8cc96a', '#7fbf5d', '#72b452']
  const fh = (H - horizon) / fields.length
  for (let i = 0; i < fields.length; i++) {
    band(ctx, Math.round(horizon + i * fh), Math.round(horizon + (i + 1) * fh) + 1, W, fields[i], fields[Math.min(i + 1, fields.length - 1)])
  }
}

function floor(x, y) {
  if (x < 7 && y < 4) return null
  if (x === 3 && y === 4) return '#b5523b'
  const stone = x <= 9 && y >= 4 && y <= 9
  const odd = (x + y) & 1
  if (stone) return odd ? '#d6ceb8' : '#cbc2aa'
  return odd ? '#7cc04f' : '#72b647'
}

export const plaza = {
  id: 'plaza',
  nombre: 'Plaza del colegio',
  w: 12,
  h: 12,
  thickness: 8,
  side: ['#8a5a33', '#6b4425'],
  floor,
  background,
  spawn: { x: 8, y: 10, dx: -1, dy: -1 },
  returnSpawn: { x: 3, y: 5, dx: 0, dy: 1 },
  doors: [{ x: 3, y: 4, to: 'sala' }],
  bounds: { x0: -200, y0: -112, x1: 200, y1: 204 },
  objects: [
    {
      id: 'colegio',
      nombre: profe.colegio,
      desc: 'Entra por la puerta roja para visitar la sala del profe.',
      foot: { x0: 0, y0: 0, x1: 7, y1: 4 },
      h: 104,
      use: { x: 3, y: 4 },
      draw: (ctx, t, o) => {
        const r = building(ctx, t)
        o.sign = r.sign
      },
    },
    { id: 'bandera', nombre: 'Wenufoye', desc: 'Bandera mapuche, creada en 1992. Flamea todo el año en la plaza del colegio.', foot: { x0: 9, y0: 1, x1: 10, y1: 2 }, h: 86, draw: (ctx, t) => flag(ctx, 9, 1, t) },
    { id: 'copihues', nombre: 'Copihues', desc: 'La flor nacional de Chile, cuidada por el club de jardinería.', foot: { x0: 8, y0: 0, x1: 12, y1: 1 }, h: 14, draw: (ctx, t) => flowerBed(ctx, 8, 0, 12, 1, t) },
    { id: 'peumo1', nombre: 'Peumo', desc: 'Árbol nativo de la zona central de Chile.', foot: { x0: 11, y0: 3, x1: 12, y1: 4 }, h: 46, draw: (ctx, t) => tree(ctx, 11, 3, t) },
    { id: 'quillay', nombre: 'Quillay', desc: 'Árbol nativo. Su corteza se usaba como jabón.', foot: { x0: 0, y0: 7, x1: 1, y1: 8 }, h: 46, draw: (ctx, t) => tree(ctx, 0, 7, t, '#4a9a3c') },
    { id: 'peumo2', nombre: 'Peumo', desc: 'Árbol nativo de la zona central de Chile.', foot: { x0: 0, y0: 11, x1: 1, y1: 12 }, h: 46, draw: (ctx, t) => tree(ctx, 0, 11, t, '#3a8a40') },
    { id: 'litre', nombre: 'Litre', desc: 'Mejor no tocarlo, da alergia.', foot: { x0: 11, y0: 11, x1: 12, y1: 12 }, h: 46, draw: (ctx, t) => tree(ctx, 11, 11, t, '#5a9a34') },
    { id: 'farol1', nombre: 'Farol', desc: 'Se enciende cuando oscurece.', foot: { x0: 1, y0: 6, x1: 2, y1: 7 }, h: 54, draw: (ctx, t) => lamp(ctx, 1, 6, t) },
    { id: 'farol2', nombre: 'Farol', desc: 'Se enciende cuando oscurece.', foot: { x0: 9, y0: 5, x1: 10, y1: 6 }, h: 54, draw: (ctx, t) => lamp(ctx, 9, 5, t) },
    { id: 'pileta', nombre: 'Pileta', desc: 'Dicen que si tiras una moneda te va bien en la prueba.', foot: { x0: 5, y0: 7, x1: 7, y1: 9 }, h: 26, draw: (ctx, t) => fountain(ctx, 5, 7, 7, 9, t) },
    {
      id: 'banca1',
      nombre: 'Banca',
      desc: 'Haz clic para sentarte.',
      foot: { x0: 2, y0: 10, x1: 4, y1: 11 },
      h: 8,
      seats: [{ x: 2, y: 10, dx: 0, dy: -1, z: 8 }, { x: 3, y: 10, dx: 0, dy: -1, z: 8 }],
      draw: (ctx) => bench(ctx, 2, 10, 4, 11, true),
    },
    {
      id: 'banca2',
      nombre: 'Banca',
      desc: 'Haz clic para sentarte.',
      foot: { x0: 10, y0: 6, x1: 11, y1: 8 },
      h: 8,
      seats: [{ x: 10, y: 6, dx: -1, dy: 0, z: 8 }, { x: 10, y: 7, dx: -1, dy: 0, z: 8 }],
      draw: (ctx) => bench(ctx, 10, 6, 11, 8, false),
    },
  ],
  npcs: [
    {
      id: 'coni',
      nombre: 'Coni',
      lema: 'Presidenta del centro de alumnos',
      look: { skin: '#f6d2b0', hair: '#5a3a22', style: 'largo', shirt: '#f2b632', pants: '#2d3a5c', shoes: '#2a2a2a' },
      x: 4, y: 6, zona: { x0: 1, y0: 5, x1: 9, y1: 9 },
      frases: ['¿Ya entraste a la sala del profe?', 'En la vitrina hay una medalla del 2019.', 'El reloj de la sala dice cuándo atiende el profe.'],
    },
    {
      id: 'benja',
      nombre: 'Benja',
      lema: 'Arquero del equipo del colegio',
      look: { skin: '#c98d62', hair: '#2b1d14', style: 'punk', shirt: '#3f9b4a', pants: '#3b3b3b', shoes: '#f4f4f4' },
      x: 9, y: 8, zona: { x0: 7, y0: 4, x1: 11, y1: 11 },
      frases: ['¡Qué bacán la feria de matemática!', 'Haz clic en una banca para sentarte.', 'El diario mural tiene todas las fechas.'],
    },
    {
      id: 'martina',
      nombre: 'Martina',
      lema: 'Club de matemática Pitágoras',
      look: { skin: '#e8b48c', hair: '#a8692e', style: 'rulos', shirt: '#7a4fc4', pants: '#2d3a5c', shoes: '#2a2a2a' },
      x: 4, y: 9, zona: { x0: 1, y0: 8, x1: 6, y1: 11 },
      frases: ['La puerta roja es la entrada.', 'Recoge objetos y guárdalos en tu mano.', '¿Sabías que el profe arma el cubo Rubik en un minuto?'],
    },
  ],
}
