import { useEffect, useRef, useState } from 'react'
import { paintHand, HAND_W, HAND_H, PALM } from '../ui/handArt.js'
import { objetos } from '../data/profe.js'
import Pix from './Pix.jsx'

const POR_PAGINA = 9

export default function Mano({ tengo, onUsar, onClose, nuevo }) {
  const arte = useRef(null)
  const [pagina, setPagina] = useState(0)
  const [foco, setFoco] = useState(null)

  useEffect(() => {
    if (arte.current) paintHand(arte.current)
  }, [])

  const mios = objetos.filter((o) => tengo.includes(o.id))
  const paginas = Math.max(1, Math.ceil(mios.length / POR_PAGINA))
  const visibles = mios.slice(pagina * POR_PAGINA, pagina * POR_PAGINA + POR_PAGINA)
  const slots = Array.from({ length: POR_PAGINA }, (_, i) => visibles[i] || null)
  const sel = foco ? objetos.find((o) => o.id === foco) : null

  return (
    <aside className="mano" aria-label="Tu mano con objetos">
      <div className="mano-tope">
        <span className="mano-titulo">Tu mano</span>
        <span className="mano-cuenta">
          {mios.length} de {objetos.length}
        </span>
        <button className="ventana-x" onClick={onClose} aria-label="Cerrar la mano">
          <span aria-hidden="true">x</span>
        </button>
      </div>
      <div className="mano-cuerpo" style={{ aspectRatio: `${HAND_W} / ${HAND_H}` }}>
        <canvas ref={arte} className="mano-arte" />
        <ul
          className="mano-slots"
          style={{
            left: `${(PALM.x0 / HAND_W) * 100}%`,
            top: `${(PALM.y0 / HAND_H) * 100}%`,
            width: `${((PALM.x1 - PALM.x0) / HAND_W) * 100}%`,
            height: `${((PALM.y1 - PALM.y0) / HAND_H) * 100}%`,
          }}
        >
          {slots.map((o, i) => (
            <li key={o ? o.id : `vacio${i}`}>
              {o ? (
                <button
                  className={`slot ${nuevo === o.id ? 'slot-nuevo' : ''}`}
                  onClick={() => onUsar(o)}
                  onMouseEnter={() => setFoco(o.id)}
                  onFocus={() => setFoco(o.id)}
                  aria-label={o.nombre}
                >
                  <Pix name={o.id} scale={3} />
                </button>
              ) : (
                <span className="slot slot-vacio" />
              )}
            </li>
          ))}
        </ul>
        {paginas > 1 && (
          <div className="mano-paginas">
            <button className="boton chico" disabled={pagina === 0} onClick={() => setPagina(pagina - 1)} aria-label="Página anterior">
              {'<'}
            </button>
            <span>
              {pagina + 1} de {paginas}
            </span>
            <button className="boton chico" disabled={pagina >= paginas - 1} onClick={() => setPagina(pagina + 1)} aria-label="Página siguiente">
              {'>'}
            </button>
          </div>
        )}
      </div>
      <p className="mano-pie" aria-live="polite">
        {sel ? (
          <>
            <strong>{sel.nombre}</strong> {sel.texto} Haz clic para leer su ficha.
          </>
        ) : mios.length < objetos.length ? (
          'Mira los muebles de la sala para llenar tu mano.'
        ) : (
          '¡Encontraste todos los objetos!'
        )}
      </p>
    </aside>
  )
}
