export const PAL = {
  k: '#22181c',
  w: '#ffffff',
  r: '#d52b1e',
  b: '#2a62c9',
  y: '#f2c14e',
  g: '#3f9b4a',
  n: '#8a5a33',
  s: '#f6d2b0',
  l: '#d9dde3',
  d: '#5b6372',
  c: '#fff4a8',
  o: '#e8873a',
  h: '#cfe3ff',
  e: '#e0b48c',
}

export const GRIDS = {
  flecha: [
    'k...........',
    'kk..........',
    'kwk.........',
    'kwwk........',
    'kwwwk.......',
    'kwwwwk......',
    'kwwwwwk.....',
    'kwwwwwhk....',
    'kwwwwwwhk...',
    'kwwwwwwwhk..',
    'kwwwwwwwwhk.',
    'kwwwwwwkkkkk',
    'kwwwkwwk....',
    'kwwkkwwhk...',
    'kwk..kwwk...',
    'kk...kwwhk..',
    'k.....kwwk..',
    '......kwwk..',
    '.......kk...',
  ],
  puntero: [
    '....kk..........',
    '...kwwk.........',
    '...kwwk.........',
    '...kwwk.........',
    '...kwwkkk.......',
    '...kwwkwwkkk....',
    '...kwwkwwkwwkk..',
    'kk.kwwwwwkwwwhk.',
    'kwkkwwwwwwwwwhk.',
    'kwwkwwwwwwwwwhk.',
    '.kwwwwwwwwwwwhk.',
    '..kwwwwwwwwwwhk.',
    '..kwwwwwwwwwhk..',
    '...kwwwwwwwwhk..',
    '....kwwwwwwhk...',
    '....kwwwwwwhk...',
    '....kkkkkkkkk...',
  ],
  credencial: [
    '..........',
    'kkkkkkkkkk',
    'kbbbbbbbbk',
    'kwwwwwwwwk',
    'kwsswkkkwk',
    'kwsswwwwwk',
    'kwbbwkkkwk',
    'kwbbwwwwwk',
    'kkkkkkkkkk',
  ],
  taza: [
    '...w.w....',
    '....w.w...',
    '.kkkkkkk..',
    '.krrrrrkkk',
    '.krwrrrk.k',
    '.krwrrrk.k',
    '.krrrrrkkk',
    '.krrrrrk..',
    '..kkkkk...',
  ],
  tiza: [
    '..........',
    '.......kk.',
    '.....kkwwk',
    '...kkwwwk.',
    '.kkwwwwk..',
    'kwwwwwk...',
    'klwwkk....',
    '.kkk......',
  ],
  libro: [
    '.kkkkkkk..',
    '.kgggggkk.',
    '.kgyyygkwk',
    '.kgggggkwk',
    '.kgyyygkwk',
    '.kgggggkwk',
    '.kgggggkwk',
    '.kgggggkk.',
    '.kkkkkkk..',
  ],
  aviso: [
    '....rr....',
    '...krrk...',
    '.kkkkkkkk.',
    '.kcccccck.',
    '.kcddddck.',
    '.kcccccck.',
    '.kcdddcck.',
    '.kcccccck.',
    '.kkkkkkkk.',
  ],
  reloj: [
    '....kk....',
    '...kyyk...',
    '..kkkkkk..',
    '.kwwwwwwk.',
    'kwwwkwwwwk',
    'kwwwkwwwwk',
    'kwwwkkkwwk',
    'kwwwwwwwwk',
    '.kwwwwwwk.',
    '..kkkkkk..',
  ],
  carta: [
    'kkkkkkkkkk',
    'kkwwwwwwkk',
    'kwkwwwwkwk',
    'kwwkwwkwwk',
    'kwwwkkwwwk',
    'kwwwwwwwwk',
    'kwwwwwwrwk',
    'kkkkkkkkkk',
  ],
  medalla: [
    '.bbk..kbb.',
    '..bbkkbb..',
    '...bbbb...',
    '....kk....',
    '...kyyk...',
    '..kyyyyk..',
    '..kyowyk..',
    '..kyyyyk..',
    '...kyyk...',
    '....kk....',
  ],
  casa: [
    '.....kk.....',
    '....krrk....',
    '...krrrrk...',
    '..krrrrrrk..',
    '.krrrrrrrrk.',
    'kkkkkkkkkkkk',
    '.kwwwwwwwwk.',
    '.kwbbwwnnwk.',
    '.kwbbwwnnwk.',
    '.kwwwwwnnwk.',
    '.kkkkkkkkkk.',
  ],
  mano: [
    '....kk......',
    '...kssk.kk..',
    '...kssksskk.',
    '.kkksskssksk',
    'ksskssksskk.',
    'ksssssssssk.',
    '.kssssssssk.',
    '..ksssssssk.',
    '...ksssssk..',
    '....kssssk..',
    '....kkkkkk..',
  ],
  polera: [
    '..kkk..kkk..',
    '.kbbbkkbbbk.',
    'kbbbbwwbbbbk',
    'kbbbbbbbbbbk',
    '.kkbbbbbbkk.',
    '..kbbbbbbk..',
    '..kbbbbbbk..',
    '..kbbbbbbk..',
    '..kkkkkkkk..',
  ],
  ayuda: [
    '...kkkkk...',
    '..kyyyyyk..',
    '.kyykkkyyk.',
    '.kkk..kyyk.',
    '.....kyyk..',
    '....kyyk...',
    '....kyyk...',
    '....kkkk...',
    '....kyyk...',
    '....kkkk...',
  ],
}

export function gridToSvg(grid, scale = 2) {
  const h = grid.length
  const w = Math.max(...grid.map((r) => r.length))
  let rects = ''
  grid.forEach((row, y) => {
    let x = 0
    while (x < row.length) {
      const ch = row[x]
      if (ch === '.' || !PAL[ch]) {
        x++
        continue
      }
      let run = 1
      while (row[x + run] === ch) run++
      rects += `<rect x="${x * scale}" y="${y * scale}" width="${run * scale}" height="${scale}" fill="${PAL[ch]}"/>`
      x += run
    }
  })
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w * scale}" height="${h * scale}" viewBox="0 0 ${w * scale} ${h * scale}" shape-rendering="crispEdges">${rects}</svg>`
}

export function svgUrl(svg) {
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`
}
