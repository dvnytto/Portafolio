import { px, box, quad, faceRect, leftFace, rightFace, circle, shade } from './iso.js'
import { facePoint, windowOn, chair, chairBack, studentDesk, plant } from './decor.js'
import { profe } from '../data/profe.js'

const W = 9
const D = 9
const WH = 84
export const LW = rightFace(0, 0, D, 0)
export const RW = leftFace(0, W, 0, 0)
const uy = (y) => (D - y) * 16

function background(ctx, w, h) {
  ctx.fillStyle = '#0f1a2a'
  ctx.fillRect(0, 0, w, h)
  ctx.fillStyle = '#16243a'
  for (let y = 0; y < h; y += 8) for (let x = (y / 8) % 2 ? 4 : 0; x < w; x += 8) ctx.fillRect(x, y, 1, 1)
}

function walls(ctx, t) {
  faceRect(ctx, LW, 0, LW.len, 0, WH, '#86aec6')
  faceRect(ctx, RW, 0, RW.len, 0, WH, '#a4cbde')
  faceRect(ctx, LW, 0, LW.len, 0, 26, '#5f8aa6')
  faceRect(ctx, RW, 0, RW.len, 0, 26, '#79a2bd')
  faceRect(ctx, LW, 0, LW.len, 26, 28, '#e9f2f7')
  faceRect(ctx, RW, 0, RW.len, 26, 28, '#f4f9fb')
  faceRect(ctx, LW, 0, LW.len, 0, 3, '#3f5466')
  faceRect(ctx, RW, 0, RW.len, 0, 3, '#4c6478')
  quad(ctx, -0.25, -0.25, 0, D, WH, '#d9e9f1')
  quad(ctx, -0.25, -0.25, W, 0, WH, '#d9e9f1')
  const capL = leftFace(-0.25, 0, D, 0)
  faceRect(ctx, capL, 0, capL.len, 0, WH, '#c3d9e5')
  const capR = rightFace(W, -0.25, 0, 0)
  faceRect(ctx, capR, 0, capR.len, 0, WH, '#6f93ab')

  faceRect(ctx, LW, 30, 50, 0, 50, '#f4f4f4')
  faceRect(ctx, LW, 33, 47, 0, 47, '#1c130c')
  faceRect(ctx, LW, 34, 46, 0, 4, '#2c1f14')
  faceRect(ctx, LW, 35, 45, 52, 58, '#2f8a4a')
  faceRect(ctx, LW, 36, 44, 53, 57, '#46b066')

  windowOn(ctx, LW, uy(2.7), uy(1.3), 52, 74, '#8cc8f0', '#f4f4f4')
}

function paintGrid(ctx, f, u0, vTop, rows, pal) {
  rows.forEach((row, j) => {
    for (let i = 0; i < row.length; i++) {
      const c = pal[row[i]]
      if (c) faceRect(ctx, f, u0 + i, u0 + i + 1, vTop - j - 1, vTop - j, c)
    }
  })
}

const FONT = {
  1: ['.#.', '##.', '.#.', '.#.', '###'],
  2: ['##.', '..#', '.#.', '#..', '###'],
  3: ['##.', '..#', '.#.', '..#', '##.'],
  4: ['#.#', '#.#', '###', '..#', '..#'],
  7: ['###', '..#', '.#.', '.#.', '.#.'],
  x: ['...', '#.#', '.#.', '#.#', '...'],
  '+': ['...', '.#.', '###', '.#.', '...'],
  '=': ['...', '###', '...', '###', '...'],
  ',': ['.', '.', '.', '#', '#'],
  'π': ['#####', '.#.#.', '.#.#.', '.#.#.', '.#..#'],
}

function escribir(ctx, f, u, vTop, txt, color) {
  for (const ch of txt) {
    const g = FONT[ch]
    paintGrid(ctx, f, u, vTop, g, { '#': color })
    u += g[0].length + 1
  }
}

function chalk(ctx) {
  faceRect(ctx, RW, 22, 90, 30, 64, '#8a5a33')
  faceRect(ctx, RW, 24, 88, 32, 62, '#2f5d4a')
  escribir(ctx, RW, 28, 59, '2x+1=7', '#e9efe9')
  escribir(ctx, RW, 28, 51, 'x=3', '#f7e28a')
  escribir(ctx, RW, 28, 43, 'π=3,14', '#e9efe9')
  faceRect(ctx, RW, 60, 86, 37, 38, '#e9efe9')
  faceRect(ctx, RW, 66, 67, 34, 60, '#e9efe9')
  let prev = null
  for (let u = 64; u < 87; u++) {
    const xx = (u - 75) / 3
    const v = Math.min(59, 40 + Math.round(xx * xx * 1.4))
    const a = prev === null ? v : Math.min(prev, v)
    const b = prev === null ? v : Math.max(prev, v)
    faceRect(ctx, RW, u, u + 1, a, b + 1, '#ff9eb8')
    prev = v
  }
  faceRect(ctx, RW, 22, 90, 29, 31, '#6b4425')
  faceRect(ctx, RW, 40, 44, 31, 32, '#ffffff')
  faceRect(ctx, RW, 47, 50, 31, 32, '#f7e28a')
}

const AFICHE_PAL = { p: '#ffffff', t: '#d52b1e', T: '#ff8a7a', c: '#2a62c9', C: '#7fb2f0', s: '#3f9b4a', S: '#8fd18a' }

const AFICHE_PI = ['#######', '.#...#.', '.#...#.', '.#...#.', '.#...#.', '.#....#']

const AFICHE_TRI = Array.from({ length: 10 }, (_, j) => 't'.repeat(j + 1).padEnd(10, '.').split('').map((ch, i) => (j > 0 && j < 9 && i > 0 && i < j ? 'T' : ch)).join(''))

const AFICHE_CIRC = Array.from({ length: 9 }, (_, j) =>
  Array.from({ length: 9 }, (_, i) => {
    const d = Math.hypot(i - 4, j - 4)
    return d <= 4.4 ? (d > 3.2 ? 'c' : 'C') : '.'
  }).join(''),
)

const AFICHE_CUAD = Array.from({ length: 8 }, (_, j) => (j === 0 || j === 7 ? 'ssssssss' : 'sSSSSSSs'))

function afiche(ctx) {
  faceRect(ctx, RW, 3, 19, 18, 72, '#5e3f22')
  faceRect(ctx, RW, 4, 18, 19, 71, '#fbf3dc')
  faceRect(ctx, RW, 4, 18, 61, 71, '#2a62c9')
  paintGrid(ctx, RW, 8, 69, AFICHE_PI, { '#': AFICHE_PAL.p })
  paintGrid(ctx, RW, 6, 58, AFICHE_TRI, AFICHE_PAL)
  paintGrid(ctx, RW, 7, 46, AFICHE_CIRC, AFICHE_PAL)
  paintGrid(ctx, RW, 7, 33, AFICHE_CUAD, AFICHE_PAL)
}

function reloj(ctx) {
  const c = facePoint(RW, 106, 66)
  circle(ctx, c.x, c.y, 7, '#3a2a1a')
  circle(ctx, c.x, c.y, 6, '#fffaf0')
  const now = new Date()
  const m = (now.getMinutes() / 60) * Math.PI * 2 - Math.PI / 2
  const hh = ((now.getHours() % 12) / 12 + now.getMinutes() / 720) * Math.PI * 2 - Math.PI / 2
  for (let k = 1; k <= 5; k++) px(ctx, c.x + Math.round(Math.cos(m) * k), c.y + Math.round(Math.sin(m) * k), 1, 1, '#3a2a1a')
  for (let k = 1; k <= 3; k++) px(ctx, c.x + Math.round(Math.cos(hh) * k), c.y + Math.round(Math.sin(hh) * k), 1, 1, '#d52b1e')
  px(ctx, c.x, c.y, 1, 1, '#3a2a1a')
}

function diario(ctx) {
  const a = uy(5.4)
  const b = uy(3.6)
  faceRect(ctx, LW, a, b, 30, 58, '#8a5a33')
  faceRect(ctx, LW, a + 1, b - 1, 31, 57, '#c99a5e')
  const notes = [[4, 12, 44, 54, '#fff4a8'], [14, 22, 46, 55, '#ffc4d6'], [7, 15, 34, 42, '#ffffff'], [17, 25, 33, 42, '#bfe3ff']]
  for (const [u0, u1, v0, v1, c] of notes) {
    faceRect(ctx, LW, a + u0, a + u1, v0, v1, c)
    faceRect(ctx, LW, a + u0 + 1, a + u1 - 1, v1 - 3, v1 - 2, shade(c, -0.35))
    faceRect(ctx, LW, a + u0 + 1, a + u1 - 2, v1 - 5, v1 - 4, shade(c, -0.35))
    faceRect(ctx, LW, a + u0 + 3, a + u0 + 5, v1 - 1, v1 + 1, '#d52b1e')
  }
}

const RETRATO_PAL = {
  b: '#b98d55',
  h: '#2b2622',
  g: '#8a857c',
  s: '#e2b48c',
  S: '#c4916a',
  k: '#141014',
  e: '#3a2a20',
  m: '#2a2320',
  w: '#f4f0e6',
  t: '#5a2a2a',
  d: '#2b3140',
  D: '#1d212c',
  u: '#0039a6',
  W: '#ffffff',
  r: '#d52b1e',
}

const RETRATO = (() => {
  const rows = [
    'bbbbbbbbbbbbbbbbbbbb',
    'bbbbbbhhhhhhhhbbbbbb',
    'bbbbbhhhhhhhhhhbbbbb',
    'bbbbghhhhhhhhhhgbbbb',
    'bbbbgsshhhhhhssgbbbb',
    'bbbbgssssssssssgbbbb',
    'bbbbskkkksskkkksbbbb',
    'bbbbSksekkkkeskSbbbb',
    'bbbbskkkkSSkkkksbbbb',
    'bbbbsssssSSsssssbbbb',
    'bbbbsssmmmmmmsssbbbb',
    'bbbbSssmmmmmmssSbbbb',
    'bbbbbSssssssssSbbbbb',
    'bbbbbbSssssssSbbbbbb',
    'bbbbbbdwwttwwdbbbbbb',
    'bbbbddddwttwddddbbbb',
  ].map((r) => r.split(''))
  for (let j = 16; j < 28; j++) {
    const row = (j < 18 ? 'bb' + 'd'.repeat(16) + 'bb' : 'b' + 'd'.repeat(18) + 'b').split('')
    if (j < 22) {
      row[7] = 'D'
      row[12] = 'D'
    }
    if (j < 19) {
      row[8] = 'w'
      row[11] = 'w'
    }
    if (j < 20) {
      row[9] = 't'
      row[10] = 't'
    }
    const c = 4 + (j - 16)
    row[c] = 'u'
    row[c + 1] = 'W'
    row[c + 2] = 'r'
    rows.push(row)
  }
  return rows
})()

function retrato(ctx) {
  const u0 = 4
  const v0 = 36
  faceRect(ctx, LW, u0, u0 + 24, v0, v0 + 32, '#8a6418')
  faceRect(ctx, LW, u0 + 1, u0 + 23, v0 + 1, v0 + 31, '#d9ab3e')
  faceRect(ctx, LW, u0 + 2, u0 + 22, v0 + 2, v0 + 30, '#8a6418')
  RETRATO.forEach((row, j) => {
    row.forEach((ch, i) => {
      faceRect(ctx, LW, u0 + 2 + i, u0 + 3 + i, v0 + 29 - j, v0 + 30 - j, RETRATO_PAL[ch])
    })
  })
  faceRect(ctx, LW, u0 + 7, u0 + 17, v0 - 5, v0 - 1, '#8a6418')
  faceRect(ctx, LW, u0 + 8, u0 + 16, v0 - 4, v0 - 2, '#d9ab3e')
  faceRect(ctx, LW, u0 + 9, u0 + 15, v0 - 3, v0 - 2, '#8a6418')
}

function rug(ctx) {
  quad(ctx, 1.4, 4.4, 6.6, 8.8, 0, '#a8402f')
  quad(ctx, 1.6, 4.6, 6.4, 8.6, 0, '#c9583f')
  quad(ctx, 1.9, 4.9, 6.1, 8.3, 0, '#b5523b')
}

function escritorio(ctx) {
  box(ctx, { x0: 2.15, y0: 2.2, x1: 4.85, y1: 2.85, h: 14, color: '#8a5a33' })
  const f = leftFace(2.15, 4.85, 2.85, 0)
  faceRect(ctx, f, 4, 18, 3, 12, '#7a4f2a')
  faceRect(ctx, f, 10, 12, 8, 9, '#f2c14e')
  faceRect(ctx, f, 26, 40, 3, 12, '#7a4f2a')
  faceRect(ctx, f, 32, 34, 8, 9, '#f2c14e')
  box(ctx, { x0: 2.05, y0: 2.1, x1: 4.95, y1: 2.95, z: 14, h: 2, color: '#a8703e' })
  box(ctx, { x0: 3.2, y0: 2.3, x1: 3.95, y1: 2.8, z: 16, h: 1, color: '#9aa3ad' })
  box(ctx, { x0: 3.2, y0: 2.3, x1: 3.95, y1: 2.36, z: 17, h: 9, color: '#3a4252' })
  const sc = leftFace(3.2, 3.95, 2.36, 17)
  faceRect(ctx, sc, 1, sc.len - 1, 1, 8, '#5fb0e8')
  faceRect(ctx, sc, 2, 5, 6, 7, '#ffffff')
  box(ctx, { x0: 2.4, y0: 2.4, x1: 2.62, y1: 2.62, z: 16, h: 5, color: '#d52b1e' })
  box(ctx, { x0: 4.3, y0: 2.3, x1: 4.8, y1: 2.75, z: 16, h: 2, color: '#2a62c9' })
  box(ctx, { x0: 4.32, y0: 2.32, x1: 4.78, y1: 2.72, z: 18, h: 2, color: '#3f9b4a' })
  box(ctx, { x0: 4.35, y0: 2.35, x1: 4.75, y1: 2.7, z: 20, h: 2, color: '#f2b632' })
}

function estante(ctx) {
  box(ctx, { x0: 0.05, y0: 1.05, x1: 0.75, y1: 2.95, h: 48, color: '#8a5a33' })
  const f = rightFace(0.75, 1.05, 2.95, 0)
  const cols = ['#d52b1e', '#2a62c9', '#3f9b4a', '#f2b632', '#7a4fc4', '#f4f4f4', '#c4513c']
  for (let s = 0; s < 4; s++) {
    const v0 = 3 + s * 11
    faceRect(ctx, f, 1, f.len - 1, v0, v0 + 9, '#4a2f18')
    let u = 2
    let i = s * 3
    while (u < f.len - 3) {
      const w = 2 + ((i * 7) % 3)
      const hgt = 6 + ((i * 5) % 3)
      faceRect(ctx, f, u, u + w, v0, v0 + hgt, cols[i % cols.length])
      u += w + ((i % 4) === 0 ? 2 : 0)
      i++
    }
  }
}

function vitrina(ctx) {
  box(ctx, { x0: 7.1, y0: 0.1, x1: 8.9, y1: 0.75, h: 42, color: '#6b4425' })
  const f = leftFace(7.1, 8.9, 0.75, 0)
  faceRect(ctx, f, 2, f.len - 2, 4, 39, '#cfe8f4')
  faceRect(ctx, f, 2, f.len - 2, 20, 21, '#6b4425')
  const cup = (u, v, c) => {
    faceRect(ctx, f, u, u + 5, v + 3, v + 7, c)
    faceRect(ctx, f, u + 2, u + 3, v + 1, v + 3, c)
    faceRect(ctx, f, u + 1, u + 4, v, v + 1, shade(c, -0.25))
    faceRect(ctx, f, u + 1, u + 2, v + 5, v + 6, '#ffffff')
  }
  cup(5, 22, '#f2c14e')
  cup(14, 22, '#c0c6cc')
  cup(22, 22, '#c98d4a')
  faceRect(ctx, f, 7, 12, 8, 14, '#d52b1e')
  faceRect(ctx, f, 9, 10, 14, 17, '#f2c14e')
  faceRect(ctx, f, 18, 24, 6, 16, '#ffffff')
  faceRect(ctx, f, 19, 23, 7, 15, '#2a62c9')
  faceRect(ctx, f, 4, 6, 30, 36, 'rgba(255,255,255,0.7)')
}

function buzon(ctx) {
  box(ctx, { x0: 8.45, y0: 4.45, x1: 8.6, y1: 4.6, h: 14, color: '#3a4252' })
  box(ctx, { x0: 8.2, y0: 4.25, x1: 8.85, y1: 4.8, z: 14, h: 11, color: '#d52b1e' })
  const f = leftFace(8.2, 8.85, 4.8, 14)
  faceRect(ctx, f, 2, f.len - 2, 7, 8, '#5a1410')
  const r = rightFace(8.85, 4.25, 4.8, 14)
  faceRect(ctx, r, 3, 4, 8, 16, '#3a4252')
  faceRect(ctx, r, 3, 7, 14, 17, '#f2c14e')
}

const chairColor = '#3a6fb0'
function silla(x, y) {
  return {
    id: `silla${x}${y}`,
    nombre: 'Silla',
    desc: 'Haz clic para sentarte.',
    foot: { x0: x + 0.2, y0: y + 0.2, x1: x + 0.8, y1: y + 0.82 },
    h: 20,
    seats: [{ x, y, dx: 0, dy: -1, z: 6 }],
    parts: [
      { b: { x0: x + 0.2, y0: y + 0.2, x1: x + 0.8, y1: y + 0.7 }, h: 10, draw: (ctx) => chair(ctx, x, y, chairColor) },
      { b: { x0: x + 0.2, y0: y + 0.72, x1: x + 0.8, y1: y + 0.82 }, h: 20, draw: (ctx) => chairBack(ctx, x, y, chairColor) },
    ],
  }
}

function pupitre(x, y) {
  return { id: `pupitre${x}${y}`, nombre: 'Pupitre', desc: 'Aquí se sientan los alumnos del 8° básico A.', foot: { x0: x + 0.12, y0: y + 0.18, x1: x + 0.88, y1: y + 0.82 }, h: 16, draw: (ctx) => studentDesk(ctx, x, y) }
}

export const sala = {
  id: 'sala',
  nombre: 'Sala del profe',
  w: W,
  h: D,
  thickness: 6,
  side: ['#7a4f2a', '#5e3b1f'],
  floor: (x, y) => (x === 0 && y === 6 ? '#6b4425' : (x + y) & 1 ? '#c8925c' : '#bf8752'),
  background,
  walls,
  floorDecor: rug,
  spawn: { x: 0, y: 6, dx: 1, dy: 0, step: { x: 1, y: 6 } },
  doors: [{ x: 0, y: 6, to: 'plaza' }],
  bounds: { x0: -152, y0: -92, x1: 152, y1: 152 },
  objects: [
    { id: 'pizarra', nombre: 'Pizarra', desc: 'Aquí están mis cursos de este año.', wall: { f: RW, u0: 22, u1: 90, v0: 29, v1: 64 }, draw: chalk, use: [{ x: 2, y: 1 }, { x: 4, y: 1 }, { x: 5, y: 1 }, { x: 1, y: 1 }], ficha: 'ramos', item: 'tiza' },
    { id: 'allende', nombre: 'Retrato de Salvador Allende', desc: 'Presidente de Chile entre 1970 y 1973.', wall: { f: LW, u0: 4, u1: 28, v0: 31, v1: 68 }, draw: retrato, use: [{ x: 0, y: 7 }, { x: 1, y: 7 }] },
    { id: 'afiche', nombre: 'Afiche de geometría', desc: 'Pi, triángulo, círculo y cuadrado. Las figuras de este semestre.', wall: { f: RW, u0: 3, u1: 19, v0: 18, v1: 72 }, draw: afiche },
    { id: 'reloj', nombre: 'Reloj', desc: 'Marca la hora real. Haz clic para ver mi horario de atención.', wall: { f: RW, u0: 98, u1: 114, v0: 58, v1: 74 }, draw: reloj, use: [{ x: 6, y: 1 }, { x: 5, y: 1 }], ficha: 'horario', item: 'reloj' },
    { id: 'diario', nombre: 'Diario mural', desc: 'Avisos, pruebas y fechas importantes.', wall: { f: LW, u0: uy(5.4), u1: uy(3.6), v0: 30, v1: 58 }, draw: diario, use: [{ x: 0, y: 4 }, { x: 0, y: 5 }, { x: 0, y: 3 }, { x: 1, y: 4 }], ficha: 'avisos', item: 'aviso' },
    { id: 'escritorio', nombre: 'Escritorio del profe', desc: 'Con su taza de café de siempre.', foot: { x0: 2.05, y0: 2.1, x1: 4.95, y1: 2.95 }, h: 26, draw: escritorio, use: [{ x: 3, y: 3 }, { x: 2, y: 3 }, { x: 4, y: 3 }], ficha: 'sobre', item: 'taza' },
    { id: 'estante', nombre: 'Estante de libros', desc: 'Libros de matemática y mis títulos.', foot: { x0: 0.05, y0: 1.05, x1: 0.75, y1: 2.95 }, h: 48, draw: estante, use: [{ x: 1, y: 2 }, { x: 1, y: 1 }, { x: 0, y: 3 }], ficha: 'formacion', item: 'libro' },
    { id: 'vitrina', nombre: 'Vitrina de trofeos', desc: 'Premios del curso y del colegio.', foot: { x0: 7.1, y0: 0.1, x1: 8.9, y1: 0.75 }, h: 42, draw: vitrina, use: [{ x: 8, y: 1 }, { x: 7, y: 1 }], ficha: 'logros', item: 'medalla' },
    { id: 'buzon', nombre: 'Buzón', desc: 'Déjame un mensaje.', foot: { x0: 8.2, y0: 4.25, x1: 8.85, y1: 4.8 }, h: 26, draw: buzon, use: [{ x: 7, y: 4 }, { x: 8, y: 5 }, { x: 8, y: 3 }], ficha: 'contacto', item: 'carta' },
    pupitre(2, 5),
    pupitre(5, 5),
    pupitre(2, 7),
    pupitre(5, 7),
    silla(2, 6),
    silla(5, 6),
    silla(2, 8),
    silla(5, 8),
    { id: 'planta1', nombre: 'Planta', desc: 'Una suculenta que nunca se muere.', foot: { x0: 0.3, y0: 8.3, x1: 0.7, y1: 8.7 }, h: 22, draw: (ctx, t) => plant(ctx, 0, 8, t) },
    { id: 'planta2', nombre: 'Planta', desc: 'La riega el semanero.', foot: { x0: 8.3, y0: 8.3, x1: 8.7, y1: 8.7 }, h: 22, draw: (ctx, t) => plant(ctx, 8, 8, t) },
  ],
  npcs: [
    {
      id: 'profe',
      nombre: profe.apodo,
      lema: profe.lema,
      look: { skin: '#e8b48c', hair: '#2b1d14', style: 'corto', shirt: '#f4f4f4', pants: '#3b3b3b', shoes: '#5e3519', tie: '#d52b1e', vest: '#2f5d4a', glasses: true, beard: true },
      x: 3, y: 1, dx: 0, dy: 1,
      zona: { x0: 1, y0: 1, x1: 6, y1: 1 },
      ficha: 'sobre',
      frases: ['¿Viste la pizarra? Ahí están mis cursos.', 'Mi horario de atención está en el reloj.', 'Si necesitas algo, usa el buzón rojo.'],
      saludo: `¡Hola! Soy el ${profe.apodo}. Te doy la bienvenida a mi sala.`,
    },
  ],
}
