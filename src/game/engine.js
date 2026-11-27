import { proj, unproj, diamond, diamondEdges, diamondOutline, faceRect, leftFace, rightFace, ellipse, px, shade } from './iso.js'
import { avatarSprite, AV_AX, AV_AY, AV_W, AV_H } from './avatar.js'
import { findPath, dirFrom } from './path.js'
import { facePoint } from './decor.js'
import { plaza } from './plaza.js'
import { sala } from './sala.js'

export const SCENES = { plaza, sala }
const STEP = 0.44

function makeAvatar(o, isPlayer) {
  const d = dirFrom(o.dx ?? 1, o.dy ?? 1)
  return {
    id: o.id,
    nombre: o.nombre,
    lema: o.lema,
    look: o.look,
    npc: !isPlayer,
    def: o,
    x: o.x,
    y: o.y,
    fx: o.x,
    fy: o.y,
    from: null,
    to: null,
    t: 0,
    path: [],
    view: d.view,
    flip: d.flip,
    frame: 0,
    anim: 0,
    sit: null,
    wait: 2 + Math.random() * 5,
    onArrive: null,
  }
}

function hexHit(b, h, x, y) {
  const L = proj(b.x0, b.y1)
  const F = proj(b.x1, b.y1)
  const R = proj(b.x1, b.y0)
  const B = proj(b.x0, b.y0)
  const poly = [L, F, R, { x: R.x, y: R.y - h }, { x: B.x, y: B.y - h }, { x: L.x, y: L.y - h }]
  let inside = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i]
    const c = poly[j]
    if (a.y > y !== c.y > y && x < ((c.x - a.x) * (y - a.y)) / (c.y - a.y) + a.x) inside = !inside
  }
  return inside
}

function overlap(a, b) {
  return a.sx0 < b.sx1 && b.sx0 < a.sx1 && a.sy0 < b.sy1 && b.sy0 < a.sy1
}

function behind(a, b) {
  const ax = a.b.x1 <= b.b.x0 + 0.001
  const ay = a.b.y1 <= b.b.y0 + 0.001
  const bx = b.b.x1 <= a.b.x0 + 0.001
  const by = b.b.y1 <= a.b.y0 + 0.001
  if ((ax || ay) && !(bx || by)) return true
  if ((bx || by) && !(ax || ay)) return false
  const ca = a.b.x0 + a.b.x1 + a.b.y0 + a.b.y1
  const cb = b.b.x0 + b.b.x1 + b.b.y0 + b.b.y1
  if (Math.abs(ca - cb) > 0.001) return ca < cb
  return (a.z || 0) < (b.z || 0)
}

export class Game {
  constructor(canvas, ui, cb) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d')
    this.ui = ui
    this.cb = cb
    this.scale = 2
    this.W = 300
    this.H = 200
    this.cam = { x: 0, y: 0 }
    this.camReady = false
    this.hoverTile = null
    this.hoverObj = null
    this.time = 0
    this.last = performance.now()
    this.player = makeAvatar({ id: 'yo', nombre: 'Tú', lema: 'De visita en el colegio', look: cb.look, x: 0, y: 0 }, true)
    this.drawList = []
    this.paused = false
    this.reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    this.loop = this.loop.bind(this)
    this.raf = requestAnimationFrame(this.loop)
  }

  destroy() {
    this.dead = true
    cancelAnimationFrame(this.raf)
  }

  resize(cssW, cssH) {
    const s = cssW >= 760 ? 2 : cssW >= 480 ? 1.5 : 1.25
    this.scale = s
    this.W = Math.ceil(cssW / s)
    this.H = Math.ceil(cssH / s)
    this.canvas.width = this.W
    this.canvas.height = this.H
    this.canvas.style.width = `${this.W * s}px`
    this.canvas.style.height = `${this.H * s}px`
    this.ctx.imageSmoothingEnabled = false
    this.camReady = false
  }

  load(id, fromDoor) {
    const sc = SCENES[id]
    this.scene = sc
    this.blocked = new Set()
    this.seats = new Map()
    for (const o of sc.objects) {
      if (o.foot) {
        for (let x = Math.floor(o.foot.x0); x < Math.ceil(o.foot.x1); x++) {
          for (let y = Math.floor(o.foot.y0); y < Math.ceil(o.foot.y1); y++) this.blocked.add(`${x},${y}`)
        }
      }
      for (const s of o.seats || []) this.seats.set(`${s.x},${s.y}`, { ...s, obj: o })
      if (o.wall) {
        const { f, u0, u1, v0, v1 } = o.wall
        const pts = [facePoint(f, u0, v0), facePoint(f, u1, v0), facePoint(f, u0, v1), facePoint(f, u1, v1)]
        o.rect = {
          x0: Math.min(...pts.map((p) => p.x)),
          x1: Math.max(...pts.map((p) => p.x)),
          y0: Math.min(...pts.map((p) => p.y)),
          y1: Math.max(...pts.map((p) => p.y)),
        }
      }
    }
    this.npcs = (sc.npcs || []).map((n) => makeAvatar(n, false))
    const sp = fromDoor && sc.returnSpawn ? sc.returnSpawn : sc.spawn
    const p = this.player
    Object.assign(p, { x: sp.x, y: sp.y, fx: sp.x, fy: sp.y, from: null, to: null, path: [], sit: null, onArrive: null })
    const d = dirFrom(sp.dx, sp.dy)
    p.view = d.view
    p.flip = d.flip
    this.justArrived = true
    if (sp.step) setTimeout(() => this.walkTo(sp.step.x, sp.step.y), 350)
    this.camReady = false
    this.hoverObj = null
    this.hoverTile = null
    this.buildLabels()
    for (const n of this.npcs) {
      if (n.def.saludo) setTimeout(() => this.say(n, n.def.saludo), 1100)
    }
  }

  buildLabels() {
    const layer = this.ui.labels
    if (!layer) return
    layer.innerHTML = ''
    this.labelEls = {}
    if (this.scene.id === 'plaza') {
      const el = document.createElement('div')
      el.className = 'cartel'
      el.textContent = this.scene.objects[0].nombre
      layer.appendChild(el)
      this.labelEls.cartel = el
    }
  }

  tileFree(x, y, who) {
    const sc = this.scene
    if (x < 0 || y < 0 || x >= sc.w || y >= sc.h) return false
    if (!sc.floor(x, y)) return false
    const k = `${x},${y}`
    if (this.blocked.has(k) && !this.seats.has(k)) return false
    const all = [this.player, ...this.npcs]
    for (const a of all) {
      if (a === who) continue
      const ax = a.to ? a.to.x : a.x
      const ay = a.to ? a.to.y : a.y
      if (ax === x && ay === y) return false
      if (a.x === x && a.y === y) return false
    }
    return true
  }

  walkTo(x, y, onArrive, who = this.player) {
    const start = who.to ? { x: who.to.x, y: who.to.y } : { x: who.x, y: who.y }
    const canWalk = (cx, cy) => {
      if (cx === start.x && cy === start.y) return true
      const k = `${cx},${cy}`
      if (this.seats.has(k) && !(cx === x && cy === y)) return false
      return this.tileFree(cx, cy, who)
    }
    const path = findPath(start, { x, y }, canWalk)
    if (!path) return false
    who.path = path
    who.onArrive = onArrive || null
    if (who.sit) {
      who.sit = null
    }
    if (!path.length && !who.to) this.arrive(who)
    return true
  }

  arrive(who) {
    const k = `${who.x},${who.y}`
    const seat = this.seats.get(k)
    if (seat) {
      who.sit = seat
      const d = dirFrom(seat.dx, seat.dy)
      who.view = d.view
      who.flip = d.flip
    }
    const cb = who.onArrive
    who.onArrive = null
    if (cb) cb()
    if (who === this.player) {
      const door = (this.scene.doors || []).find((d) => d.x === who.x && d.y === who.y)
      if (door && !this.justArrived) this.cb.onDoor?.(door.to)
      this.justArrived = false
    }
  }

  face(who, tx, ty) {
    const d = dirFrom(Math.sign(tx - who.x), Math.sign(ty - who.y))
    who.view = d.view
    who.flip = d.flip
  }

  stepAvatar(a, dt) {
    if (!a.to && a.path.length) {
      const n = a.path[0]
      if (!this.tileFree(n.x, n.y, a)) {
        const goal = a.path[a.path.length - 1]
        const cb = a.onArrive
        a.path = []
        if (goal.x !== n.x || goal.y !== n.y) this.walkTo(goal.x, goal.y, cb, a)
        return
      }
      a.path.shift()
      a.from = { x: a.x, y: a.y }
      a.to = n
      a.t = 0
      a.sit = null
      const d = dirFrom(n.x - a.x, n.y - a.y)
      a.view = d.view
      a.flip = d.flip
      if (a === this.player) this.justArrived = false
    }
    if (a.to) {
      a.t += dt / STEP
      a.anim += dt
      a.frame = [0, 1, 0, 3][Math.floor(a.anim * 7) % 4]
      if (a.t >= 1) {
        a.x = a.to.x
        a.y = a.to.y
        a.fx = a.x
        a.fy = a.y
        a.to = null
        a.from = null
        if (!a.path.length) {
          a.frame = 0
          this.arrive(a)
        }
      } else {
        a.fx = a.from.x + (a.to.x - a.from.x) * a.t
        a.fy = a.from.y + (a.to.y - a.from.y) * a.t
      }
    }
  }

  npcThink(n, dt) {
    if (n.to || n.path.length || n.busy) return
    n.wait -= dt
    if (n.wait > 0) return
    n.wait = 4 + Math.random() * 7
    const z = n.def.zona
    if (!z) return
    for (let i = 0; i < 8; i++) {
      const x = z.x0 + Math.floor(Math.random() * (z.x1 - z.x0 + 1))
      const y = z.y0 + Math.floor(Math.random() * (z.y1 - z.y0 + 1))
      if (this.seats.has(`${x},${y}`)) continue
      if (this.tileFree(x, y, n) && this.walkTo(x, y, null, n)) break
    }
    if (Math.random() < 0.35 && n.def.frases) {
      const f = n.def.frases[Math.floor(Math.random() * n.def.frases.length)]
      setTimeout(() => this.say(n, f), 800)
    }
  }

  say(a, text) {
    if (this.dead || this.paused) return
    if (this.scene && !this.npcs.includes(a) && a !== this.player) return
    const p = this.avatarScreen(a)
    this.cb.onSay?.({ id: a.id, nombre: a.nombre, text, x: (p.x + this.cam.x) * this.scale, npc: a.npc })
  }

  avatarScreen(a) {
    const p = proj(a.fx + 0.5, a.fy + 0.5, a.sit ? a.sit.z : 0)
    return p
  }

  toWorld(clientX, clientY) {
    const r = this.canvas.getBoundingClientRect()
    const sx = ((clientX - r.left) / r.width) * this.W - this.cam.x
    const sy = ((clientY - r.top) / r.height) * this.H - this.cam.y
    return { sx, sy }
  }

  pick(sx, sy) {
    for (let i = this.drawList.length - 1; i >= 0; i--) {
      const d = this.drawList[i]
      if (sx >= d.sx0 && sx < d.sx1 && sy >= d.sy0 && sy < d.sy1) {
        if (d.kind === 'avatar') {
          const lx = Math.floor(sx - d.sx0)
          const ly = Math.floor(sy - d.sy0)
          const spr = d.sprite
          if (spr) {
            const ix = d.flip ? AV_W - 1 - lx : lx
            const a = spr.getContext('2d').getImageData(ix, ly, 1, 1).data[3]
            if (!a) continue
          }
          return d
        }
        if (d.kind === 'obj') {
          if (hexHit(d.b, d.h, sx, sy)) return d
        }
      }
    }
    for (const o of this.scene.objects) {
      if (o.rect && sx >= o.rect.x0 && sx < o.rect.x1 && sy >= o.rect.y0 && sy < o.rect.y1) return { kind: 'obj', obj: o }
    }
    return null
  }

  tileAt(sx, sy) {
    const u = unproj(sx, sy)
    return { x: Math.floor(u.x), y: Math.floor(u.y) }
  }

  pointerMove(cx, cy) {
    const { sx, sy } = this.toWorld(cx, cy)
    const hit = this.pick(sx, sy)
    this.hoverObj = hit
    const t = this.tileAt(sx, sy)
    this.hoverTile = !hit && this.scene.floor(t.x, t.y) && t.x >= 0 && t.y >= 0 && t.x < this.scene.w && t.y < this.scene.h ? t : null
    this.canvas.dataset.hover = hit ? 'obj' : this.hoverTile ? 'tile' : ''
    const lab = this.ui.hover
    if (lab) {
      if (hit) {
        const name = hit.kind === 'avatar' ? hit.av.nombre : hit.obj.nombre
        lab.textContent = name
        lab.style.display = 'block'
        lab.style.transform = `translate(${(sx + this.cam.x) * this.scale + 14}px, ${(sy + this.cam.y) * this.scale + 18}px)`
      } else lab.style.display = 'none'
    }
  }

  pointerLeave() {
    this.hoverTile = null
    this.hoverObj = null
    if (this.ui.hover) this.ui.hover.style.display = 'none'
  }

  click(cx, cy) {
    const { sx, sy } = this.toWorld(cx, cy)
    const hit = this.pick(sx, sy)
    if (hit?.kind === 'avatar') {
      const a = hit.av
      this.cb.onSelect?.({ tipo: 'avatar', id: a.id, nombre: a.nombre, desc: a.lema, look: a.look, ficha: a.def.ficha, yo: a === this.player })
      if (a.npc) {
        a.busy = true
        this.face(a, this.player.x, this.player.y)
        const f = a.def.frases[Math.floor(Math.random() * a.def.frases.length)]
        this.say(a, f)
        setTimeout(() => (a.busy = false), 4000)
      }
      return
    }
    if (hit?.kind === 'obj') return this.useObject(hit.obj)
    const t = this.tileAt(sx, sy)
    if (this.scene.floor(t.x, t.y)) {
      const seat = this.seats.get(`${t.x},${t.y}`)
      if (seat) return this.useObject(seat.obj)
      this.walkTo(t.x, t.y)
    }
  }

  useObject(o) {
    this.cb.onSelect?.({ tipo: 'obj', id: o.id, nombre: o.nombre, desc: o.desc, ficha: o.ficha })
    if (o.seats) {
      const free = o.seats.find((s) => this.tileFree(s.x, s.y, this.player)) || o.seats[0]
      const here = this.player.x === free.x && this.player.y === free.y && !this.player.to
      if (here) return this.arrive(this.player)
      this.walkTo(free.x, free.y)
      return
    }
    const uses = Array.isArray(o.use) ? o.use : o.use ? [o.use] : []
    const p = this.player
    const done = () => {
      if (o.foot) {
        const tx = Math.floor(Math.min(Math.max(p.x + 0.5, o.foot.x0), o.foot.x1 - 0.01))
        const ty = Math.floor(Math.min(Math.max(p.y + 0.5, o.foot.y0), o.foot.y1 - 0.01))
        this.face(p, tx, ty)
      } else if (o.wall) {
        if (o.wall.f.dir === 1) this.face(p, p.x, -1)
        else this.face(p, -1, p.y)
      }
      if (o.ficha) this.cb.onInspect?.(o)
    }
    const at = uses.find((u) => u.x === p.x && u.y === p.y && !p.to)
    if (at) return done()
    const sorted = [...uses].sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))
    for (const u of sorted) {
      if (this.walkTo(u.x, u.y, done)) return
    }
    if (o.ficha) this.cb.onInspect?.(o)
  }

  setLook(look) {
    this.player.look = look
  }

  keyMove(dx, dy) {
    const p = this.player
    const bx = p.to ? p.to.x : p.x
    const by = p.to ? p.to.y : p.y
    const tries = [[dx, dy], [dx, 0], [0, dy]]
    for (const [tx, ty] of tries) {
      if (!tx && !ty) continue
      if (this.walkTo(bx + tx, by + ty)) return
    }
  }

  playerSay(text) {
    this.say(this.player, text)
  }

  updateCamera(snap) {
    const b = this.scene.bounds
    const p = this.avatarScreen(this.player)
    const fit = (lo, hi, view, focus) => {
      const size = hi - lo
      if (size + 16 <= view) return Math.round(view / 2 - (lo + hi) / 2)
      const want = view / 2 - focus
      return Math.max(view - hi - 8, Math.min(-lo + 8, want))
    }
    const tx = fit(b.x0, b.x1, this.W, p.x)
    const ty = fit(b.y0, b.y1, this.H, p.y - 30)
    if (snap || !this.camReady) {
      this.cam.x = tx
      this.cam.y = ty
      this.camReady = true
    } else {
      this.cam.x += (tx - this.cam.x) * 0.08
      this.cam.y += (ty - this.cam.y) * 0.08
    }
  }

  loop(now) {
    this.raf = requestAnimationFrame(this.loop)
    const dt = Math.min(0.05, (now - this.last) / 1000)
    this.last = now
    if (!this.scene || this.paused) return
    this.time += this.reduced ? dt * 0.25 : dt
    this.stepAvatar(this.player, dt)
    for (const n of this.npcs) {
      this.npcThink(n, dt)
      this.stepAvatar(n, dt)
    }
    this.updateCamera(false)
    this.render()
  }

  render() {
    const { ctx, W, H, scene: sc } = this
    const t = this.time
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    sc.background(ctx, W, H, t, this.cam)
    const cx = Math.round(this.cam.x)
    const cy = Math.round(this.cam.y)
    ctx.translate(cx, cy)
    if (sc.walls) sc.walls(ctx, t)
    for (const o of sc.objects) if (o.wall) o.draw(ctx, t, o)
    const lf = leftFace(0, sc.w, sc.h, 0)
    const rf = rightFace(sc.w, 0, sc.h, 0)
    for (let y = 0; y < sc.h; y++) {
      for (let x = 0; x < sc.w; x++) {
        const c = sc.floor(x, y)
        if (!c) continue
        const p = proj(x, y)
        diamond(ctx, p.x, p.y, c)
        diamondEdges(ctx, p.x, p.y, shade(c, 0.1))
      }
    }
    faceRect(ctx, lf, 0, lf.len, -sc.thickness, 0, sc.side[0])
    faceRect(ctx, rf, 0, rf.len, -sc.thickness, 0, sc.side[1])
    faceRect(ctx, lf, 0, lf.len, -2, 0, shade(sc.side[0], 0.2))
    faceRect(ctx, rf, 0, rf.len, -2, 0, shade(sc.side[1], 0.2))
    if (sc.floorDecor) sc.floorDecor(ctx, t)
    if (this.hoverTile) {
      const p = proj(this.hoverTile.x, this.hoverTile.y)
      diamondOutline(ctx, p.x, p.y, 'rgba(255,255,255,0.9)')
    }

    const list = []
    const addBox = (b, h, draw, kind, extra) => {
      const L = proj(b.x0, b.y1)
      const R = proj(b.x1, b.y0)
      const B = proj(b.x0, b.y0)
      const F = proj(b.x1, b.y1)
      list.push({ b, h, sx0: L.x - 1, sx1: R.x + 1, sy0: B.y - h - 2, sy1: F.y + 1, draw, kind, ...extra })
    }
    for (const o of sc.objects) {
      if (o.wall) continue
      if (o.parts) for (const part of o.parts) addBox(part.b, part.h, (c) => part.draw(c, t, o), 'obj', { obj: o })
      else addBox(o.foot, o.h, (c) => o.draw(c, t, o), 'obj', { obj: o })
    }
    for (const a of [this.player, ...this.npcs]) {
      const p = this.avatarScreen(a)
      const spr = avatarSprite(a.look, a.view, a.to ? a.frame : 0, !!a.sit)
      const x = Math.round(p.x - AV_AX)
      const y = Math.round(p.y - AV_AY)
      list.push({
        b: { x0: a.fx + 0.3, y0: a.fy + 0.3, x1: a.fx + 0.7, y1: a.fy + 0.7 },
        z: 1,
        sx0: x, sx1: x + AV_W, sy0: y, sy1: y + AV_H,
        kind: 'avatar', av: a, sprite: spr, flip: a.flip,
        draw: (c) => {
          if (!a.sit) ellipse(c, p.x, p.y - 1, 7, 2, 'rgba(0,0,0,0.22)')
          if (a.flip) {
            c.save()
            c.translate(x + AV_W, y)
            c.scale(-1, 1)
            c.drawImage(spr, 0, 0)
            c.restore()
          } else c.drawImage(spr, x, y)
        },
      })
    }
    const n = list.length
    const before = list.map(() => [])
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        if (!overlap(list[i], list[j])) continue
        if (behind(list[i], list[j])) before[j].push(i)
        else before[i].push(j)
      }
    }
    const out = []
    const mark = new Uint8Array(n)
    const visit = (i) => {
      if (mark[i]) return
      mark[i] = 1
      for (const k of before[i]) visit(k)
      out.push(list[i])
    }
    const order = list.map((_, i) => i).sort((i, j) => list[i].sy1 - list[j].sy1)
    for (const i of order) visit(i)
    for (const d of out) d.draw(ctx)
    this.drawList = out
    if (sc.id === 'plaza') {
      for (const d of sc.doors) {
        const p = proj(d.x + 0.5, d.y + 0.5)
        this.arrow(ctx, p.x, p.y - 38 + Math.round(Math.sin(t * 4) * 2))
      }
    }

    if (this.hoverObj && this.hoverObj.kind === 'obj' && this.hoverObj.obj.rect) {
      const r = this.hoverObj.obj.rect
      px(ctx, r.x0 - 1, r.y0 - 1, r.x1 - r.x0 + 2, 1, '#ffffff')
      px(ctx, r.x0 - 1, r.y1, r.x1 - r.x0 + 2, 1, '#ffffff')
      px(ctx, r.x0 - 1, r.y0 - 1, 1, r.y1 - r.y0 + 2, '#ffffff')
      px(ctx, r.x1, r.y0 - 1, 1, r.y1 - r.y0 + 2, '#ffffff')
    }
    this.positionLabels(cx, cy)
  }

  arrow(ctx, x, y) {
    const rows = [[-4, 9], [-4, 9], [-4, 9], [-8, 17], [-7, 15], [-6, 13], [-5, 11], [-4, 9], [-3, 7], [-2, 5], [-1, 3]]
    rows.forEach(([o, w], i) => px(ctx, x + o - 1, y + i - 1, w + 2, 3, '#3a1a0a'))
    rows.forEach(([o, w], i) => px(ctx, x + o, y + i, w, 1, i < 3 ? '#ffe27a' : '#f2b632'))
  }

  positionLabels(cx, cy) {
    const el = this.labelEls?.cartel
    const o = this.scene.objects[0]
    if (el && o.sign) {
      el.style.transform = `translate(${(o.sign.x + cx) * this.scale}px, ${(o.sign.y + cy) * this.scale}px) translate(-50%, -50%) skewY(26.565deg)`
      el.style.fontSize = `${Math.round(5 * this.scale)}px`
    }
  }
}
