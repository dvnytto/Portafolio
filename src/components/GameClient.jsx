import { useCallback, useEffect, useRef, useState } from 'react'
import { Game, SCENES } from '../game/engine.js'
import { randomLook } from '../game/avatar.js'
import { fichas, objetos, respuestas, profe } from '../data/profe.js'
import Ventana from './Ventana.jsx'
import Ficha, { Ayuda } from './Ficha.jsx'
import Mano from './Mano.jsx'
import Look, { AvatarPreview } from './Look.jsx'
import Pix from './Pix.jsx'

function leerLook() {
  try {
    const l = JSON.parse(localStorage.getItem('look'))
    if (l && l.skin && l.shirt) return l
  } catch {
    return randomLook()
  }
  return randomLook()
}

function guardarLook(l) {
  try {
    localStorage.setItem('look', JSON.stringify(l))
  } catch {
    return
  }
}

const normal = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
let uid = 1

export default function GameClient({ tengo, setTengo, apiRef }) {
  const wrap = useRef(null)
  const canvas = useRef(null)
  const labels = useRef(null)
  const hover = useRef(null)
  const game = useRef(null)
  const [look, setLook] = useState(leerLook)
  const [escena, setEscena] = useState('plaza')
  const [cargando, setCargando] = useState(null)
  const [ventanas, setVentanas] = useState([])
  const [burbujas, setBurbujas] = useState([])
  const [sel, setSel] = useState(null)
  const [mano, setMano] = useState(false)
  const [nuevo, setNuevo] = useState(null)
  const [aviso, setAviso] = useState(null)
  const [texto, setTexto] = useState('')
  const [size, setSize] = useState({ w: 800, h: 560 })
  const tengoRef = useRef(tengo)
  const escenaRef = useRef(escena)
  const zTop = useRef(10)
  tengoRef.current = tengo
  escenaRef.current = escena

  const abrir = useCallback((id, tipo, titulo, ancho = 320) => {
    setVentanas((vs) => {
      const ya = vs.find((v) => v.id === id)
      zTop.current += 1
      if (ya) return vs.map((v) => (v.id === id ? { ...v, z: zTop.current } : v))
      const cw = wrap.current?.clientWidth || 800
      const n = vs.length % 5
      const angosto = cw < 560
      const w = angosto ? cw - 16 : ancho
      const izq = id === 'bienvenida' || id === 'navegador'
      const x = angosto ? 8 : izq ? 16 + n * 26 : Math.max(8, cw - w - 24 - n * 26)
      const y = 14 + n * 26
      return [...vs, { id, tipo, titulo, x, y, z: zTop.current, ancho: w }]
    })
  }, [])

  const cerrar = (id) => setVentanas((vs) => vs.filter((v) => v.id !== id))
  const enfocar = (id) => {
    zTop.current += 1
    setVentanas((vs) => vs.map((v) => (v.id === id ? { ...v, z: zTop.current } : v)))
  }
  const mover = (id, x, y) => {
    const cw = wrap.current?.clientWidth || 800
    const ch = wrap.current?.clientHeight || 560
    setVentanas((vs) => vs.map((v) => (v.id === id ? { ...v, x: Math.max(-v.ancho + 60, Math.min(cw - 60, x)), y: Math.max(0, Math.min(ch - 40, y)) } : v)))
  }

  const abrirFicha = useCallback(
    (id) => {
      if (id === 'ayuda') return abrir('ayuda', 'ayuda', 'Cómo se juega')
      if (fichas[id]) abrir(`ficha_${id}`, 'ficha', fichas[id].titulo)
    },
    [abrir],
  )

  const guardar = useCallback(
    (item) => {
      if (!item || tengoRef.current.includes(item)) return
      const o = objetos.find((x) => x.id === item)
      const lista = [...tengoRef.current, item]
      setTengo(lista)
      setNuevo(item)
      setAviso(`Guardaste ${o.nombre.toLowerCase()} en tu mano`)
      setTimeout(() => setAviso(null), 2800)
      if (lista.length === objetos.length) {
        setTimeout(() => {
          const p = game.current?.npcs.find((n) => n.id === 'profe')
          if (p) game.current.say(p, '¡Encontraste todos mis objetos! Bien hecho.')
        }, 1400)
      }
    },
    [setTengo],
  )

  const irA = useCallback((to) => {
    if (!game.current || cargando) return
    game.current.paused = true
    setCargando(to)
    setSel(null)
    setBurbujas([])
    setTimeout(() => {
      game.current.load(to, escenaRef.current !== to)
      game.current.paused = false
      setBurbujas([])
      setEscena(to)
      setCargando(null)
    }, 1100)
  }, [cargando])
  const irRef = useRef(irA)
  irRef.current = irA

  useEffect(() => {
    const g = new Game(canvas.current, { labels: labels.current, hover: hover.current }, {
      look,
      onSay: (b) =>
        setBurbujas((bs) => [...bs.map((x) => ({ ...x, row: x.row + 1 })).filter((x) => x.row < 8), { ...b, key: uid++, row: 0 }]),
      onSelect: (s) => setSel(s),
      onInspect: (o) => {
        abrirFicha(o.ficha)
        guardar(o.item)
      },
      onDoor: (to) => irRef.current(to),
    })
    game.current = g
    g.load('plaza')
    const ro = new ResizeObserver(([e]) => {
      const w = Math.floor(e.contentRect.width)
      const h = Math.floor(e.contentRect.height)
      g.resize(w, h)
      setSize({ w, h })
    })
    ro.observe(wrap.current)
    abrir('bienvenida', 'bienvenida', 'Te damos la bienvenida', 340)
    return () => {
      ro.disconnect()
      g.destroy()
    }
  }, [])

  useEffect(() => {
    const id = setInterval(() => setBurbujas((bs) => bs.map((x) => ({ ...x, row: x.row + 1 })).filter((x) => x.row < 8)), 5000)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    game.current?.setLook(look)
    guardarLook(look)
  }, [look])

  useEffect(() => {
    if (!apiRef) return
    apiRef.current = {
      irA: (id) => (escenaRef.current === id ? null : irRef.current(id)),
      abrirMano: () => setMano(true),
      ayuda: () => abrirFicha('ayuda'),
    }
  }, [apiRef, abrirFicha])

  const hablar = (e) => {
    e.preventDefault()
    const t = texto.trim().slice(0, 90)
    if (!t || !game.current) return
    setTexto('')
    game.current.playerSay(t)
    const n = normal(t)
    const hits = respuestas.filter((x) => x.claves.some((k) => n.includes(normal(k))))
    const r = hits.find((x) => x.ficha) || hits[0]
    const g = game.current
    const quien = escenaRef.current === 'sala' ? g.npcs.find((x) => x.id === 'profe') : g.npcs[Math.floor(Math.random() * g.npcs.length)]
    if (!quien) return
    let resp = r?.texto
    if (!resp && escenaRef.current === 'sala' && t.includes('?')) resp = 'Buena pregunta. Revisa los muebles de la sala, ahí está todo.'
    if (!resp && escenaRef.current === 'plaza' && r) resp = '¡Hola! Entra por la puerta roja del colegio.'
    if (escenaRef.current === 'plaza' && r && r.ficha) resp = 'Eso lo sabe el profe. Está en su sala.'
    if (!resp) return
    setTimeout(() => {
      g.say(quien, resp)
      if (r?.ficha && escenaRef.current === 'sala') abrirFicha(r.ficha)
    }, 900)
  }

  const tecla = (e) => {
    const m = { ArrowUp: [-1, -1], ArrowDown: [1, 1], ArrowLeft: [-1, 1], ArrowRight: [1, -1] }[e.key]
    if (!m) return
    e.preventDefault()
    game.current?.keyMove(m[0], m[1])
  }

  const sc = SCENES[escena]
  const base = Math.round(size.h * 0.4)

  return (
    <div className="cliente">
      <div className="cliente-vista" ref={wrap}>
        <canvas
          ref={canvas}
          className="lienzo"
          tabIndex={0}
          aria-label={`${sc.nombre}. Haz clic en el piso para caminar o usa las flechas del teclado.`}
          onClick={(e) => game.current?.click(e.clientX, e.clientY)}
          onPointerMove={(e) => game.current?.pointerMove(e.clientX, e.clientY)}
          onPointerLeave={() => game.current?.pointerLeave()}
          onKeyDown={tecla}
        />
        <div className="capa-carteles" ref={labels} aria-hidden="true" />
        <div className="etiqueta-hover" ref={hover} aria-hidden="true" />

        <div className="burbujas" aria-live="polite">
          {burbujas.map((b) => (
            <p
              key={b.key}
              className={`burbuja ${b.npc ? 'burbuja-npc' : ''} ${b.id === 'profe' ? 'burbuja-profe' : ''}`}
              style={{ left: Math.max(90, Math.min(size.w - 90, b.x)), top: base - b.row * 27 }}
            >
              <strong>{b.nombre}:</strong> {b.text}
            </p>
          ))}
        </div>

        <div className="sala-tag">
          <strong>{sc.nombre}</strong>
          <span>{escena === 'sala' ? `Dueño: ${profe.apodo}` : 'Camina hasta la puerta roja'}</span>
        </div>

        {sel && (
          <div className="infostand">
            <button className="ventana-x" onClick={() => setSel(null)} aria-label="Cerrar información">
              <span aria-hidden="true">x</span>
            </button>
            {sel.tipo === 'avatar' && <AvatarPreview look={sel.yo ? look : sel.look} scale={2} />}
            <div>
              <strong>{sel.yo ? 'Tú' : sel.nombre}</strong>
              <p>{sel.desc}</p>
              {sel.ficha && (
                <button className="boton chico" onClick={() => abrirFicha(sel.ficha)}>
                  Ver ficha
                </button>
              )}
              {sel.yo && (
                <button className="boton chico" onClick={() => abrir('look', 'look', 'Cambia tu look', 300)}>
                  Cambiar look
                </button>
              )}
            </div>
          </div>
        )}

        {ventanas.map((v) => (
          <Ventana
            key={v.id}
            titulo={v.titulo}
            x={v.x}
            y={v.y}
            z={v.z}
            ancho={v.ancho}
            onMove={(x, y) => mover(v.id, x, y)}
            onFocus={() => enfocar(v.id)}
            onClose={() => cerrar(v.id)}
          >
            {v.tipo === 'ficha' && <Ficha id={v.id.replace('ficha_', '')} />}
            {v.tipo === 'ayuda' && <Ayuda />}
            {v.tipo === 'bienvenida' && <Ayuda onClose={() => cerrar(v.id)} />}
            {v.tipo === 'look' && <Look look={look} onChange={setLook} />}
            {v.tipo === 'navegador' && (
              <ul className="navegador">
                {Object.values(SCENES).map((s) => (
                  <li key={s.id}>
                    <div>
                      <strong>{s.nombre}</strong>
                      <span>{s.id === 'sala' ? `Dueño: ${profe.apodo}` : 'Al aire libre'}</span>
                    </div>
                    {escena === s.id ? (
                      <em>Estás aquí</em>
                    ) : (
                      <button
                        className="boton chico verde"
                        onClick={() => {
                          cerrar('navegador')
                          irA(s.id)
                        }}
                      >
                        Ir
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </Ventana>
        ))}

        {mano && <Mano tengo={tengo} nuevo={nuevo} onClose={() => setMano(false)} onUsar={(o) => abrirFicha(o.ficha)} />}

        {aviso && (
          <p className="aviso" role="status">
            {aviso}
          </p>
        )}

        {cargando && (
          <div className="cargando" role="status">
            <div className="cargando-caja">
              <p>Cargando {SCENES[cargando].nombre.toLowerCase()}</p>
              <div className="barra">
                <span />
              </div>
            </div>
          </div>
        )}
      </div>

      <form className="barra-abajo" onSubmit={hablar}>
        <label className="chat">
          <span className="sr">Escribe para hablar</span>
          <input value={texto} onChange={(e) => setTexto(e.target.value)} maxLength={90} placeholder="Escribe aquí y presiona Enter para hablar" />
        </label>
        <nav className="iconos" aria-label="Herramientas">
          <button type="button" onClick={() => abrir('navegador', 'navegador', 'Navegador', 300)}>
            <Pix name="casa" scale={2} />
            <span>Navegador</span>
          </button>
          <button type="button" className={aviso ? 'pulsa' : ''} onClick={() => setMano((m) => !m)} aria-pressed={mano}>
            <Pix name="mano" scale={2} />
            <span>Mano</span>
          </button>
          <button type="button" onClick={() => abrir('look', 'look', 'Cambia tu look', 300)}>
            <Pix name="polera" scale={2} />
            <span>Look</span>
          </button>
          <button type="button" onClick={() => abrirFicha('ayuda')}>
            <Pix name="ayuda" scale={2} />
            <span>Ayuda</span>
          </button>
        </nav>
      </form>
    </div>
  )
}
