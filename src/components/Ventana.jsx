import { useRef } from 'react'

export default function Ventana({ titulo, x, y, z, ancho = 300, onMove, onFocus, onClose, children, color }) {
  const drag = useRef(null)

  const down = (e) => {
    if (e.button !== 0 || e.target.closest('button')) return
    onFocus?.()
    drag.current = { sx: e.clientX, sy: e.clientY, x, y }
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const move = (e) => {
    const d = drag.current
    if (!d) return
    onMove?.(d.x + e.clientX - d.sx, d.y + e.clientY - d.sy)
  }
  const up = () => {
    drag.current = null
  }

  return (
    <section
      className="ventana"
      style={{ transform: `translate(${x}px, ${y}px)`, zIndex: z, width: ancho, '--barra': color }}
      onPointerDown={() => onFocus?.()}
      role="dialog"
      aria-label={titulo}
    >
      <header className="ventana-barra" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
        <h2>{titulo}</h2>
        <button className="ventana-x" onClick={onClose} aria-label={`Cerrar ${titulo}`}>
          <span aria-hidden="true">x</span>
        </button>
      </header>
      <div className="ventana-cuerpo">{children}</div>
    </section>
  )
}
